import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';

export function getCorsHeaders(request: Request): Record<string, string> | null {
  const allowedOrigin = Deno.env.get('APP_ORIGIN');
  if (!allowedOrigin) {
    throw new Error('APP_ORIGIN is not configured for the order functions.');
  }

  const requestOrigin = request.headers.get('origin');
  if (requestOrigin && requestOrigin !== allowedOrigin) return null;

  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

export function createServiceClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceRoleKey) {
    throw new Error('Supabase service environment is not configured.');
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function isRateLimited(
  client: SupabaseClient,
  request: Request,
  endpoint: string,
  maxRequests: number
): Promise<boolean> {
  const forwardedIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const address = request.headers.get('x-real-ip') ?? forwardedIp ?? 'unknown';
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(address)
  );
  const requestKey = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');

  const { data, error } = await client.rpc('consume_edge_rate_limit', {
    p_endpoint: endpoint,
    p_request_key: requestKey,
    p_max_requests: maxRequests,
    p_window_seconds: 60,
  });
  if (error) throw new Error('Unable to verify request rate limit.');
  return data !== true;
}

export function jsonResponse(
  body: unknown,
  status: number,
  corsHeaders: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
