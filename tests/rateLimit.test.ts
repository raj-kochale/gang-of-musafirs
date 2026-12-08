import { afterEach, describe, expect, it, vi } from "vitest";
import { createRateLimiter, type DistributedLimiter } from "../lib/rateLimit";

function request(ip: string) {
    return new Request("https://example.test/api", { headers: { "x-real-ip": ip } });
}

describe("rate limiting", () => {
    afterEach(() => vi.useRealTimers());

    it("enforces the configured limit per IP in the local fallback", async () => {
        const limiter = createRateLimiter({ max: 2, interval: 60_000, prefix: "test" });

        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: true });
        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: true });
        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: false });
        expect(await limiter.check(request("192.0.2.2"))).toEqual({ success: true });
    });

    it("shares the rate limit between app instances when Redis is available", async () => {
        const counters = new Map<string, number>();
        const distributed: DistributedLimiter = {
            async limit(ip) {
                const count = (counters.get(ip) ?? 0) + 1;
                counters.set(ip, count);
                return { success: count <= 2 };
            },
        };
        const instanceA = createRateLimiter({ max: 2, interval: 60_000, prefix: "test" }, distributed);
        const instanceB = createRateLimiter({ max: 2, interval: 60_000, prefix: "test" }, distributed);

        expect(await instanceA.check(request("192.0.2.1"))).toEqual({ success: true });
        expect(await instanceB.check(request("192.0.2.1"))).toEqual({ success: true });
        expect(await instanceA.check(request("192.0.2.1"))).toEqual({ success: false });
    });

    it("falls back to the local limiter when Redis errors", async () => {
        const distributed: DistributedLimiter = {
            limit: vi.fn(async () => { throw new Error("Redis unavailable"); }),
        };
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const limiter = createRateLimiter({ max: 1, interval: 60_000, prefix: "test" }, distributed);

        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: true });
        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: false });
        expect(console.warn).toHaveBeenCalledOnce();
    });

    it("expires local fallback counters after the window", async () => {
        vi.useFakeTimers();
        const limiter = createRateLimiter({ max: 1, interval: 1_000, prefix: "test" });

        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: true });
        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: false });
        vi.advanceTimersByTime(1_001);
        expect(await limiter.check(request("192.0.2.1"))).toEqual({ success: true });
    });
});
