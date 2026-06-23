export async function toWebRequest(req: any): Promise<Request> {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host || 'localhost';
  const url = req.url?.startsWith('http') ? req.url : `${proto}://${host}${req.url || '/'}`;
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers || {})) {
    if (Array.isArray(value)) headers.set(key, value.join(','));
    else if (value != null) headers.set(key, String(value));
  }
  const init: RequestInit & { duplex?: 'half' } = {
    method: req.method || 'GET',
    headers,
  };
  if (!['GET', 'HEAD'].includes(init.method || 'GET')) {
    const chunks: Uint8Array[] = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? new Uint8Array(chunk) : new Uint8Array(Buffer.from(chunk)));
    }
    const body = Buffer.concat(chunks);
    init.body = body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) as ArrayBuffer;
  }
  return new Request(url, init);
}

export async function sendWebResponse(res: any, response: Response) {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  const body = Buffer.from(await response.arrayBuffer());
  res.end(body);
}

export async function dispatch(req: any, res: any, handlers: Record<string, Function>, params: Record<string, string> = {}) {
  try {
    const method = (req.method || 'GET').toUpperCase();
    const handler = handlers[method];
    if (!handler) {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Method not allowed' }));
      return;
    }
    const webReq = await toWebRequest(req);
    const response = await handler(webReq, { params });
    await sendWebResponse(res, response);
  } catch (e: any) {
    console.error('vercel_dispatch_error', e?.stack || e?.message || e);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: e?.message || 'Internal server error' }));
  }
}
