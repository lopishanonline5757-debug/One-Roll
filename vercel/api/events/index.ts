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

function uniqueEvents(rows: any[]) {
  const map = new Map<string, any>();
  for (const row of rows) {
    const event = normalizeEvent(row);
    if (event?.id) map.set(event.id, event);
  }
  return [...map.values()].sort((a, b) => {
    return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
  });
}

function eventCode() {
  return `OR${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function GET(req: Request) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const url = new URL(req.url);

    if (url.searchParams.get('themes') === 'true') {
      const { data, error } = await supabase.from('album_themes').select('*').order('name');
      if (error) return errorResponse(400, error.message);
      return successResponse({ themes: data || [] });
    }

    const { data: owned, error: ownedError } = await supabase
      .from('events')
      .select('*')
      .or(`owner_id.eq.${user.id},host_user_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (ownedError) return errorResponse(400, ownedError.message);

    const { data: memberships, error: memberError } = await supabase
      .from('members')
      .select('event_id')
      .eq('user_id', user.id);
    if (memberError) return errorResponse(400, memberError.message);

    const memberEventIds = [...new Set((memberships || []).map((m: any) => m.event_id).filter(Boolean))];
    let memberEvents: any[] = [];
    if (memberEventIds.length > 0) {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .in('event_id', memberEventIds);
      if (error) return errorResponse(400, error.message);
      memberEvents = data || [];
    }

    return successResponse({ events: uniqueEvents([...(owned || []), ...memberEvents]) });
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export async function POST(req: Request) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const body = await req.json();

    if (body.photo_ids) {
      const prices: Record<string, number> = { '4x6': 0.49, '5x7': 0.99, '8x10': 2.49, 'wallet': 0.29 };
      const unitPrice = prices[body.size] || 0.49;
      const total = parseFloat((unitPrice * (body.quantity || 1) * body.photo_ids.length).toFixed(2));

      const { data, error } = await supabase.from('print_orders').insert({
        user_id: user.id,
        event_id: body.event_id || null,
        photo_ids: body.photo_ids,
        quantity: body.quantity || 1,
        size: body.size || '4x6',
        finish: body.finish || 'glossy',
        shipping_address: body.shipping_address || '',
        total,
        status: 'pending',
      }).select().single();

      if (error) return errorResponse(400, error.message);
      return successResponse({ order: data }, 201);
    }

    const { name, description, event_date, reveal_date, photo_limit, is_public, album_theme, album_layout, album_style, language } = body;

    const { data, error } = await supabase.from('events').insert({
      event_code: eventCode(),
      host_user_id: user.id,
      owner_id: user.id,
      name,
      type: body.type || 'Other',
      description: description || '',
      event_date: event_date || null,
      reveal_at: reveal_date || null,
      reveal_date: reveal_date || null,
      photo_limit: photo_limit || 20,
      photo_limit_per_guest: photo_limit || 20,
      is_public: is_public || false,
      album_theme: album_theme || 'Classic Grid',
      album_layout: album_layout || 'grid',
      album_style: album_style || 'classic',
      language: language || 'en',
      member_count: 1,
      photo_count: 0,
    }).select().single();

    if (error) return errorResponse(400, error.message);

    await supabase.from('members').insert({
      event_id: data.event_id,
      user_id: user.id,
      role: 'owner',
      display_name: user.user_metadata?.display_name || user.email?.split('@')[0],
    });

    return successResponse({ event: normalizeEvent(data) }, 201);
  } catch (e: any) {
    return errorResponse(500, e?.message || 'Internal server error');
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: { 'Allow': 'GET, POST, OPTIONS' } });
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { GET, POST, OPTIONS }); }

