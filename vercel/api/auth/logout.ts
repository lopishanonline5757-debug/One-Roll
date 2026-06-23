import { dispatch } from '../_lib/vercel.js';
import { getSupabaseClient, isSupabaseConfigured, successResponse, errorResponse } from '../_lib/supabase.js';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return errorResponse(401, 'Not authenticated');

    if (!isSupabaseConfigured()) return errorResponse(500, 'Supabase is not configured.');
    const supabase = getSupabaseClient(authHeader);

    const { error } = await supabase.auth.signOut();
    if (error) return errorResponse(400, error.message);
    return successResponse({ ok: true });
  } catch (e) {
    return errorResponse(500, 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { POST }); }

