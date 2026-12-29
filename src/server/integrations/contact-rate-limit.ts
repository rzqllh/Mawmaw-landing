import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { getContactRateLimitConfig } from "@/config/env";

const config = getContactRateLimitConfig();
export const ratelimit = config
  ? new Ratelimit({
      redis: new Redis({
        url: config.url,
        token: config.token,
      }),
      limiter: Ratelimit.slidingWindow(3, "60 s"),
      analytics: true,
      prefix: "@upstash/ratelimit",
    })
  : null;
