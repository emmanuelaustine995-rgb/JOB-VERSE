export async function getJson(url, { method = 'GET', body, headers = {}, timeout = 9000 } = {}) {
  const res = await fetch(url, {
    method,
    headers: { 'user-agent': 'JobVerse/1.0 (job search aggregator)', accept: 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
