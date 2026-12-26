import fs from 'fs';
import path from 'path';
import ejs from 'ejs';
import nodemailer from 'nodemailer';
import { env } from '../config/env';

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const isSmtpConfigured = Boolean(env.SMTP_USER && env.SMTP_PASSWORD);

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASSWORD,
      },
    })
  : null;

const resolveTemplatePath = (templateName: string): string => {
  const relativeDistPath = path.join(__dirname, '../templates', templateName);
  if (fs.existsSync(relativeDistPath)) {
    return relativeDistPath;
  }
  return path.join(process.cwd(), 'src', 'templates', templateName);
};

const renderTemplate = async (
  templateName: string,
  data: Record<string, unknown>
): Promise<string> => {
  const filePath = resolveTemplatePath(templateName);
  return ejs.renderFile(filePath, {
    ...data,
    year: new Date().getFullYear(),
  });
};

export const sendEmail = async (options: SendEmailOptions): Promise<void> => {
  if (!transporter) {
    console.log(
      `\n📧 [DEV MAILER - SMTP not configured]\nTo: ${options.to}\nSubject: ${options.subject}\n${options.text ?? options.html}\n`
    );
    return;
  }

  try {
    await transporter.sendMail({
      from: env.EMAIL_SENDER || env.SMTP_USER,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
  } catch (err) {
    if (env.NODE_ENV !== 'production') {
      console.warn(
        `⚠️ [DEV MAILER] SMTP failed (${err instanceof Error ? err.message : err}). Falling back to console output.`
      );
      console.log(
        `\n📧 [DEV MAILER]\nTo: ${options.to}\nSubject: ${options.subject}\n${options.text ?? options.html}\n`
      );
      return;
    }
    throw err;
  }
};

export const sendRegistrationOtpEmail = async (
  email: string,
  fullName: string,
  otp: string
): Promise<void> => {
  const frontendUrl = env.CORS_ORIGIN.split(',')[0].trim().replace(/\/$/, '');
  const verifyUrl = `${frontendUrl}/verify-otp?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`;

  const html = await renderTemplate('registration-user-otp.ejs', {
    fullName,
    otp,
    verifyUrl,
    expiresInMinutes: 10,
  });

  await sendEmail({
    to: email,
    subject: '[EduAbroad BD] Email verification code',
    html,
    text: `Please verify your identity, ${fullName}\n\nHere is your EduAbroad BD verification code:\n${otp}\n\nThis code is valid for 10 minutes and can only be used once.\n\nPlease don't share this code with anyone: we'll never ask for it on the phone or via email.`,
  });
};

export const sendWelcomeEmail = async (
  email: string,
  fullName: string
): Promise<void> => {
  const html = await renderTemplate('user-welcome-email.ejs', { fullName });

  await sendEmail({
    to: email,
    subject: 'Welcome to EduAbroad BD!',
    html,
    text: `Hello ${fullName}, welcome to EduAbroad BD! Your account is now verified.`,
  });
};

export const sendPasswordResetEmail = async (
  email: string,
  fullName: string,
  resetToken: string
): Promise<void> => {
  const frontendUrl = env.CORS_ORIGIN.split(',')[0].trim().replace(/\/$/, '');
  const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

  const html = await renderTemplate('forgot-password.ejs', {
    fullName,
    resetToken,
    resetUrl,
    expiresInMinutes: 60,
  });

  await sendEmail({
    to: email,
    subject: 'EduAbroad BD — Password Reset Request',
    html,
    text: `Hello ${fullName}, your password reset token is: ${resetToken}. It expires in 60 minutes.`,
  });
};

export const sendResetPasswordSuccessEmail = async (
  email: string,
  fullName: string
): Promise<void> => {
  const html = await renderTemplate('reset-password-success.ejs', { fullName });

  await sendEmail({
    to: email,
    subject: 'EduAbroad BD — Password Reset Successful',
    html,
    text: `Hello ${fullName}, your EduAbroad BD password has been reset successfully.`,
  });
};
