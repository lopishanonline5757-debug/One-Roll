import { dispatch } from '../_lib/vercel.js';
import { createClient } from '@supabase/supabase-js';
import { successResponse, errorResponse } from '../_lib/supabase.js';

function getClient(req: Request) {
  const auth = req.headers.get('Authorization') || '';
  const token = auth.replace('Bearer ', '');
  return createClient(process.env.SUPABASE_URL || '', process.env.SUPABASE_ANON_KEY || '', {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

function normalizeEvent(row: any) {
  return row ? { ...row, id: row.event_id || row.id } : row;
}

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const { data, error } = await supabase.from('events').select('*').eq('event_id', params.id).single();
    if (error) return errorResponse(404, 'Event not found');

    const { data: member } = await supabase.from('members').select('role').eq('event_id', params.id).eq('user_id', user.id).maybeSingle();
    const isOwner = data.owner_id === user.id || data.host_user_id === user.id;
    if (!member && !isOwner) return errorResponse(403, 'Not a member of this event');

    return successResponse({ event: normalizeEvent(data), role: member?.role || 'owner' });
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const { data: existing } = await supabase.from('events').select('owner_id,host_user_id').eq('event_id', params.id).single();
    const { data: member } = await supabase.from('members').select('role').eq('event_id', params.id).eq('user_id', user.id).maybeSingle();
    const canEdit = existing?.owner_id === user.id || existing?.host_user_id === user.id || ['owner', 'admin'].includes(member?.role);
    if (!canEdit) return errorResponse(403, 'Only owner/admin can edit');

    const body = await req.json();
    const { data, error } = await supabase.from('events').update(body).eq('event_id', params.id).select().single();
    if (error) return errorResponse(400, error.message);

    return successResponse({ event: normalizeEvent(data) });
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const { data: existing } = await supabase.from('events').select('owner_id,host_user_id').eq('event_id', params.id).single();
    const { data: member } = await supabase.from('members').select('role').eq('event_id', params.id).eq('user_id', user.id).maybeSingle();
    const canDelete = existing?.owner_id === user.id || existing?.host_user_id === user.id || member?.role === 'owner';
    if (!canDelete) return errorResponse(403, 'Only owner can delete');

    await supabase.from('photos').delete().eq('event_id', params.id);
    await supabase.from('members').delete().eq('event_id', params.id);
    const { error } = await supabase.from('events').delete().eq('event_id', params.id);
    if (error) return errorResponse(400, error.message);

    return successResponse({ ok: true });
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { GET, PUT, DELETE }, { id: String(req.query?.id || '') }); }

