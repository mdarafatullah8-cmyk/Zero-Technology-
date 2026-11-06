import { describe, expect, it } from "vitest";
import type { Product } from "@shared/commerce/types";
import { rankRelatedProducts } from "./recommendations";

function product(overrides: Partial<Product>): Product {
  return {
    id: "base",
    handle: "base",
    title: "Base product",
    description: "",
    descriptionHtml: "",
    productType: "Laptop",
    vendor: null,
    tags: [],
    images: [],
    priceRange: { min: { amount: "0", currencyCode: "BDT" }, max: { amount: "0", currencyCode: "BDT" } },
    options: [],
    variants: [],
    ...overrides,
  };
}

describe("rankRelatedProducts", () => {
  it("prioritizes same product type and excludes the product currently open", () => {
    const current = product({ handle: "current", tags: ["screen"] });
    const sameType = product({ id: "same-type", handle: "same-type", productType: "Laptop", tags: ["screen"] });
    const unrelated = product({ id: "unrelated", handle: "unrelated", productType: "Accessory", tags: [] });

    expect(rankRelatedProducts([current, unrelated, sameType], current).map(item => item.handle)).toEqual(["same-type", "unrelated"]);
  });

  it("uses saved brand metadata as an additional recommendation signal", () => {
    const current = product({ handle: "current" }) as Product & { brand: string };
    current.brand = "Lenovo";
    const sameBrand = product({ id: "brand-match", handle: "brand-match", productType: "Accessory" }) as Product & { brand: string };
    sameBrand.brand = "Lenovo";
    const other = product({ id: "other", handle: "other", productType: "Accessory" });

    expect(rankRelatedProducts([other, sameBrand], current)[0]?.handle).toBe("brand-match");
  });
});
