/** @vitest-environment jsdom */
import { describe, expect, it } from "vitest";
import { buildBulkStickerMarkup, buildBulkStickerPdf, type BulkBarcodeItem } from "../client/src/components/BulkBarcodeTools";

const items: BulkBarcodeItem[] = [
  { id: 1, title: "Laptop <One>", sku: "TSL-LAPTOP-0001-2026", barcode: "TSL-LAPTOP-0001-2026" },
  { id: 2, title: "Dock", sku: "TSL-DOCK-0002-2026", barcode: "TSL-DOCK-0002-2026" },
];

const validPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
function installCanvasShim() {
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { configurable: true, value: () => ({ font: "", fillStyle: "", measureText: (text: string) => ({ width: text.length * 7 }), save: () => undefined, restore: () => undefined, scale: () => undefined, translate: () => undefined, clearRect: () => undefined, fillRect: () => undefined, fillText: () => undefined }) });
  Object.defineProperty(HTMLCanvasElement.prototype, "toDataURL", { configurable: true, value: () => validPng });
}

describe("bulk barcode output", () => {
  it("builds one safe printable sticker per selected product", () => {
    installCanvasShim();
    const markup = buildBulkStickerMarkup(items);
    expect(markup.match(/class="sticker"/g)).toHaveLength(2);
    expect(markup).toContain("Laptop One");
    expect(markup).toContain("SKU: TSL-DOCK-0002-2026");
    expect(markup).toContain("<svg");
  });

  it("creates a printer-sized PDF document with one page per product", () => {
    installCanvasShim();
    const pdf = buildBulkStickerPdf(items);
    expect(typeof pdf.save).toBe("function");
    expect(pdf.getNumberOfPages()).toBe(2);
  });
});
