import { describe, expect, it } from "vitest";
import { isConfiguredOwnerEmail } from "./_core/sdk";

describe("secondary admin identity matching", () => {
  it("matches the configured email without case or whitespace differences", () => {
    expect(isConfiguredOwnerEmail(" ZEROtechnology324@GMAIL.COM ", ["owner@example.com", "zerotechnology324@gmail.com"])).toBe(true);
  });

  it("does not grant access to an unconfigured email", () => {
    expect(isConfiguredOwnerEmail("other@example.com", ["owner@example.com", "zerotechnology324@gmail.com"])).toBe(false);
    expect(isConfiguredOwnerEmail(null, ["zerotechnology324@gmail.com"])).toBe(false);
  });
});
