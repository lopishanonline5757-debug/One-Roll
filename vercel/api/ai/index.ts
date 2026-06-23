import { dispatch } from '../_lib/vercel.js';
import { createClient } from '@supabase/supabase-js';
import { successResponse, errorResponse } from '../_lib/supabase.js';

function getAdmin() {
  return createClient(
    process.env.SUPABASE_URL || '',
    process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    { auth: { persistSession: false } }
  );
}

async function tagsWithOpenAI(photoUrl: string, openaiKey: string): Promise<string[]> {
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: 'List 5-8 descriptive tags for this event photo as a JSON array of strings. Only output the JSON array, no markdown, no explanation.' },
          { type: 'image_url', image_url: { url: photoUrl, detail: 'low' } },
        ],
      }],
      max_tokens: 200,
    }),
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    throw new Error(`OpenAI API error: ${errBody}`);
  }

  const data = await resp.json();
  const raw = data.choices?.[0]?.message?.content || '[]';
  return JSON.parse(raw.replace(/```json|```/g, '').trim());
}

async function tagsWithGemini(photoUrl: string, geminiKey: string): Promise<string[]> {
  const imageResp = await fetch(photoUrl);
  if (!imageResp.ok) throw new Error(`Could not fetch image for Gemini (${imageResp.status})`);
  const contentType = imageResp.headers.get('content-type') || 'image/jpeg';
  const buffer = Buffer.from(await imageResp.arrayBuffer());
  const base64 = buffer.toString('base64');

  const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: 'List 5-8 descriptive tags for this event photo as a JSON array of strings. Only output the JSON array, no markdown, no explanation.' },
          { inline_data: { mime_type: contentType, data: base64 } },
        ],
      }],
    }),
  });

  if (!resp.ok) {
    const errBody = await resp.text();
    throw new Error(`Gemini API error: ${errBody}`);
  }

  const data = await resp.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
  return JSON.parse(raw.replace(/```json|```/g, '').trim());
}

export async function GET(req: Request) {
  try {
    const supabase = getAdmin();
    const auth = req.headers.get('Authorization') || '';
    const token = auth.replace('Bearer ', '');
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return errorResponse(401, 'Not authenticated');

    const url = new URL(req.url);
    const action = url.searchParams.get('action');
    const eventId = url.searchParams.get('event_id');
    const photoId = url.searchParams.get('photo_id');

    // Timeline endpoint: /api/ai?action=timeline&event_id=xxx
    if (action === 'timeline' && eventId) {
      const { data: photos, error: pErr } = await supabase
        .from('photos')
        .select('*')
        .eq('event_id', eventId)
        .order('created_at', { ascending: true });
      if (pErr) return errorResponse(400, pErr.message);
      if (!photos || photos.length === 0) return successResponse({ timeline: [] });

      const segments = [];
      let currentSegment = { title: 'Start', time: photos[0]?.created_at, photos: [] as any[] };
      let prevDate = '';

      for (const photo of photos) {
        const d = new Date(photo.created_at);
        const dateKey = d.toDateString();
        if (dateKey !== prevDate && currentSegment.photos.length > 0) {
          const hours = currentSegment.photos.map(p => new Date(p.created_at).getHours());
          const minH = Math.min(...hours);
          const maxH = Math.max(...hours);
          const fmt = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
          currentSegment.title = `${fmt(minH)} – ${fmt(maxH)}`;
          segments.push(currentSegment);
          currentSegment = { title: dateKey, time: photo.created_at, photos: [] };
        }
        currentSegment.photos.push(photo);
        prevDate = dateKey;
      }

      if (currentSegment.photos.length > 0) {
        const hours = currentSegment.photos.map(p => new Date(p.created_at).getHours());
        const minH = Math.min(...hours);
        const maxH = Math.max(...hours);
        const fmt = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
        currentSegment.title = `${fmt(minH)} – ${fmt(maxH)}`;
        segments.push(currentSegment);
      }

      return successResponse({ timeline: segments, total_photos: photos.length });
    }

    // Tags lookup: /api/ai?photo_id=xxx
    if (photoId) {
      const { data, error } = await supabase.from('photo_tags').select('*').eq('photo_id', photoId);
      if (error) return errorResponse(400, error.message);
      return successResponse({ tags: data || [] });
    }

    const { data, error } = await supabase.from('photo_tags').select('*').eq('user_id', user.id).limit(50);
    if (error) return errorResponse(400, error.message);
    return successResponse({ tags: data || [] });
  } catch (e: any) {
    return errorResponse(500, e.message || 'Internal server error');
  }
}

export async function POST(req: Request) {
  try {
    const supabase = getAdmin();
    const auth = req.headers.get('Authorization') || '';
    const token = auth.replace('Bearer ', '');
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return errorResponse(401, 'Not authenticated');

    const { photo_url, photo_id } = await req.json();
    if (!photo_url) return errorResponse(400, 'photo_url required');

    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    let tags: string[] = [];
    try {
      if (openaiKey) tags = await tagsWithOpenAI(photo_url, openaiKey);
      else if (geminiKey) tags = await tagsWithGemini(photo_url, geminiKey);
      else return errorResponse(503, 'AI tagging unavailable. Configure OPENAI_API_KEY or GEMINI_API_KEY.');
    } catch (e: any) {
      console.error('ai_tags_failed', e?.message || e);
      tags = ['photo'];
    }

    if (photo_id) {
      await supabase.from('photo_tags').delete().eq('photo_id', photo_id);
      const inserts = tags.map(tag => ({
        photo_id,
        user_id: user.id,
        tag: tag.toLowerCase().trim(),
        source: 'ai',
      }));
      await supabase.from('photo_tags').insert(inserts);
    }

    return successResponse({ tags, count: tags.length });
  } catch (e: any) {
    return errorResponse(500, e.message || 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { GET, POST }); }

