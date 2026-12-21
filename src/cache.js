// Small in-memory cache. Serves stale data if the upstream API fails.
const store = new Map();
const inflight = new Map();

export async function cached(key, ttlMs, fn) {
  const hit = store.get(key);
  if (hit && hit.exp > Date.now()) return hit.val;
  if (inflight.has(key)) return inflight.get(key);

  const p = (async () => {
    try {
      const val = await fn();
      store.set(key, { val, exp: Date.now() + ttlMs });
      if (store.size > 600) store.delete(store.keys().next().value);
      return val;
    } catch (err) {
      if (hit) return hit.val; // stale is better than nothing
      throw err;
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, p);
  return p;
}

export function clearCache() { store.clear(); }
