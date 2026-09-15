import { describe, expect, it } from "vitest";
import { categoryCode, generateBarcodeValue, generateCatalogCode, isBarcodeValue, isValidCatalogCode, normalizeCode, productCode } from "../client/src/lib/barcode";
import { barcodeArtifactPlan, barcodeFileName, barcodeRenderOptions, buildStickerPrintMarkup, stickerPdfSizeMm } from "../client/src/components/BarcodeTools";

describe("catalog SKU and barcode utilities", () => {
  it("generates category-aware TSL identifiers with a year and stable sequence", () => {
    const date = new Date("2026-04-05T00:00:00.000Z");
    expect(generateCatalogCode("Laptop Accessories", date, 42)).toBe("TSL-LAPTOPAC-0042-2026");
    expect(generateBarcodeValue("Laptop Accessories", date, 43)).toBe("TSL-LAPTOPAC-0043-2026");
  });

  it("normalizes editable values and rejects unsafe or invalid codes", () => {
    expect(normalizeCode(" tsl-laptop 0042 ")).toBe("TSL-LAPTOP-0042");
    expect(isValidCatalogCode("TSL-LAPTOP-0042-2026")).toBe(true);
    expect(isBarcodeValue("TSL-LAPTOP-0042-2026")).toBe(true);
    expect(isValidCatalogCode("TSL LAPTOP<script>")).toBe(false);
    expect(isValidCatalogCode("ab")).toBe(false);
  });

  it("exposes printer-safe rendering configuration and download names", () => {
    expect(barcodeRenderOptions.format).toBe("CODE128");
    expect(barcodeRenderOptions.displayValue).toBe(true);
    expect(stickerPdfSizeMm).toEqual({ width: 58, height: 32 });
    expect(barcodeFileName("TSL-LAPTOP-0042-2026", "png")).toBe("TSL-LAPTOP-0042-2026-barcode.png");
    expect(barcodeFileName("TSL-LAPTOP-0042-2026", "svg")).toBe("TSL-LAPTOP-0042-2026-barcode.svg");
    expect(barcodeFileName("TSL-LAPTOP-0042-2026", "pdf")).toBe("TSL-LAPTOP-0042-2026-barcode-sticker.pdf");
    expect(barcodeArtifactPlan("TSL-LAPTOP-0042-2026").format).toBe("CODE128");
    expect(buildStickerPrintMarkup("CODE", "Laptop <script>", "SKU <b>", "<svg></svg>")).toContain("Laptop script");
    expect(buildStickerPrintMarkup("CODE", "Laptop", "SKU <b>", "<svg></svg>")).toContain("SKU: SKU b");
  });

  it("uses the product name for pre-save identifiers when available", () => {
    const date = new Date("2026-04-05T00:00:00.000Z");
    expect(productCode("65W USB-C Charger", "Accessories")).toBe("65WUSBCCHARGER");
    expect(generateCatalogCode("Accessories", date, 7, "65W USB-C Charger")).toBe("TSL-65WUSBCCHARGER-0007-2026");
    expect(generateBarcodeValue("Accessories", date, 8, "65W USB-C Charger")).toBe("TSL-65WUSBCCHARGER-0008-2026");
  });

  it("falls back to the general category code", () => {
    expect(categoryCode(undefined)).toBe("GEN");
    expect(categoryCode("Électronique / Laptops")).toBe("LECTRONI");
  });
});
