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

    const { data, error } = await supabase
      .from('photos')
      .select('*')
      .eq('event_id', params.id)
      .order('created_at', { ascending: false });

    if (error) return errorResponse(400, error.message);
    return successResponse({ photos: data || [] });
  } catch (e) {
    return errorResponse(500, 'Internal server error');
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = getClient(req);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return errorResponse(401, 'Not authenticated');

    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) return errorResponse(400, 'File required');

    const ext = file.name.split('.').pop() || 'jpg';
    const fileName = `${user.id}/${params.id}/${Date.now()}.${ext}`;

    const { data: upload, error: uploadError } = await supabase.storage
      .from('photos')
      .upload(fileName, file, { contentType: file.type });

    if (uploadError) return errorResponse(400, uploadError.message);

    const { data: { publicUrl } } = supabase.storage.from('photos').getPublicUrl(fileName);

    const { data, error } = await supabase.from('photos').insert({
      event_id: params.id,
      user_id: user.id,
      url: publicUrl,
      thumbnail_url: publicUrl,
      filename: file.name,
      size: file.size,
      mime_type: file.type,
    }).select().single();

    if (error) return errorResponse(400, error.message);

    // Update photo count
    await supabase.rpc('increment_photo_count', { event_id: params.id });

    return successResponse({ photo: data }, 201);
  } catch (e) {
    return errorResponse(500, 'Internal server error');
  }
}

export default async function handler(req: any, res: any) { return dispatch(req, res, { GET, POST }, { id: String(req.query?.id || '') }); }

