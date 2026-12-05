export function getRetryAfterSeconds(resetAt: number, now: number): number {
  const restTime = Math.ceil((resetAt - now) / 1000);
  const result = Math.max(0, restTime);

  return result;
}

export function isRateLimited(
  requestCount: number,
  maxRequests: number,
  resetAt: number,
  now: number,
): boolean {
  if (now >= resetAt) return false;
  return requestCount >= maxRequests;
}
