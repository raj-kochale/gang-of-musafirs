import type { Redis } from "@upstash/redis";
import { getRedisClient } from "./redis";

export type CacheStore = Pick<Redis, "get" | "set" | "del">;

type CacheOptions<T> = {
    key: string;
    ttlSeconds: number;
    load: () => Promise<T>;
    store?: CacheStore | null;
};

/** Read shared cache first, then load from the source of truth and cache the result. */
export async function getOrLoadCache<T>({
    key,
    ttlSeconds,
    load,
    store = getRedisClient(),
}: CacheOptions<T>): Promise<T> {
    if (store) {
        try {
            const cached = await store.get<T>(key);
            if (cached !== null && cached !== undefined) return cached;
        } catch (error) {
            console.warn(`Redis read failed for ${key}; loading from the source:`, error);
        }
    }

    const value = await load();

    if (store) {
        try {
            await store.set(key, value, { ex: ttlSeconds });
        } catch (error) {
            console.warn(`Redis write failed for ${key}; serving loaded data:`, error);
        }
    }

    return value;
}

/** Invalidation is best-effort; every cache entry also has a finite TTL. */
export async function deleteCacheKeys(
    keys: string[],
    store: CacheStore | null = getRedisClient()
): Promise<void> {
    if (!store || keys.length === 0) return;

    try {
        await store.del(...keys);
    } catch (error) {
        console.warn("Redis cache invalidation failed; entries will expire by TTL:", error);
    }
}
