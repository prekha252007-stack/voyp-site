import 'server-only';
import nodemailer from 'nodemailer';
import { SITE_NAME } from './config';

let transport = null;

function getTransport() {
  if (transport) return transport;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  const port = Number(SMTP_PORT || 465);
  transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transport;
}

/** Sends a plain-text email. Never throws: email trouble must not break a submission. */
export async function sendMail({ to, subject, text, replyTo }) {
  const t = getTransport();
  if (!t || !to) {
    console.log('[mail not configured]', { to, subject });
    return false;
  }
  try {
    await t.sendMail({
      from: `"${SITE_NAME}" <${process.env.SMTP_USER}>`,
      to,
      replyTo: replyTo || undefined,
      subject: `[${SITE_NAME}] ${subject}`,
      text,
    });
    return true;
  } catch (e) {
    console.error('[mail failed]', e?.message);
    return false;
  }
}
