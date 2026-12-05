import { Ratelimit } from "@upstash/ratelimit";
import { createRedisClient } from "./redis-client";
import { getRetryAfterSeconds } from "./rate-limit";
export function createDemoRateLimiters() {
  const redis = createRedisClient();

  return {
    minute: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(5, "60 s"),
      prefix: "support-assistant:minute",
      analytics: false,
      timeout: 3000,
    }),
    day: new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(20, "1 d"),
      prefix: "support-assistant:day",
      analytics: false,
      timeout: 3000,
    }),
  };
}

export async function checkDemoRateLimit(): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const limiters = createDemoRateLimiters();
  const minute = await limiters.minute.limit("global-demo");
  if (minute.reason === "timeout") {
    throw new Error("Anfragelimit momentan nicht verfügbar.");
  }
  if (!minute.success) {
    return {
      allowed: false,
      retryAfterSeconds: getRetryAfterSeconds(minute.reset, Date.now()),
    };
  }

  const day = await limiters.day.limit("global-demo");
  if (day.reason === "timeout") {
    throw new Error("Anfragelimit momentan nicht verfügbar.");
  }
  if (!day.success) {
    return {
      allowed: false,
      retryAfterSeconds: getRetryAfterSeconds(day.reset, Date.now()),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
