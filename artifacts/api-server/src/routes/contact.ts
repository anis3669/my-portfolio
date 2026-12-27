import { Router } from "express";
import nodemailer from "nodemailer";
import { rateLimit } from "express-rate-limit";
import { logger } from "../lib/logger";

const router = Router();
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages sent. Try again later." },
});

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST ?? "smtp.gmail.com",
    port: Number(process.env.MAIL_PORT ?? 587),
    secure: process.env.MAIL_SECURE === "true",
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

router.post("/contact", contactLimiter, async (req, res) => {
  const body = req.body ?? {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (
    !name ||
    name.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    !subject ||
    subject.length > 160 ||
    !message ||
    message.length > 5000
  ) {
    res.status(400).json({ error: "Enter a valid name, email, subject, and message." });
    return;
  }

  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    logger.error("Contact email delivery is not configured");
    res.status(503).json({ error: "Contact service is temporarily unavailable." });
    return;
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message);

  try {
    const transport = createTransport();
    try {
      await transport.sendMail({
        from: `"Portfolio Contact" <${process.env.MAIL_USER}>`,
        replyTo: { name, address: email },
        to: process.env.MAIL_TO ?? process.env.MAIL_USER,
        subject: `[Portfolio] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:auto">
            <h2 style="color:#7c3aed">New Contact Form Submission</h2>
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:8px;color:#6b7280;font-weight:bold">From</td><td style="padding:8px">${safeName}</td></tr>
              <tr><td style="padding:8px;color:#6b7280;font-weight:bold">Email</td><td style="padding:8px"><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
              <tr><td style="padding:8px;color:#6b7280;font-weight:bold">Subject</td><td style="padding:8px">${safeSubject}</td></tr>
            </table>
            <div style="margin-top:16px;padding:16px;background:#f9fafb;border-radius:8px;white-space:pre-wrap">${safeMessage}</div>
          </div>
        `,
      });
    } finally {
      transport.close();
    }

    logger.info("Contact email delivered");
    res.json({ success: true, message: "Message received. I will get back to you soon." });
  } catch (err) {
    logger.error({ err }, "Contact email delivery failed");
    res.status(502).json({ error: "Unable to deliver your message right now." });
  }
});

export default router;
