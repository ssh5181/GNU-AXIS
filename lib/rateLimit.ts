/**
 * 메모리 기반 고정 창(fixed window) 호출 제한.
 * 서버리스 인스턴스마다 따로 세므로 엄격한 전역 제한은 아니지만, 키 남용과 비용 폭주를 1차로 막는다.
 */
export interface Limit {
  max: number;
  windowMs: number;
}

export class RateLimiter {
  private hits = new Map<string, { count: number; reset: number }>();
  constructor(private readonly limit: Limit, private readonly maxKeys = 5000) {}

  /** 세지 않고, 한도에 걸렸는지만 확인한다 (실패 횟수만 세고 싶을 때). */
  peek(key: string, now = Date.now()): { ok: boolean; retryAfterSec: number } {
    const e = this.hits.get(key);
    if (!e || e.reset <= now || e.count < this.limit.max) return { ok: true, retryAfterSec: 0 };
    return { ok: false, retryAfterSec: Math.ceil((e.reset - now) / 1000) };
  }

  /** 허용되면 true를 돌려주고 1회 센다. */
  take(key: string, now = Date.now()): { ok: boolean; retryAfterSec: number } {
    let e = this.hits.get(key);
    if (!e || e.reset <= now) {
      if (this.hits.size >= this.maxKeys) this.prune(now);
      e = { count: 0, reset: now + this.limit.windowMs };
      this.hits.set(key, e);
    }
    if (e.count >= this.limit.max) return { ok: false, retryAfterSec: Math.ceil((e.reset - now) / 1000) };
    e.count++;
    return { ok: true, retryAfterSec: 0 };
  }

  private prune(now: number) {
    for (const [k, v] of this.hits) if (v.reset <= now) this.hits.delete(k);
    // 그래도 넘치면 오래된 것부터 버린다 (Map은 삽입 순서 유지)
    while (this.hits.size >= this.maxKeys) this.hits.delete(this.hits.keys().next().value!);
  }
}
