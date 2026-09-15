/** @vitest-environment jsdom */
import { describe, expect, it } from "vitest";
import { barcodeArtifactPlan, renderBarcodePreview } from "../client/src/components/BarcodeTools";

describe("BarcodeTools SVG preview", () => {
  it("renders Code 128 geometry and the human-readable value", () => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { configurable: true, value: () => ({ font: "", measureText: (text: string) => ({ width: text.length * 7 }) }) });
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    renderBarcodePreview(svg, "TSL-LAPTOP-0042-2026");
    expect(svg.querySelectorAll("rect").length + svg.querySelectorAll("path").length).toBeGreaterThan(0);
    expect(svg.textContent).toContain("TSL-LAPTOP-0042-2026");
    expect(barcodeArtifactPlan("TSL-LAPTOP-0042-2026").svg).toContain("barcode.svg");
  });
});
