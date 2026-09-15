import { describe, expect, it } from "vitest";
import { parseProductDraft, productDraftKey, serializeProductDraft } from "../client/src/lib/product-draft";

describe("product draft persistence", () => {
  it("uses separate stable keys for new and existing products", () => {
    expect(productDraftKey()).toBe("personal-product-draft:new");
    expect(productDraftKey(42)).toBe("personal-product-draft:42");
  });

  it("round-trips the complete structured draft payload", () => {
    const draft = { title: "Laptop", brand: "TSL", barcode: "TSL-LAPTOP-0001-2026", details: { memory: "16 GB" }, media: [{ type: "video", url: "https://example.com/demo.mp4" }], specifications: [{ label: "Storage", value: "512 GB" }], variants: [{ title: "16 GB", inventory: 4 }], variantInventory: [{ size: "16 GB", color: "Black", inventory: 2 }], saleType: "percent", saleValue: "1500", sizes: ["16 GB"], colors: ["Black"] };
    expect(parseProductDraft(serializeProductDraft(draft))).toEqual(draft);
  });

  it("rejects malformed or non-object draft values", () => {
    expect(parseProductDraft("not-json")).toBeNull();
    expect(parseProductDraft("[]")).toBeNull();
  });
});
