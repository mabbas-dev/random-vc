import { describe, expect, it } from "vitest";
import {
  contactSchema,
  queueJoinSchema,
  reportCreateSchema,
  sanitizeText,
  siteSettingsUpdateSchema,
} from "../lib/validation";
import { MemoryRateLimiter } from "../lib/rate-limit";
import { SessionManager } from "../server/session-manager";

describe("validation", () => {
  it("rejects unknown genders", () => {
    expect(queueJoinSchema.safeParse({ gender: "alien", preferredGender: "any" }).success).toBe(
      false,
    );
  });

  it("accepts valid queue joins", () => {
    expect(
      queueJoinSchema.safeParse({ gender: "female", preferredGender: "male" }).success,
    ).toBe(true);
  });

  it("strips html from report descriptions", () => {
    const parsed = reportCreateSchema.parse({
      reportedSessionId: "clxxxxxxxxxxxxxxxxxxxxxxxx",
      reason: "spam",
      description: "<script>alert(1)</script>hello",
    });
    expect(parsed.description).toBe("alert(1)hello");
  });

  it("sanitizes control characters", () => {
    expect(sanitizeText("hi\u0000there")).toBe("hithere");
  });

  it("clamps match fallback seconds", () => {
    expect(
      siteSettingsUpdateSchema.safeParse({ matchFallbackSeconds: 1 }).success,
    ).toBe(false);
    expect(
      siteSettingsUpdateSchema.safeParse({ matchFallbackSeconds: 15 }).success,
    ).toBe(true);
  });

  it("requires a real email on contact", () => {
    expect(
      contactSchema.safeParse({ name: "A", email: "nope", message: "hello there!!" }).success,
    ).toBe(false);
  });
});

describe("rate limiter", () => {
  it("blocks after the max hits in a window", () => {
    const limiter = new MemoryRateLimiter(1000, 2);
    expect(limiter.allow("a", 0)).toBe(true);
    expect(limiter.allow("a", 10)).toBe(true);
    expect(limiter.allow("a", 20)).toBe(false);
    expect(limiter.allow("a", 1100)).toBe(true);
  });
});

describe("session manager", () => {
  it("replaces a duplicate session connection", () => {
    const manager = new SessionManager();
    expect(manager.register("s1", "sock-a")).toBeUndefined();
    expect(manager.register("s1", "sock-b")).toBe("sock-a");
    expect(manager.getSocket("s1")).toBe("sock-b");
    expect(manager.onlineCount()).toBe(1);
  });

  it("cleans up on unregister", () => {
    const manager = new SessionManager();
    manager.register("s1", "sock-a");
    manager.unregister("sock-a");
    expect(manager.onlineCount()).toBe(0);
  });
});
