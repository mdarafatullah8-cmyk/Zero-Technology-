import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { ensureUniquePersonalCodes, normalizeProduct } from "./routers/personal";
import type { TrpcContext } from "./_core/context";

function contextFor(role: "admin" | "user"): TrpcContext {
  return {
    user: {
      id: role === "admin" ? 1 : 2,
      openId: `${role}-test-user`,
      email: `${role}@example.com`,
      name: role === "admin" ? "Owner" : "Customer",
      loginMethod: "test",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("personal catalog authorization", () => {
  it("blocks regular users from changing storefront mode", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.personal.settings.setMode({ commerceMode: "personal" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("blocks regular users from changing brand identity", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.personal.settings.updateBrand({ brandName: "Unauthorized Brand" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("blocks regular users from changing homepage hero media", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.personal.settings.setHeroMedia({ url: "/manus-storage/media-library/hero.gif", key: "media-library/hero.gif", type: "image", name: "hero.gif" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("blocks regular users from changing sister-brand logo presentation", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.personal.settings.updateSisterBrandLogo({ fit: "cover", position: "center center" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("rejects unsupported brand logo data before storage upload", async () => {
    const caller = appRouter.createCaller(contextFor("admin"));
    await expect(caller.personal.settings.updateBrand({ brandName: "PC-TECH", logoDataUrl: "data:text/plain;base64,SGVsbG8=" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("rejects unsupported sister-brand crop and alignment options", async () => {
    const caller = appRouter.createCaller(contextFor("admin"));
    await expect(caller.personal.settings.updateSisterBrandLogo({ fit: "stretch" as "contain", position: "center center" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller.personal.settings.updateSisterBrandLogo({ fit: "cover", position: "diagonal" as "center center" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller.personal.settings.updateSisterBrandLogo({ fit: "contain", position: "center center", background: "solid" as "badge" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("rejects duplicate SKU and barcode values but permits the current product", async () => {
    const findSku = async (value: string) => value === "TSL-LAPTOP-0001-2026" ? { id: 9 } : undefined;
    const findBarcode = async (value: string) => value === "TSL-LAPTOP-0002-2026" ? { id: 10 } : undefined;
    await expect(ensureUniquePersonalCodes({ sku: "TSL-LAPTOP-0001-2026" }, findSku, findBarcode, 11)).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(ensureUniquePersonalCodes({ barcode: "TSL-LAPTOP-0002-2026" }, findSku, findBarcode, 11)).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(ensureUniquePersonalCodes({ sku: "TSL-LAPTOP-0001-2026" }, findSku, findBarcode, 9)).resolves.toBeUndefined();
    await expect(ensureUniquePersonalCodes({ barcode: "TSL-LAPTOP-0002-2026" }, findSku, findBarcode, 10)).resolves.toBeUndefined();
  });

  it("rejects a SKU or barcode that collides with the other identifier field", async () => {
    const findSku = async (value: string) => value === "CROSS-FIELD" ? { id: 21 } : undefined;
    const findBarcode = async (value: string) => value === "CROSS-FIELD" ? { id: 22 } : undefined;
    await expect(ensureUniquePersonalCodes({ sku: "CROSS-FIELD" }, findSku, findBarcode, 99)).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(ensureUniquePersonalCodes({ barcode: "CROSS-FIELD" }, findSku, findBarcode, 99)).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("persists all product SEO fields during normalization", () => {
    const normalized = normalizeProduct({
      title: "SEO charger",
      handle: "seo-charger",
      priceCents: 2500,
      currency: "BDT",
      inventory: 3,
      available: true,
      seoTitle: "SEO charger | Zero Technology",
      seoDescription: "A search-friendly charger description.",
      seoKeywords: "laptop charger, USB-C charger, Bangladesh",
    });

    expect(normalized).toMatchObject({
      seoTitle: "SEO charger | Zero Technology",
      seoDescription: "A search-friendly charger description.",
      seoKeywords: "laptop charger, USB-C charger, Bangladesh",
    });
  });

  it("blocks regular users from creating personal products", async () => {
    const caller = appRouter.createCaller(contextFor("user"));
    await expect(caller.personal.products.create({
      title: "Unauthorized item",
      handle: "unauthorized-item",
      priceCents: 100,
      currency: "PLN",
      inventory: 1,
      available: true,
    })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

});
