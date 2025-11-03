// Simple CORS handler for Next.js API routes
export function withCORS(handler) {
  return async (request, context) => {
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, UPDATE',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 200,
        headers,
      });
    }

    const response = await handler(request, context);
    const target = response || new Response(null, { status: 200 });

    Object.entries(headers).forEach(([key, value]) => {
      target.headers.set(key, value);
    });

    return target;
  };
}