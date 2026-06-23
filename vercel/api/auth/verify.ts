import { dispatch } from '../_lib/vercel.js';
import { supabaseAdmin, sendEmail, getUserFromRequest, generateToken, successResponse, errorResponse } from '../_lib/supabase.js';

export async function POST(req: Request) {
  try {
    if (!supabaseAdmin) return errorResponse(500, 'Supabase not configured.');

    const body = await req.json().catch(() => null);
    if (!body) return errorResponse(400, 'Invalid JSON body');

    const { action } = body;

    // ─── Verify email with token ──────────────────────
    if (action === 'verify') {
      const { token } = body;
      if (!token) return errorResponse(400, 'Verification token required');

      try {
        const { data: tokenRecord } = await supabaseAdmin
          .from('email_verification_tokens')
          .select('*')
          .eq('token', token)
          .single();

        if (!tokenRecord || new Date(tokenRecord.expires_at) < new Date()) {
          return errorResponse(400, 'Invalid or expired verification token');
        }

        try {
          await supabaseAdmin.from('profiles').update({ email_verified: true, updated_at: new Date().toISOString() }).eq('id', tokenRecord.user_id);
        } catch {}

        try {
          await supabaseAdmin.from('email_verification_tokens').delete().eq('id', tokenRecord.id);
        } catch {}
      } catch {
        return errorResponse(400, 'Invalid or expired verification token');
      }

      return successResponse({ ok: true, message: 'Email verified successfully' });
    }

    // ─── Send verification email ──────────────────────
    if (action === 'send') {
      const user = await getUserFromRequest(req);
      if (!user) return errorResponse(401, 'Unauthorized');

      const token = generateToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      try {
        await supabaseAdmin.from('email_verification_tokens').delete().eq('user_id', user.id);
        await supabaseAdmin.from('email_verification_tokens').insert({
          user_id: user.id, token, expires_at: expiresAt.toISOString(),
        });
      } catch {}

      const origin = req.headers.get('origin') || process.env.APP_URL || 'https://onerollevent.vercel.app';
      const verifyLink = `${origin}/verify-email?token=${token}`;

      if (user.email) {
        const fromAddr = process.env.EMAIL_FROM || 'OneRoll <noreply@onemail.app>';
        const emailResult = await sendEmail({
          from: fromAddr,
          to: user.email,
          subject: 'Verify your OneRoll email address',
          html: `<table width="100%" cellpadding="0" cellspacing="0" style="background:#000;font-family:-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',sans-serif"><tr><td align="center" style="padding:48px 24px"><table width="480" cellpadding="0" cellspacing="0" style="background:#0F0F0F;border:1px solid #2A2A2A;border-radius:16px;padding:40px"><tr><td style="text-align:center;padding-bottom:8px"><div style="display:inline-block;width:40px;height:40px;background:#fff;border-radius:10px;vertical-align:middle"></div></td></tr><tr><td style="text-align:center;padding-bottom:4px"><h1 style="color:#fff;font-size:22px;font-weight:700;margin:0;letter-spacing:-0.3px">Verify your email</h1></td></tr><tr><td style="text-align:center;padding-bottom:28px"><p style="color:#6B6B6B;font-size:15px;margin:8px 0 0;line-height:1.5">Click the button below to verify your OneRoll account email address.</p></td></tr><tr><td align="center" style="padding-bottom:28px"><a href="${verifyLink}" style="display:inline-block;background:#fff;color:#000;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:-0.2px">Verify Email</a></td></tr><tr><td style="text-align:center"><p style="color:#6B6B6B;font-size:13px;margin:0;line-height:1.5">Or copy this link into your browser:<br><a href="${verifyLink}" style="color:#6B6B6B;text-decoration:underline">${verifyLink}</a></p></td></tr><tr><td style="text-align:center;padding-top:24px;border-top:1px solid #2A2A2A;margin-top:24px"><p style="color:#4A4A4A;font-size:12px;margin:0">This link expires in 24 hours. If you didn't create this account, you can ignore this email.</p></td></tr></table></td></tr></table>`,
        });
        if (!emailResult.success) return errorResponse(502, emailResult.error || 'Verification email failed');
      }

      return successResponse({ ok: true, message: 'Verification email sent' });
    }

    return errorResponse(400, 'Unknown action. Use "verify" or "send".');
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { POST }); }


