import { dispatch } from '../_lib/vercel.js';
import { supabaseAdmin, supabasePublic, successResponse, errorResponse } from '../_lib/supabase.js';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return errorResponse(400, 'Invalid JSON body');

    const { email, password } = body;
    if (!email || !password) return errorResponse(400, 'Email and password required');

    const client = supabaseAdmin || supabasePublic;
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return errorResponse(401, error.message);

    return successResponse({ user: data.user, session: data.session });
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { POST }); }

