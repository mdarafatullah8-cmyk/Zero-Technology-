import { describe, expect, it } from "vitest";
import { formatMoney } from "../client/src/lib/format";

describe("storefront money presentation", () => {
  it("formats Shopify money objects with their currency", () => {
    expect(formatMoney({ amount: "1800.0", currencyCode: "PLN" })).toBe("PLN 1,800");
  });

  it("formats raw BDT amounts for recovered reference copy", () => {
    expect(formatMoney(2100, "BDT")).toBe("BDT 2,100");
  });
});
