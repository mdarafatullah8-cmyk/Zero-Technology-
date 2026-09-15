import { describe, expect, it } from "vitest";
import { toPersonalProduct } from "../client/src/lib/personal";

describe("toPersonalProduct", () => {
  it("maps price, image, warranty, and stock into the shared product shape", () => {
    const product = toPersonalProduct({
      id: 7,
      title: "Personal charger",
      handle: "personal-charger",
      description: "A locally managed product",
      priceCents: 1899,
      currency: "PLN",
      imageUrl: "https://example.com/charger.png",
      categoryId: 3,
      inventory: 4,
      available: 1,
      warranty: "30 days",
    });

    expect(product.id).toBe("personal-7");
    expect(product.priceRange.min).toEqual({ amount: "18.99", currencyCode: "PLN" });
    expect(product.variants[0]?.availableForSale).toBe(true);
    expect(product.images[0]?.url).toBe("https://example.com/charger.png");
    expect(product.description).toContain("Warranty: 30 days");
  });

  it("applies an active scheduled percentage sale to Personal pricing", () => {
    const product = toPersonalProduct({
      id: 9,
      title: "Sale laptop",
      handle: "sale-laptop",
      description: null,
      priceCents: 10000,
      discountCents: 0,
      currency: "PLN",
      saleType: "percent",
      saleValue: 1500,
      saleStartsAt: new Date(Date.now() - 60_000),
      saleEndsAt: new Date(Date.now() + 60_000),
      imageUrl: null,
      categoryId: null,
      inventory: 2,
      available: 1,
      warranty: null,
    });
    expect(product.variants[0]?.price).toEqual({ amount: "85.00", currencyCode: "PLN" });
    expect(product.variants[0]?.compareAtPrice).toEqual({ amount: "100.00", currencyCode: "PLN" });
  });

  it("marks hidden or empty-stock records unavailable", () => {
    const product = toPersonalProduct({
      id: 8,
      title: "Unavailable item",
      handle: "unavailable-item",
      description: null,
      priceCents: 0,
      currency: "PLN",
      imageUrl: null,
      categoryId: null,
      inventory: 0,
      available: 0,
      warranty: null,
    });

    expect(product.variants[0]?.availableForSale).toBe(false);
    expect(product.images).toEqual([]);
  });
});
