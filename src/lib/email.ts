import nodemailer from "nodemailer";
import { prisma } from "./prisma";

async function sendMail(to: string, subject: string, text: string) {
  const host = process.env.SMTP_HOST;
  if (!host) {
    console.log("[email skipped]", { to, subject, text });
    return { sent: false };
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT || 587) === 465,
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "Nadon <office@nadonimportation.com>",
    to,
    subject,
    text,
  });
  return { sent: true };
}

export async function alertOffice(subject: string, text: string) {
  const setting = await prisma.setting.findUnique({ where: { id: "main" } });
  const to = setting?.alertEmail || setting?.officeEmail;
  if (!to) return { sent: false };
  return sendMail(to, subject, text);
}
