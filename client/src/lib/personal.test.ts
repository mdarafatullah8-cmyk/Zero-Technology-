import { describe, expect, it } from "vitest";
import { toPersonalProduct } from "./personal";

describe("toPersonalProduct", () => {
  it("maps a personal record into the shared storefront product shape", () => {
    const product = toPersonalProduct({
      id: 7,
      title: "Personal charger",
      handle: "personal-charger",
      description: "A locally managed product",
      priceCents: 1899,
      currency: "pln",
      imageUrl: "https://example.com/charger.png",
      categoryId: 3,
      inventory: 4,
      available: 1,
      warranty: "30 days",
    });

    expect(product.id).toBe("personal-7");
    expect(product.handle).toBe("personal-charger");
    expect(product.priceRange.min).toEqual({ amount: "18.99", currencyCode: "pln" });
    expect(product.variants[0]?.availableForSale).toBe(true);
    expect(product.images[0]?.url).toBe("https://example.com/charger.png");
    expect(product.description).toContain("Warranty: 30 days");
  });

  it("marks hidden or empty-stock products unavailable", () => {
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
