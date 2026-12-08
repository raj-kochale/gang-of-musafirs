import { Redis } from "@upstash/redis";

let redisClient: Redis | null = null;
let redisUnavailable = false;

/** Returns a shared Upstash Redis client when the Vercel integration is configured. */
export function getRedisClient(): Redis | null {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) return null;
    if (!redisClient && !redisUnavailable) {
        try {
            redisClient = new Redis({ url, token });
        } catch (error) {
            redisUnavailable = true;
            console.error("Redis client could not be initialized:", error);
        }
    }

    return redisClient;
}
