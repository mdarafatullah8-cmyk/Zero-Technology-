import { describe, expect, it } from "vitest";
import { canProceedToCheckout, checkoutAction } from "../client/src/lib/commerce-mode";

describe("commerce mode checkout policy", () => {
  it("requires a Shopify checkout URL only in Shopify mode", () => {
    expect(canProceedToCheckout("shopify", null)).toBe(false);
    expect(canProceedToCheckout("shopify", "https://shop.myshopify.com/checkouts/example")).toBe(true);
    expect(checkoutAction("shopify")).toBe("shopify-checkout");
  });

  it("allows the personal flow without a Shopify checkout URL", () => {
    expect(canProceedToCheckout("personal", null)).toBe(true);
    expect(checkoutAction("personal")).toBe("personal-order");
  });
});
