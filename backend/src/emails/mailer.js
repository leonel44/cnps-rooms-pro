import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "localhost",
  port: Number(process.env.SMTP_PORT || 1025),
  secure: (process.env.SMTP_SECURE || "false") === "true",
  auth: (process.env.SMTP_USER && process.env.SMTP_PASS) ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
});

export async function sendMail(to, subject, html){
  const from = process.env.MAIL_FROM || "CNPS <no-reply@cnps.local>";
  try{
    await transporter.sendMail({ from, to, subject, html });
  }catch(e){
    console.warn("Email non envoyé:", e.message);
  }
}
