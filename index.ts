import {
  createServiceClient,
  getCorsHeaders,
  isRateLimited,
  jsonResponse,
} from '../_shared/security.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

Deno.serve(async (request: Request) => {
  let corsHeaders: Record<string, string>;
  try {
    const headers = getCorsHeaders(request);
    if (!headers) return new Response('Forbidden', { status: 403 });
    corsHeaders = headers;
  } catch (error) {
    console.error(error);
    return new Response('Order service is not configured.', { status: 503 });
  }

  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, corsHeaders);
  }

  try {
    const client = createServiceClient();
    if (await isRateLimited(client, request, 'track-order', 10)) {
      return jsonResponse(
        { error: 'Too many tracking attempts. Please wait a minute and try again.' },
        429,
        corsHeaders
      );
    }

    const rawBody = await request.text();
    if (rawBody.length > 5_000) {
      return jsonResponse({ error: 'Tracking request is too large.' }, 413, corsHeaders);
    }
    let body: unknown;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: 'Invalid tracking request.' }, 400, corsHeaders);
    }

    if (!isRecord(body) || !Array.isArray(body.orders) || body.orders.length > 25) {
      return jsonResponse({ error: 'Invalid tracking request.' }, 400, corsHeaders);
    }

    const references = new Map<string, string>();
    for (const candidate of body.orders) {
      if (!isRecord(candidate)) {
        return jsonResponse({ error: 'Invalid order reference.' }, 400, corsHeaders);
      }
      const trackingCode =
        typeof candidate.trackingCode === 'string'
          ? candidate.trackingCode.trim().toUpperCase()
          : '';
      const phone =
        typeof candidate.phone === 'string'
          ? candidate.phone.replace(/\D/g, '')
          : '';
      if (!/^TRK-[A-F0-9]{32}$/.test(trackingCode) || phone.length < 10 || phone.length > 13) {
        return jsonResponse({ error: 'Invalid order reference.' }, 400, corsHeaders);
      }
      references.set(trackingCode, phone);
    }

    if (references.size === 0) return jsonResponse({ orders: [] }, 200, corsHeaders);

    const { data, error } = await client
      .from('orders')
      .select('*')
      .in('tracking_code', [...references.keys()]);

    if (error) {
      console.error('Order tracking lookup failed:', error.message);
      return jsonResponse(
        { error: 'We could not look up your order. Please try again later.' },
        503,
        corsHeaders
      );
    }

    const matchingOrders = (data ?? []).filter(
      (order) => references.get(order.tracking_code) === order.phone
    );
    return jsonResponse({ orders: matchingOrders }, 200, corsHeaders);
  } catch (error) {
    console.error('Order tracking service error:', error);
    return jsonResponse(
      { error: 'We could not look up your order. Please try again later.' },
      503,
      corsHeaders
    );
  }
});
