import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

export const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
export const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const fallbackUrl = 'https://example.supabase.co';
const fallbackKey = 'missing-env-key';

export const supabaseAdmin = supabaseUrl && supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

export const supabasePublic = createClient(supabaseUrl || fallbackUrl, supabaseAnonKey || fallbackKey);

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function isSupabaseAdminConfigured() {
  return Boolean(supabaseUrl && supabaseServiceKey && supabaseAdmin);
}

export function createSupabaseClient(token: string) {
  return createClient(supabaseUrl || fallbackUrl, supabaseAnonKey || fallbackKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

export function getSupabaseClient(authHeader?: string) {
  if (!authHeader) return createClient(supabaseUrl || fallbackUrl, supabaseAnonKey || fallbackKey);
  const token = authHeader.replace('Bearer ', '');
  return createClient(supabaseUrl || fallbackUrl, supabaseAnonKey || fallbackKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

export function errorResponse(status: number, message: string) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function successResponse(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function getUserFromRequest(req: Request) {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return null;
  const token = authHeader.replace('Bearer ', '');
  const client = supabaseAdmin || supabasePublic;
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}

export async function getProfile(userId: string) {
  if (!supabaseAdmin) return null;
  const { data } = await supabaseAdmin
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return data;
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export { sendEmail } from './email.js';

