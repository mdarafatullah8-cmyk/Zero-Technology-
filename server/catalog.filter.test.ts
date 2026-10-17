import { describe, expect, it } from "vitest";
import { matchesCategory, resolveCategory, type CatalogCategory } from "../client/src/pages/Shop";
import type { Product } from "../shared/commerce/types";

const category = (id: string, label: string): CatalogCategory => ({ id, label, slug: label.toLowerCase().replace(/[^a-z0-9]+/g, "-") });
const product = (overrides: Partial<Product>): Product => ({
  id: "product-1",
  handle: "product-1",
  title: "Product",
  description: "",
  descriptionHtml: "",
  productType: null,
  vendor: null,
  tags: [],
  images: [],
  priceRange: { min: { amount: "10", currencyCode: "USD" }, max: { amount: "10", currencyCode: "USD" } },
  options: [],
  variants: [],
  ...overrides,
});

describe("catalog category filtering", () => {
  it("matches only the assigned personal category token", () => {
    const selected = category("7", "RAM & SSD Storage");
    expect(matchesCategory(product({ productType: "personal-category-7", tags: ["personal-category:7"] }), selected, "personal")).toBe(true);
    expect(matchesCategory(product({ productType: "personal-category-8", tags: ["personal-category:8"] }), selected, "personal")).toBe(false);
  });

  it("requires all meaningful Shopify category terms instead of returning unrelated products", () => {
    const selected = category("ram", "RAM & SSD Storage");
    expect(matchesCategory(product({ title: "16GB RAM SSD Storage Kit", tags: ["ram", "ssd"] }), selected, "shopify")).toBe(true);
    expect(matchesCategory(product({ title: "Laptop Charger", tags: ["charger"] }), selected, "shopify")).toBe(false);
  });

  it("keeps an unknown URL category isolated instead of falling back to all products", () => {
    const selected = resolveCategory([category("all", "All Products")], "ram-and-ssd-storage");
    expect(selected.id).toBe("ram-and-ssd-storage");
    expect(matchesCategory(product({ productType: "Personal Catalog", tags: [] }), selected, "personal")).toBe(false);
  });
});
