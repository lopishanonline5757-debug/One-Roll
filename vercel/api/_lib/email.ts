import { Resend } from 'resend';

export type EmailPayload = {
  from: string;
  to: string;
  subject: string;
  html: string;
};

export type EmailResult = {
  success: boolean;
  provider: 'resend' | 'mailgun' | 'none';
  error?: string;
};

const resendApiKey = process.env.RESEND_API_KEY || '';
const mailgunApiKey = process.env.MAILGUN_API_KEY || '';
const mailgunDomain = process.env.MAILGUN_DOMAIN || '';
const mailgunBaseUrl = `https://api.mailgun.net/v3/${mailgunDomain}`;

const resend = resendApiKey ? new Resend(resendApiKey) : null;

function log(provider: string, status: string, detail?: string) {
  const ts = new Date().toISOString();
  console.log(JSON.stringify({ ts, provider, status, detail }));
}

async function checkResendCredits(): Promise<{ available: boolean; error?: string }> {
  if (!resend) return { available: false, error: 'Resend not configured' };
  try {
    const resp = await fetch('https://api.resend.com/v1/domains', {
      headers: { Authorization: `Bearer ${resendApiKey}` },
    });
    if (resp.ok) return { available: true };
    if (resp.status === 402) return { available: false, error: 'Resend payment required' };
    if (resp.status === 429) return { available: false, error: 'Resend rate limited' };
    const body = await resp.text().catch(() => '');
    return { available: false, error: `Resend domains check failed (${resp.status}): ${body.slice(0, 200)}` };
  } catch (e: any) {
    return { available: false, error: `Resend credits check error: ${e.message}` };
  }
}

async function sendViaResend(payload: EmailPayload): Promise<EmailResult> {
  if (!resend) return { success: false, provider: 'resend', error: 'Resend not configured' };
  try {
    const data = await resend.emails.send(payload);
    const emailId = (data as any)?.data?.id || (data as any)?.id || 'unknown';
    log('resend', 'sent', `to=${payload.to} id=${emailId}`);
    return { success: true, provider: 'resend' };
  } catch (e: any) {
    const msg = e.message || String(e);
    log('resend', 'send_failed', msg);
    return { success: false, provider: 'resend', error: msg };
  }
}

async function checkMailgunCredits(): Promise<{ available: boolean; error?: string }> {
  if (!mailgunApiKey || !mailgunDomain) return { available: false, error: 'Mailgun not configured' };
  try {
    const cred = Buffer.from(`api:${mailgunApiKey}`).toString('base64');
    const resp = await fetch(`${mailgunBaseUrl}/limits`, {
      headers: { Authorization: `Basic ${cred}` },
    });
    if (resp.ok) {
      const data = await resp.json() as any;
      const remaining = typeof data.remaining === 'number' ? data.remaining : 0;
      if (remaining > 0) return { available: true };
      return { available: false, error: `Mailgun credits exhausted (remaining=${remaining})` };
    }
    if (resp.status === 401 || resp.status === 403) {
      return { available: false, error: `Mailgun auth failed (${resp.status})` };
    }
    return { available: true, error: `Mailgun limits endpoint unavailable (${resp.status}); will try send` };
  } catch (e: any) {
    return { available: false, error: `Mailgun credits check error: ${e.message}` };
  }
}

async function sendViaMailgun(payload: EmailPayload): Promise<EmailResult> {
  if (!mailgunApiKey || !mailgunDomain) {
    return { success: false, provider: 'mailgun', error: 'Mailgun not configured' };
  }
  try {
    const formData = new FormData();
    formData.append('from', payload.from);
    formData.append('to', payload.to);
    formData.append('subject', payload.subject);
    formData.append('html', payload.html);

    const cred = Buffer.from(`api:${mailgunApiKey}`).toString('base64');
    const resp = await fetch(`${mailgunBaseUrl}/messages`, {
      method: 'POST',
      headers: { Authorization: `Basic ${cred}` },
      body: formData,
    });

    if (resp.ok) {
      const data = await resp.json() as any;
      log('mailgun', 'sent', `to=${payload.to} id=${data.id}`);
      return { success: true, provider: 'mailgun' };
    }
    const errText = await resp.text().catch(() => '');
    log('mailgun', 'send_failed', errText.slice(0, 500));
    return { success: false, provider: 'mailgun', error: errText.slice(0, 500) };
  } catch (e: any) {
    log('mailgun', 'send_error', e.message);
    return { success: false, provider: 'mailgun', error: e.message };
  }
}

export async function sendEmail(payload: EmailPayload): Promise<EmailResult> {
  log('system', 'attempt', `to=${payload.to} subject=${payload.subject}`);

  if (resend) {
    const result = await sendViaResend(payload);
    if (result.success) return result;
    log('system', 'resend_failed', `falling back to mailgun: ${result.error || 'unknown error'}`);
  } else {
    log('system', 'resend_skipped', 'Resend not configured');
  }

  const mailgunStatus = await checkMailgunCredits();
  log('system', 'mailgun_credit_check', `available=${mailgunStatus.available}${mailgunStatus.error ? ` error=${mailgunStatus.error}` : ''}`);

  if (mailgunStatus.available || mailgunStatus.error?.includes('limits endpoint unavailable')) {
    return sendViaMailgun(payload);
  }

  log('system', 'no_provider', 'all email providers exhausted');
  return { success: false, provider: 'none', error: 'No email provider with available credits' };
}
