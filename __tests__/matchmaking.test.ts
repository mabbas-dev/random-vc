import { describe, expect, it } from "vitest";
import { InMemoryMatchmakingService } from "../server/matchmaking-service";
import {
  areCompatible,
  prefersPartner,
  type WaitingUser,
} from "../lib/matchmaking/types";

function user(partial: Partial<WaitingUser> & Pick<WaitingUser, "socketId" | "sessionId">): WaitingUser {
  return {
    gender: "male",
    preferredGender: "any",
    joinedAt: 0,
    status: "waiting",
    blockedSessionIds: new Set(),
    ...partial,
  };
}

describe("prefersPartner", () => {
  it("matches any preference immediately", () => {
    expect(
      prefersPartner({ preferredGender: "any", joinedAt: 0 }, "female", 1000, 15_000),
    ).toBe(true);
  });

  it("honors a specific preference before timeout", () => {
    expect(
      prefersPartner({ preferredGender: "female", joinedAt: 0 }, "male", 1000, 15_000),
    ).toBe(false);
    expect(
      prefersPartner({ preferredGender: "female", joinedAt: 0 }, "female", 1000, 15_000),
    ).toBe(true);
  });

  it("falls back after the timeout", () => {
    expect(
      prefersPartner({ preferredGender: "female", joinedAt: 0 }, "male", 16_000, 15_000),
    ).toBe(true);
  });
});

describe("areCompatible", () => {
  it("never matches the same session or socket", () => {
    const a = user({ socketId: "1", sessionId: "s1" });
    const b = user({ socketId: "1", sessionId: "s2" });
    const c = user({ socketId: "2", sessionId: "s1" });
    expect(areCompatible(a, b, 0, 15_000)).toBe(false);
    expect(areCompatible(a, c, 0, 15_000)).toBe(false);
  });

  it("respects blocks in either direction", () => {
    const a = user({
      socketId: "1",
      sessionId: "s1",
      blockedSessionIds: new Set(["s2"]),
    });
    const b = user({ socketId: "2", sessionId: "s2" });
    expect(areCompatible(a, b, 0, 15_000)).toBe(false);
  });
});

describe("InMemoryMatchmakingService", () => {
  it("matches preferred genders when both are available", () => {
    const svc = new InMemoryMatchmakingService({ fallbackMs: 15_000, now: () => 0 });
    svc.enqueue({
      socketId: "m1",
      sessionId: "sm1",
      gender: "male",
      preferredGender: "female",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    svc.enqueue({
      socketId: "f1",
      sessionId: "sf1",
      gender: "female",
      preferredGender: "male",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    const pair = svc.tryMatch(0);
    expect(pair).not.toBeNull();
    expect(svc.size()).toBe(0);
  });

  it("does not match a preferred-gender miss before timeout", () => {
    const svc = new InMemoryMatchmakingService({ fallbackMs: 15_000 });
    svc.enqueue({
      socketId: "m1",
      sessionId: "sm1",
      gender: "male",
      preferredGender: "female",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    svc.enqueue({
      socketId: "m2",
      sessionId: "sm2",
      gender: "male",
      preferredGender: "female",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    expect(svc.tryMatch(1_000)).toBeNull();
    expect(svc.size()).toBe(2);
  });

  it("falls back to any compatible user after timeout", () => {
    const svc = new InMemoryMatchmakingService({ fallbackMs: 15_000 });
    svc.enqueue({
      socketId: "m1",
      sessionId: "sm1",
      gender: "male",
      preferredGender: "female",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    svc.enqueue({
      socketId: "m2",
      sessionId: "sm2",
      gender: "male",
      preferredGender: "any",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    const pair = svc.tryMatch(16_000);
    expect(pair).not.toBeNull();
    expect(svc.size()).toBe(0);
  });

  it("removes users from the queue when dequeued", () => {
    const svc = new InMemoryMatchmakingService({ fallbackMs: 15_000 });
    svc.enqueue({
      socketId: "a",
      sessionId: "sa",
      gender: "male",
      preferredGender: "any",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    svc.dequeueBySocket("a");
    expect(svc.size()).toBe(0);
    expect(svc.tryMatch(0)).toBeNull();
  });

  it("prevents duplicate matches for the same user", () => {
    const svc = new InMemoryMatchmakingService({ fallbackMs: 15_000 });
    svc.enqueue({
      socketId: "a",
      sessionId: "sa",
      gender: "male",
      preferredGender: "any",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    svc.enqueue({
      socketId: "b",
      sessionId: "sb",
      gender: "female",
      preferredGender: "any",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    svc.enqueue({
      socketId: "c",
      sessionId: "sc",
      gender: "unspecified",
      preferredGender: "any",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    const matches = svc.drainMatches(0);
    expect(matches).toHaveLength(1);
    expect(svc.size()).toBe(1);
  });

  it("does not rematch blocked users even after fallback", () => {
    const svc = new InMemoryMatchmakingService({ fallbackMs: 1 });
    svc.enqueue({
      socketId: "a",
      sessionId: "sa",
      gender: "male",
      preferredGender: "female",
      joinedAt: 0,
      blockedSessionIds: new Set(["sb"]),
    });
    svc.enqueue({
      socketId: "b",
      sessionId: "sb",
      gender: "female",
      preferredGender: "male",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    expect(svc.tryMatch(50_000)).toBeNull();
  });

  it("replacing a session removes the previous queue entry", () => {
    const svc = new InMemoryMatchmakingService({ fallbackMs: 15_000 });
    svc.enqueue({
      socketId: "old",
      sessionId: "sa",
      gender: "male",
      preferredGender: "any",
      joinedAt: 0,
      blockedSessionIds: new Set(),
    });
    svc.enqueue({
      socketId: "new",
      sessionId: "sa",
      gender: "male",
      preferredGender: "any",
      joinedAt: 1,
      blockedSessionIds: new Set(),
    });
    expect(svc.size()).toBe(1);
    expect(svc.getBySocket("old")).toBeUndefined();
    expect(svc.getBySocket("new")?.sessionId).toBe("sa");
  });
});
