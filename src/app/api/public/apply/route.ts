import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { sendNotification, sendEmailNotification, sendWhatsAppNotification } from "@/lib/notifications";
import { z } from "zod";

const schema = z.object({
  jobId: z.string(),
  websiteId: z.string(),
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  coverLetter: z.string().optional(),
  resumeUrl: z.string().optional(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiError("Validation failed", 400, parsed.error.flatten());

  const job = await prisma.job.findFirst({
    where: { id: parsed.data.jobId, status: "active", deletedAt: null },
  });
  if (!job) return apiError("Job not found or closed", 404);

  const application = await prisma.jobApplication.create({
    data: {
      jobId: parsed.data.jobId,
      tenantId: job.tenantId,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      coverLetter: parsed.data.coverLetter,
      resumeUrl: parsed.data.resumeUrl,
      status: "applied",
    },
  });

  const website = await prisma.website.findUnique({ where: { id: parsed.data.websiteId } });

  await sendNotification({
    tenantId: job.tenantId ?? undefined,
    title: `New Job Application — ${job.title}`,
    message: `${parsed.data.name} (${parsed.data.email}) applied for ${job.title}`,
    type: "info",
    channel: "dashboard",
    data: { applicationId: application.id, jobId: job.id },
  });

  // Check notification rules for career applications
  const rules = await prisma.notificationRule.findMany({
    where: {
      OR: [
        { websiteId: parsed.data.websiteId, formId: null },
        { tenantId: job.tenantId, websiteId: null, formId: null },
      ],
      event: "job_application",
      enabled: true,
    },
  });

  for (const rule of rules) {
    const channels = JSON.parse(rule.channels as string) as string[];
    const recipients = JSON.parse(rule.recipients as string) as string[];

    if (channels.includes("email") && recipients.length > 0) {
      const html = `
        <h2>New Job Application: ${job.title}</h2>
        <p><strong>Applicant:</strong> ${parsed.data.name}</p>
        <p><strong>Email:</strong> ${parsed.data.email}</p>
        ${parsed.data.phone ? `<p><strong>Phone:</strong> ${parsed.data.phone}</p>` : ""}
        ${parsed.data.coverLetter ? `<p><strong>Cover Letter:</strong> ${parsed.data.coverLetter}</p>` : ""}
        <p><strong>Website:</strong> ${website?.name}</p>
      `;
      for (const recipient of recipients) {
        await sendEmailNotification(recipient, `New Application: ${job.title}`, html).catch(() => {});
      }
    }

    if (channels.includes("whatsapp") && recipients.length > 0) {
      const msg = `New job application from ${parsed.data.name} (${parsed.data.email}) for ${job.title} on ${website?.name}`;
      for (const recipient of recipients) {
        await sendWhatsAppNotification(recipient, msg).catch(() => {});
      }
    }
  }

  return apiSuccess({ success: true, message: "Application submitted successfully!", applicationId: application.id });
}
