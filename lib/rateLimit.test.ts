import { describe, expect, it } from "vitest";
import { RateLimiter } from "./rateLimit";

describe("RateLimiter.peek", () => {
  it("확인만 해서는 횟수가 늘지 않는다", () => {
    const r = new RateLimiter({ max: 2, windowMs: 1000 });
    for (let i = 0; i < 10; i++) expect(r.peek("a", 0).ok).toBe(true);
  });

  it("한도만큼 센 뒤에는 막고, 시간이 지나면 풀린다", () => {
    const r = new RateLimiter({ max: 2, windowMs: 1000 });
    r.take("a", 0);
    r.take("a", 0);
    expect(r.peek("a", 500)).toEqual({ ok: false, retryAfterSec: 1 });
    expect(r.peek("b", 500).ok).toBe(true);
    expect(r.peek("a", 1000).ok).toBe(true);
  });
});
