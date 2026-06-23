import { dispatch } from '../_lib/vercel.js';
import { successResponse, errorResponse } from '../_lib/supabase.js';

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return errorResponse(401, 'Not authenticated');

    const { createClient } = await import('@supabase/supabase-js');
    const supabaseUrl = process.env.SUPABASE_URL || '';
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
    const token = authHeader.replace('Bearer ', '');
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return errorResponse(401, 'Invalid session');

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.user_metadata?.display_name || user.email?.split('@')[0],
        avatarUrl: user.user_metadata?.avatar_url,
        createdAt: user.created_at,
      },
    });
  } catch (e) {
    return errorResponse(500, 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { GET }); }

