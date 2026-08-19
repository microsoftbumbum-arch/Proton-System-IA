const cache = new Map();

export function getCachedValue(key, now = Date.now()) {
  const item = cache.get(String(key));
  if (!item) return null;
  if (item.expiresAt <= now) {
    cache.delete(String(key));
    return null;
  }
  return item.value;
}

export function setCachedValue(key, value, ttlMs, now = Date.now()) {
  const ttl = Math.max(1, Number(ttlMs) || 1);
  cache.set(String(key), { value, expiresAt: now + ttl });
  return value;
}

export async function withShortCache(key, ttlMs, loader, now = Date.now()) {
  const cached = getCachedValue(key, now);
  if (cached !== null) return { value: cached, cached: true };
  const value = await loader();
  setCachedValue(key, value, ttlMs, now);
  return { value, cached: false };
}

export function clearPublicApiCache() {
  cache.clear();
}
