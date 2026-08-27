type Bucket = Map<string, number[]>;

export class MemoryRateLimiter {
  private readonly hits: Bucket = new Map();

  constructor(
    private readonly windowMs: number,
    private readonly max: number,
  ) {}

  allow(key: string, now = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    const timestamps = (this.hits.get(key) ?? []).filter((t) => t > cutoff);
    if (timestamps.length >= this.max) {
      this.hits.set(key, timestamps);
      return false;
    }
    timestamps.push(now);
    this.hits.set(key, timestamps);
    return true;
  }

  remaining(key: string, now = Date.now()): number {
    const cutoff = now - this.windowMs;
    const timestamps = (this.hits.get(key) ?? []).filter((t) => t > cutoff);
    return Math.max(0, this.max - timestamps.length);
  }
}

export const loginLimiter = new MemoryRateLimiter(15 * 60 * 1000, 5);
export const sessionCreateLimiter = new MemoryRateLimiter(60 * 60 * 1000, 20);
export const reportLimiter = new MemoryRateLimiter(10 * 60 * 1000, 5);
export const joinQueueLimiter = new MemoryRateLimiter(60 * 1000, 12);
export const signalLimiter = new MemoryRateLimiter(10 * 1000, 80);
export const skipLimiter = new MemoryRateLimiter(60 * 1000, 20);
export const contactLimiter = new MemoryRateLimiter(15 * 60 * 1000, 5);
