import { describe, expect, it } from "vitest";
import { selectPersonalVariant, toPersonalCartMetadata, toPersonalProduct } from "../client/src/lib/personal";

describe("personal Amazon-style catalog metadata", () => {
  it("keeps the saved primary card image ahead of later gallery uploads", () => {
    const product = toPersonalProduct({
      id: 11, title: "Stable card image", handle: "stable-card-image", description: null, priceCents: 1000, currency: "BTD", imageUrl: "https://example.com/primary.jpg",
      galleryJson: JSON.stringify([{ type: "image", url: "https://example.com/new-upload.jpg" }, { type: "image", url: "https://example.com/primary.jpg" }]),
      categoryId: 2, inventory: 1, available: 1, warranty: null,
    });
    expect(product.images[0]?.url).toBe("https://example.com/primary.jpg");
  });

  it("preserves gallery media and exposes video entries for the storefront", () => {
    const product = toPersonalProduct({
      id: 12, title: "Creator laptop", handle: "creator-laptop", description: "<h3>Fast laptop</h3><script>alert(1)</script><img src=x onerror=alert(2)>", brand: "Example", sku: "EX-12",
      priceCents: 100000, discountCents: 5000, currency: "PLN", imageUrl: "https://example.com/main.jpg",
      galleryJson: JSON.stringify([{ type: "image", url: "https://example.com/main.jpg" }, { type: "video", url: "https://example.com/demo.mp4" }]),
      categoryId: 2, specificationsJson: JSON.stringify([{ label: "RAM", value: "32 GB" }]),
      variantsJson: JSON.stringify([{ title: "32 GB / 1 TB", attributes: { RAM: "32 GB", Storage: "1 TB" }, priceCents: 110000, inventory: 3 }]),
      ratingBps: 450, inventory: 5, available: 1, warranty: "24 months",
    });

    expect(product.gallery.some(media => media.type === "video")).toBe(true);
    expect(product.descriptionHtml).toContain("<h3>Fast laptop</h3>");
    expect(product.descriptionHtml).not.toContain("script");
    expect(product.descriptionHtml).not.toContain("onerror");
    expect(product.specifications).toEqual([{ label: "RAM", value: "32 GB" }]);
    expect(product.variants[0]?.selectedOptions).toEqual([{ name: "RAM", value: "32 GB" }, { name: "Storage", value: "1 TB" }]);
    expect(product.discountCents).toBe(5000);
    expect(product.ratingBps).toBe(450);
  });

  it("selects the requested variant and falls back safely", () => {
    const product = toPersonalProduct({
      id: 13, title: "Configurable laptop", handle: "configurable-laptop", description: null, priceCents: 90000, currency: "PLN", imageUrl: null, categoryId: null, inventory: 5, available: 1, warranty: null,
      variantsJson: JSON.stringify([
        { title: "8 GB / 256 GB", attributes: { RAM: "8 GB", Storage: "256 GB" }, priceCents: 90000, inventory: 2 },
        { title: "16 GB / 512 GB", attributes: { RAM: "16 GB", Storage: "512 GB" }, priceCents: 110000, inventory: 3 },
      ]),
    });
    const selected = selectPersonalVariant(product, 1);
    expect(selected?.id).toBe("personal-13-variant-1");
    expect(selected?.price.amount).toBe("1100.00");
    expect(selected?.selectedOptions).toEqual([{ name: "RAM", value: "16 GB" }, { name: "Storage", value: "512 GB" }]);
    expect(selectPersonalVariant(product, 99)?.id).toBe("personal-13-variant-0");
    expect(toPersonalCartMetadata(product, selected)).toMatchObject({ variantId: "personal-13-variant-1", unitPrice: { amount: "1100.00", currencyCode: "PLN" } });
  });
});
