const API_ORIGIN = 'https://nexthorizon.onrender.com';

export async function onRequest({ request }) {
  const incoming = new URL(request.url);
  const upstream = new URL(incoming.pathname + incoming.search, API_ORIGIN);

  try {
    // Keep the browser on the NextHorizon domain while the API runs on Render.
    // This avoids cross-origin browser restrictions and keeps Render details hidden.
    const proxyRequest = new Request(upstream.toString(), request);
    const response = await fetch(proxyRequest);
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    headers.delete('content-length');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  } catch (error) {
    return Response.json(
      { error: 'The job service is temporarily unavailable. Please try again shortly.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
