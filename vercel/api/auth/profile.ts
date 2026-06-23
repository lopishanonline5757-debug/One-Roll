import { dispatch } from '../_lib/vercel.js';
import { supabaseAdmin, getUserFromRequest, successResponse, errorResponse } from '../_lib/supabase.js';

async function getProfileData(userId: string, defaultName: string): Promise<any> {
  // Try profiles table first
  if (supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (data) return data;
    } catch { /* table likely doesn't exist yet */ }

    // Fallback: read from user metadata
    try {
      const { data: userData } = await supabaseAdmin.auth.admin.getUserById(userId);
      const meta = userData?.user?.app_metadata || {};
      if (meta.oneroll_tier) {
        return {
          id: userId,
          display_name: userData.user?.user_metadata?.display_name || defaultName,
          subscription_tier: meta.oneroll_tier,
          email_verified: meta.oneroll_email_verified || false,
          avatar_url: null,
          stripe_customer_id: null,
          created_at: null,
          updated_at: null,
        };
      }
    } catch {}
  }

  return {
    id: userId,
    display_name: defaultName,
    subscription_tier: 'free',
    email_verified: false,
    avatar_url: null,
    stripe_customer_id: null,
    created_at: null,
    updated_at: null,
  };
}

async function setProfileTier(userId: string, tier: string, displayName: string): Promise<any> {
  const profile = {
    id: userId,
    display_name: displayName,
    subscription_tier: tier,
    email_verified: false,
    updated_at: new Date().toISOString(),
  };
  // Try profiles table
  if (supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin
        .from('profiles')
        .upsert(profile, { onConflict: 'id' })
        .select()
        .single();
      if (data) return data;
    } catch { /* table may not exist */ }

    // Fallback: store in user app_metadata
    try {
      await supabaseAdmin.auth.admin.updateUserById(userId, {
        app_metadata: { oneroll_tier: tier, oneroll_email_verified: false },
      });
    } catch {}
  }
  return profile;
}

export async function GET(req: Request) {
  try {
    if (!supabaseAdmin) return errorResponse(500, 'Supabase not configured.');
    const user = await getUserFromRequest(req);
    if (!user) return errorResponse(401, 'Unauthorized');

    const defaultName = user.user_metadata?.display_name || user.email?.split('@')[0] || 'User';
    const profile = await getProfileData(user.id, defaultName);

    return successResponse({ user: { id: user.id, email: user.email }, profile });
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export async function POST(req: Request) {
  try {
    if (!supabaseAdmin) return errorResponse(500, 'Supabase not configured.');
    const user = await getUserFromRequest(req);
    if (!user) return errorResponse(401, 'Unauthorized');

    const body = await req.json().catch(() => null);
    if (!body) return errorResponse(400, 'Invalid JSON body');

    const { action } = body;

    if (action === 'upgrade') {
      const { tier } = body;
      if (!tier || !['free', 'premium', 'business'].includes(tier)) {
        return errorResponse(400, 'Valid tier required: free, premium, or business');
      }

      const defaultName = user.user_metadata?.display_name || user.email?.split('@')[0] || 'User';
      const profile = await setProfileTier(user.id, tier, defaultName);
      return successResponse({ profile });
    }

    if (action === 'update') {
      const displayName = String(body.displayName || '').trim();
      if (!displayName) return errorResponse(400, 'Display name required');
      if (!supabaseAdmin) return errorResponse(500, 'Supabase not configured.');
      const { data, error } = await supabaseAdmin
        .from('profiles')
        .upsert({
          id: user.id,
          email: user.email,
          display_name: displayName,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' })
        .select()
        .single();
      if (error) return errorResponse(400, error.message);
      await supabaseAdmin.auth.admin.updateUserById(user.id, {
        user_metadata: { ...user.user_metadata, display_name: displayName },
      });
      return successResponse({ profile: data });
    }

    return errorResponse(400, 'Unknown action');
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { GET, POST }); }

