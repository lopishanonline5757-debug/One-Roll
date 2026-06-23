import { dispatch } from '../_lib/vercel.js';
import { supabaseAdmin, supabasePublic, sendEmail, getUserFromRequest, generateToken, successResponse, errorResponse } from '../_lib/supabase.js';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return errorResponse(400, 'Invalid JSON body');

    const { action } = body;

    // ─── Send password reset email ────────────────────
    if (!action || action === 'send') {
      const { email } = body;
      if (!email) return errorResponse(400, 'Email required');

      const origin = req.headers.get('origin') || process.env.APP_URL || 'https://onerollevent.vercel.app';

      // Store a OneRoll reset token and send a branded email.
      const token = generateToken();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      if (!supabaseAdmin) return errorResponse(500, 'Password reset is not configured.');

      const { error: tokenError } = await supabaseAdmin.from('password_reset_tokens').insert({
        email,
        token,
        expires_at: expiresAt.toISOString(),
      });
      if (tokenError) return errorResponse(400, tokenError.message);

      const resetLink = `${origin}/reset-password?token=${token}`;
      const fromAddr = process.env.EMAIL_FROM || 'OneRoll <noreply@onemail.app>';
      if (email) {
        const emailResult = await sendEmail({
          from: fromAddr,
          to: email,
          subject: 'Reset your OneRoll password',
          html: `<table width="100%" cellpadding="0" cellspacing="0" style="background:#000;font-family:-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',sans-serif"><tr><td align="center" style="padding:48px 24px"><table width="480" cellpadding="0" cellspacing="0" style="background:#0F0F0F;border:1px solid #2A2A2A;border-radius:16px;padding:40px"><tr><td style="text-align:center;padding-bottom:8px"><div style="display:inline-block;width:40px;height:40px;background:#fff;border-radius:10px;vertical-align:middle"></div></td></tr><tr><td style="text-align:center;padding-bottom:4px"><h1 style="color:#fff;font-size:22px;font-weight:700;margin:0;letter-spacing:-0.3px">Reset your password</h1></td></tr><tr><td style="text-align:center;padding-bottom:28px"><p style="color:#6B6B6B;font-size:15px;margin:8px 0 0;line-height:1.5">Click the button below to reset your OneRoll password. This link expires in 1 hour.</p></td></tr><tr><td align="center" style="padding-bottom:28px"><a href="${resetLink}" style="display:inline-block;background:#fff;color:#000;padding:14px 32px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;letter-spacing:-0.2px">Reset Password</a></td></tr><tr><td style="text-align:center"><p style="color:#6B6B6B;font-size:13px;margin:0;line-height:1.5">Or copy this link into your browser:<br><a href="${resetLink}" style="color:#6B6B6B;text-decoration:underline">${resetLink}</a></p></td></tr><tr><td style="text-align:center;padding-top:24px;border-top:1px solid #2A2A2A;margin-top:24px"><p style="color:#4A4A4A;font-size:12px;margin:0">If you didn't request a password reset, you can ignore this email.</p></td></tr></table></td></tr></table>`,
        });
        if (!emailResult.success) return errorResponse(502, emailResult.error || 'Reset email failed');
      }

      // Supabase built-in email is secondary. The branded OneRoll email above is the primary link.
      supabasePublic.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/reset-password` }).catch(() => {});

      return successResponse({ ok: true, message: 'Reset link sent' });
    }

    // ─── Update password (authenticated) ──────────────
    if (action === 'update') {
      const user = await getUserFromRequest(req);
      if (!user) return errorResponse(401, 'Unauthorized');

      const { password } = body;
      if (!password || password.length < 6) {
        return errorResponse(400, 'Password must be at least 6 characters');
      }

      if (!supabaseAdmin) return errorResponse(500, 'Password reset is not configured.');
      const { error } = await supabaseAdmin.auth.admin.updateUserById(user.id, { password });

      if (error) return errorResponse(400, error.message);
      return successResponse({ ok: true, message: 'Password updated' });
    }

    // ─── Update password via token (no session needed) ─
    if (action === 'reset-with-token') {
      const { token, password } = body;
      if (!token || !password) return errorResponse(400, 'Token and password required');
      if (password.length < 6) return errorResponse(400, 'Password must be at least 6 characters');

      try {
        if (!supabaseAdmin) return errorResponse(500, 'Password reset is not configured.');
        const { data: tokenRecord } = await supabaseAdmin
          .from('password_reset_tokens')
          .select('*')
          .eq('token', token)
          .single();

        if (!tokenRecord || new Date(tokenRecord.expires_at) < new Date()) {
          return errorResponse(400, 'Invalid or expired reset token');
        }

        const { data: users } = await supabaseAdmin.auth.admin.listUsers();
        const user = users.users.find((u: any) => u.email === tokenRecord.email);
        if (!user) return errorResponse(400, 'User not found');

        await supabaseAdmin.auth.admin.updateUserById(user.id, { password });
        await supabaseAdmin.from('password_reset_tokens').delete().eq('id', tokenRecord.id);

        return successResponse({ ok: true, message: 'Password updated' });
      } catch {
        return errorResponse(400, 'Invalid or expired reset token');
      }
    }

    return errorResponse(400, 'Unknown action');
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { POST }); }

