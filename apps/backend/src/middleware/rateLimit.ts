interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const ipRequestMap = new Map<string, RateLimitEntry>();
const MAX_REQUESTS = Number(Bun.env.RATE_LIMIT_MAX) || 100;
const WINDOW_MS = Number(Bun.env.RATE_LIMIT_WINDOW) || 900000; // 15 menit

// Bersihkan entri lama setiap 5 menit
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of ipRequestMap.entries()) {
    if (now > entry.resetAt) {
      ipRequestMap.delete(ip);
    }
  }
}, 300000);

export const rateLimitMiddleware = (context: any) => {
  const ip = context.request.headers.get('x-forwarded-for') || 
             context.request.headers.get('x-real-ip') || 
             'unknown';
  
  const now = Date.now();
  const entry = ipRequestMap.get(ip);

  if (!entry) {
    ipRequestMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  if (now > entry.resetAt) {
    // Window expired, reset
    ipRequestMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  entry.count += 1;
  if (entry.count > MAX_REQUESTS) {
    context.set.status = 429;
    throw new Error('Terlalu banyak permintaan. Coba lagi nanti.');
  }
};