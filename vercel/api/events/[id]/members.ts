import { dispatch } from '../../_lib/vercel.js';
import { createClient } from '@supabase/supabase-js';
import { successResponse, errorResponse } from '../../_lib/supabase.js';

function getClient(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  const token = auth.replace('Bearer ', '');
  return createClient(process.env.SUPABASE_URL || '', process.env.SUPABASE_ANON_KEY || '', {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const { data, error } = await supabase.from('members').select('*').eq('event_id', params.id);
    if (error) return errorResponse(400, error.message);

    return successResponse({ members: data || [] });
  } catch (e) {
    return errorResponse(500, 'Internal server error');
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const body = await req.json();
    if (body.action === 'join') {
      const { data: existing } = await supabase
        .from('members')
        .select('*')
        .eq('event_id', params.id)
        .eq('user_id', user.id)
        .maybeSingle();
      if (existing) return successResponse({ member: existing });

      const { data, error } = await supabase.from('members').insert({
        event_id: params.id,
        user_id: user.id,
        role: 'member',
        display_name: user.user_metadata?.display_name || user.email?.split('@')[0] || 'Guest',
      }).select().single();

      if (error) return errorResponse(400, error.message);
      await supabase.rpc('increment_member_count', { event_id: params.id });
      return successResponse({ member: data }, 201);
    }

    const { email, displayName, role } = body;

    // Look up user by email
    const { data: users } = await supabase.from('profiles').select('id').eq('email', email).limit(1);
    const userId = users?.[0]?.id;
    if (!userId) return errorResponse(404, 'User not found');

    const { data, error } = await supabase.from('members').insert({
      event_id: params.id,
      user_id: userId,
      role: role || 'member',
      display_name: displayName || email.split('@')[0],
    }).select().single();

    if (error) return errorResponse(400, error.message);

    // Update member count
    await supabase.rpc('increment_member_count', { event_id: params.id });

    return successResponse({ member: data }, 201);
  } catch (e) {
    return errorResponse(500, 'Internal server error');
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getClient(req);
    const url = new URL(req.url);
    const memberId = url.searchParams.get('memberId');
    if (!memberId) return errorResponse(400, 'memberId required');

    const { error } = await supabase.from('members').delete().eq('id', memberId).eq('event_id', params.id);
    if (error) return errorResponse(400, error.message);

    return successResponse({ ok: true });
  } catch (e) {
    return errorResponse(500, 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { GET, POST, DELETE }, { id: String(req.query?.id || '') }); }

