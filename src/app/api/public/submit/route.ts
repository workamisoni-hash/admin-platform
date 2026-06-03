import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { sendNotification, sendEmailNotification, sendWhatsAppNotification } from "@/lib/notifications";
import { z } from "zod";

export async function POST(req: Request) {
  const body = await req.json();

  const schema = z.object({
    formId: z.string(),
    websiteId: z.string(),
    data: z.record(z.string(), z.unknown()),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const form = await prisma.form.findFirst({
    where: { id: parsed.data.formId, status: "active" },
    include: { fields: true },
  });

  if (!form) return apiError("Form not found", 404);

  // Validate required fields
  for (const field of form.fields) {
    if (field.required && !parsed.data.data[field.name]) {
      return apiError(`${field.label} is required`, 400);
    }
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const userAgent = req.headers.get("user-agent") ?? "";

  // Create submission
  const submission = await prisma.formSubmission.create({
    data: {
      formId: form.id,
      websiteId: parsed.data.websiteId,
      tenantId: form.tenantId,
      data: parsed.data.data as any,
      ip,
      userAgent,
      status: "new",
    },
  });

  // Extract lead fields from submission data
  const d = parsed.data.data as Record<string, any>;
  const name = d.name || d.full_name || d.fullName || d.firstName || "Unknown";
  const email = d.email || d.email_address || null;
  const phone = d.phone || d.mobile || d.phone_number || null;

  // Create lead
  const lead = await prisma.lead.create({
    data: {
      websiteId: parsed.data.websiteId,
      tenantId: form.tenantId,
      submissionId: submission.id,
      name: String(name),
      email: email ? String(email) : null,
      phone: phone ? String(phone) : null,
      source: "form",
      status: "new",
      priority: "medium",
    },
  });

  // Fire notifications
  const website = await prisma.website.findUnique({ where: { id: parsed.data.websiteId } });

  await sendNotification({
    tenantId: form.tenantId ?? undefined,
    title: `New Form Submission — ${form.name}`,
    message: `${name}${email ? ` (${email})` : ""}${phone ? ` · ${phone}` : ""}`,
    type: "info",
    channel: "dashboard",
    data: { leadId: lead.id, formId: form.id, websiteId: parsed.data.websiteId },
  });

  // Check notification rules
  const rules = await prisma.notificationRule.findMany({
    where: {
      OR: [
        { formId: form.id },
        { websiteId: parsed.data.websiteId, formId: null },
        { tenantId: form.tenantId, websiteId: null, formId: null },
      ],
      event: "form_submission",
      enabled: true,
    },
  });

  for (const rule of rules) {
    let channels: string[] = [];
    let recipients: string[] = [];
    try {
      channels = rule.channels ? JSON.parse(rule.channels) : [];
    } catch (e) {
      channels = [];
    }
    try {
      recipients = rule.recipients ? JSON.parse(rule.recipients) : [];
    } catch (e) {
      recipients = [];
    }

    if (channels.includes("email") && recipients.length > 0) {
      const html = `
        <h2>New Form Submission: ${form.name}</h2>
        <p><strong>Website:</strong> ${website?.name}</p>
        <p><strong>Name:</strong> ${name}</p>
        ${email ? `<p><strong>Email:</strong> ${email}</p>` : ""}
        ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ""}
        <hr/>
        <h3>All Fields:</h3>
        ${Object.entries(d).map(([k, v]) => `<p><strong>${k}:</strong> ${v}</p>`).join("")}
      `;
      for (const recipient of recipients) {
        await sendEmailNotification(recipient, `New Submission: ${form.name}`, html).catch(() => {});
      }
    }

    if (channels.includes("whatsapp") && recipients.length > 0) {
      const msg = `New form submission from ${name}${email ? ` (${email})` : ""}${phone ? ` · ${phone}` : ""} on ${website?.name}`;
      for (const recipient of recipients) {
        await sendWhatsAppNotification(recipient, msg).catch(() => {});
      }
    }
  }

  return apiSuccess({
    success: true,
    message: form.submitMessage || "Thank you! We will get back to you soon.",
    redirectUrl: form.submitAction === "redirect" ? form.redirectUrl : null,
    leadId: lead.id,
  });
}
