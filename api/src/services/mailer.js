import nodemailer from 'nodemailer';

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const smtpFrom = process.env.SMTP_FROM || 'Attendance System <no-reply@example.com>';

function createTransporter() {
  if (!smtpHost || !smtpUser || !smtpPass) {
    return null;
  }

  return nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass
    }
  });
}

const transporter = createTransporter();

export async function sendInitialPasswordEmail({ to, name, password }) {
  if (!transporter) {
    console.warn('SMTP not configured; skipping email send');
    return { sent: false, error: 'SMTP_NOT_CONFIGURED' };
  }

  const subject = 'Your attendance system account';
  const text = `Hello ${name || ''},\n\nYour account has been created.\nTemporary password: ${password}\nPlease log in and change your password immediately.\n\n- Attendance System`;

  try {
    await transporter.sendMail({
      from: smtpFrom,
      to,
      subject,
      text
    });
    return { sent: true };
  } catch (error) {
    console.error('Failed to send email', error);
    return { sent: false, error: 'SMTP_ERROR' };
  }
}
