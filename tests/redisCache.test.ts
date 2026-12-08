import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteCacheKeys, getOrLoadCache, type CacheStore } from "../lib/redisCache";

function createStore() {
    const values = new Map<string, unknown>();
    const expiries = new Map<string, number>();
    const get = vi.fn(async <T>(key: string) => (values.get(key) as T | undefined) ?? null);
    const set = vi.fn(async (key: string, value: unknown, options: { ex: number }) => {
        values.set(key, value);
        expiries.set(key, options.ex);
        return "OK";
    });
    const del = vi.fn(async (...keys: string[]) => {
        let deleted = 0;
        for (const key of keys) deleted += Number(values.delete(key));
        return deleted;
    });

    return { store: { get, set, del } as unknown as CacheStore, values, expiries, get, set, del };
}

describe("shared Redis content cache", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it("returns a cached value without loading MongoDB", async () => {
        const { store, values } = createStore();
        values.set("packages", [{ id: "cached" }]);
        const load = vi.fn(async () => [{ id: "database" }]);

        const result = await getOrLoadCache({ key: "packages", ttlSeconds: 300, load, store });

        expect(result).toEqual([{ id: "cached" }]);
        expect(load).not.toHaveBeenCalled();
    });

    it("loads on a miss and writes the value with the configured expiry", async () => {
        const { store, expiries } = createStore();
        const load = vi.fn(async () => ({ source: "mongo" }));

        const result = await getOrLoadCache({ key: "posts", ttlSeconds: 120, load, store });

        expect(result).toEqual({ source: "mongo" });
        expect(load).toHaveBeenCalledOnce();
        expect(expiries.get("posts")).toBe(120);
    });

    it("still serves source data when Redis reads or writes fail", async () => {
        const { store, get, set } = createStore();
        get.mockRejectedValueOnce(new Error("redis read failed"));
        set.mockRejectedValueOnce(new Error("redis write failed"));
        vi.spyOn(console, "warn").mockImplementation(() => undefined);

        const result = await getOrLoadCache({
            key: "packages",
            ttlSeconds: 300,
            load: async () => ["fresh"],
            store,
        });

        expect(result).toEqual(["fresh"]);
        expect(console.warn).toHaveBeenCalledTimes(2);
    });

    it("works without Redis and propagates source failures", async () => {
        const result = await getOrLoadCache({
            key: "packages",
            ttlSeconds: 300,
            load: async () => ["fresh"],
            store: null,
        });
        expect(result).toEqual(["fresh"]);

        await expect(getOrLoadCache({
            key: "packages",
            ttlSeconds: 300,
            load: async () => { throw new Error("MongoDB unavailable"); },
            store: null,
        })).rejects.toThrow("MongoDB unavailable");
    });

    it("invalidates only the requested keys and tolerates Redis errors", async () => {
        const { store, del } = createStore();
        await deleteCacheKeys(["packages", "posts"], store);
        expect(del).toHaveBeenCalledWith("packages", "posts");

        del.mockRejectedValueOnce(new Error("redis unavailable"));
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        await expect(deleteCacheKeys(["posts"], store)).resolves.toBeUndefined();
        await expect(deleteCacheKeys(["posts"], null)).resolves.toBeUndefined();
    });
});
