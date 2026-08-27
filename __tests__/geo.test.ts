import { describe, expect, it } from "vitest";
import { countryFromCode, flagEmoji, isPrivateIp, normalizeCountryCode } from "../lib/geo";
import { sessionDeviceSchema } from "../lib/validation";

describe("geo helpers", () => {
  it("builds a flag emoji from a country code", () => {
    expect(flagEmoji("PK")).toBe("🇵🇰");
    expect(flagEmoji("us")).toBe("🇺🇸");
    expect(flagEmoji("xx")).toBe("");
  });

  it("resolves country names", () => {
    expect(countryFromCode("PK")?.name).toBe("Pakistan");
    expect(normalizeCountryCode("pk")).toBe("PK");
  });

  it("treats LAN addresses as private", () => {
    expect(isPrivateIp("192.168.18.184")).toBe(true);
    expect(isPrivateIp("10.0.0.1")).toBe(true);
    expect(isPrivateIp("8.8.8.8")).toBe(false);
    expect(isPrivateIp("100.64.0.1")).toBe(false);
  });
});

describe("session device payload", () => {
  it("accepts an optional country code", () => {
    expect(
      sessionDeviceSchema.safeParse({
        deviceId: "11111111-1111-4111-8111-111111111111",
        countryCode: "PK",
      }).success,
    ).toBe(true);
  });
});
