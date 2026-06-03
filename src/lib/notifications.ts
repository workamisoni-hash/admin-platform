import { prisma } from "@/lib/prisma";

interface NotifyParams {
  tenantId?: string;
  userId?: string;
  title: string;
  message: string;
  type?: string;
  channel?: string;
  data?: Record<string, unknown>;
}

export async function sendNotification(params: NotifyParams) {
  return prisma.notification.create({
    data: {
      tenantId: params.tenantId,
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type ?? "info",
      channel: params.channel ?? "dashboard",
      data: (params.data ?? {}) as any,
    },
  });
}

export async function sendEmailNotification(to: string, subject: string, html: string) {
  if (!process.env.SMTP_HOST) return;
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT ?? "587"),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({ from: process.env.SMTP_USER, to, subject, html });
}

export async function sendWhatsAppNotification(phone: string, message: string) {
  if (!process.env.WHATSAPP_API_URL || !process.env.WHATSAPP_API_TOKEN) return;
  await fetch(`${process.env.WHATSAPP_API_URL}/${process.env.WHATSAPP_PHONE_ID}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "text",
      text: { body: message },
    }),
  });
}
