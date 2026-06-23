import { dispatch } from './_lib/vercel.js';
import { sendEmail, successResponse, errorResponse } from './_lib/supabase.js';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return errorResponse(400, 'Invalid JSON body');

    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();
    const replyTo = String(body.email || '').trim();
    if (!subject || !message) return errorResponse(400, 'Subject and message required');

    const to = process.env.SUPPORT_EMAIL || process.env.EMAIL_FROM || '';
    const from = process.env.EMAIL_FROM || 'OneRoll <noreply@onemail.app>';
    if (!to) return errorResponse(500, 'Support email is not configured');

    const result = await sendEmail({
      from,
      to,
      subject: `OneRoll support: ${subject}`,
      html: `<p><strong>From:</strong> ${replyTo || 'Unknown'}</p><p>${message.replaceAll('\n', '<br>')}</p>`,
    });
    if (!result.success) return errorResponse(502, result.error || 'Email provider unavailable');
    return successResponse({ ok: true, provider: result.provider });
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { POST }); }
