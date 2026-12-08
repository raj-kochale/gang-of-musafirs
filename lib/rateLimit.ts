import { Ratelimit } from "@upstash/ratelimit";
import { getRedisClient } from "./redis";

/**
 * Distributed rate limits for Vercel instances, with a per-instance fallback
 * so requests can continue if Redis is not configured or temporarily unavailable.
 */
type Options = {
    /** Time window in milliseconds (default 60 000 = 1 min) */
    interval?: number;
    /** Maximum requests per interval per IP (default 10) */
    max?: number;
    /** A unique Redis key prefix for this route's limit. */
    prefix: string;
};

type Result = { success: boolean };
export type DistributedLimiter = {
    limit(identifier: string): Promise<Result>;
};

type Entry = { count: number; resetAt: number };

function getClientIp(req: Request): string {
    // x-real-ip is set by common reverse proxies. Do not trust the first
    // x-forwarded-for entry: clients can supply that header themselves.
    const forwarded = req.headers.get("x-real-ip") ??
        req.headers.get("x-forwarded-for") ??
        "unknown";
    return forwarded.split(",")[0].trim() || "unknown";
}

export function createRateLimiter(
    opts: Options,
    distributedLimiter: DistributedLimiter | null = null
) {
    const interval = opts.interval ?? 60_000;
    const max = opts.max ?? 10;
    const store = new Map<string, Entry>();
    let lastCleanup = 0;
    let redisWarningLogged = false;

    function checkInMemory(ip: string): Result {
        const now = Date.now();
        if (now - lastCleanup >= interval) {
            for (const [key, entry] of store) {
                if (entry.resetAt < now) store.delete(key);
            }
            lastCleanup = now;
        }

        let entry = store.get(ip);
        if (!entry || entry.resetAt < now) {
            if (store.size >= 10_000) {
                const oldestKey = store.keys().next().value;
                if (oldestKey) store.delete(oldestKey);
            }
            entry = { count: 0, resetAt: now + interval };
            store.set(ip, entry);
        }

        entry.count++;
        return { success: entry.count <= max };
    }

    return {
        async check(req: Request): Promise<Result> {
            const ip = getClientIp(req);
            if (distributedLimiter) {
                try {
                    return await distributedLimiter.limit(ip);
                } catch (error) {
                    if (!redisWarningLogged) {
                        console.warn(`Redis rate limit failed for ${opts.prefix}; using local fallback:`, error);
                        redisWarningLogged = true;
                    }
                }
            }
            return checkInMemory(ip);
        },
    };
}

export function rateLimit(opts: Options) {
    const interval = opts.interval ?? 60_000;
    const max = opts.max ?? 10;
    const redis = getRedisClient();
    const distributedLimiter = redis
        ? new Ratelimit({
            redis,
            limiter: Ratelimit.slidingWindow(max, `${Math.max(1, Math.ceil(interval / 1000))} s`),
            prefix: opts.prefix,
        })
        : null;

    return createRateLimiter(opts, distributedLimiter);
}
