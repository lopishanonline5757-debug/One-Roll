import { dispatch } from '../_lib/vercel.js';
import { supabaseAdmin, supabasePublic, sendEmail, generateToken, successResponse, errorResponse } from '../_lib/supabase.js';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return errorResponse(400, 'Invalid JSON body');

    const { email, password, displayName } = body;
    if (!email || !password) return errorResponse(400, 'Email and password required');
    if (password.length < 6) return errorResponse(400, 'Password must be at least 6 characters');

    let user: any = null;
    let session: any = null;

    if (supabaseAdmin) {
      const created = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: false,
        user_metadata: { display_name: displayName || email.split('@')[0] },
      });
      if (created.error) return errorResponse(400, created.error.message);
      user = created.data.user;
      const signedIn = await supabaseAdmin.auth.signInWithPassword({ email, password });
      session = signedIn.data?.session || null;
    } else {
      const signedUp = await supabasePublic.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName || email.split('@')[0] } },
      });
      if (signedUp.error) return errorResponse(400, signedUp.error.message);
      user = signedUp.data.user;
      session = signedUp.data.session;
    }

    const userId = user?.id;
    if (!userId) return errorResponse(500, 'Failed to create user');

    const profile = {
      id: userId,
      email,
      subscription_tier: 'free',
      email_verified: false,
      display_name: displayName || email.split('@')[0],
      updated_at: new Date().toISOString(),
    };

    const db = supabaseAdmin || supabasePublic;
    await db.from('profiles').upsert(profile, { onConflict: 'id' });

    if (supabaseAdmin && email) {
      const token = generateToken();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      try {
        await supabaseAdmin.from('email_verification_tokens').insert({ user_id: userId, token, expires_at: expiresAt.toISOString() });
      } catch {}
      const origin = req.headers.get('origin') || process.env.APP_URL || 'https://onerollevent.vercel.app';
      const verifyLink = `${origin}/verify-email?token=${token}`;
      const fromAddr = process.env.EMAIL_FROM || 'OneRoll <noreply@onemail.app>';
      const emailResult = await sendEmail({
        from: fromAddr,
        to: email,
        subject: 'Verify your OneRoll email address',
        html: `<p>Welcome to OneRoll. <a href="${verifyLink}">Verify your email</a></p>`,
      });
      if (!emailResult.success) {
        return errorResponse(502, `Account created, but verification email failed: ${emailResult.error || 'Email provider unavailable'}`);
      }
    }

    return successResponse({ user, session, profile }, 201);
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { POST }); }
