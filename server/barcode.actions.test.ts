/** @vitest-environment jsdom */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import BarcodeTools, { barcodeArtifactPlan } from "../client/src/components/BarcodeTools";

const value = "TSL-LAPTOP-0042-2026";
(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("BarcodeTools actions", () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it("uses the shared artifact plan for SVG/PNG downloads and print dimensions", async () => {
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", { configurable: true, value: () => ({ font: "", fillStyle: "", measureText: (text: string) => ({ width: text.length * 7 }), save: () => undefined, restore: () => undefined, scale: () => undefined, translate: () => undefined, clearRect: () => undefined, fillRect: () => undefined, fillText: () => undefined }) });
    Object.defineProperty(HTMLCanvasElement.prototype, "toDataURL", { configurable: true, value: () => "data:image/png;base64,barcode" });
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:barcode") });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
    const downloads: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { downloads.push(this.download); });
    let printed = "";
    vi.spyOn(window, "open").mockReturnValue({ document: { write: (html: string) => { printed = html; }, close: () => undefined } } as unknown as Window);

    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => { root.render(createElement(BarcodeTools, { value, title: "Laptop", sku: "SKU-42" })); });
    await act(async () => { await Promise.resolve(); });

    const buttons = Array.from(host.querySelectorAll("button"));
    const plan = barcodeArtifactPlan(value);
    await act(async () => { (buttons.find(button => button.textContent?.includes("SVG")) as HTMLButtonElement).click(); });
    await act(async () => { (buttons.find(button => button.textContent?.includes("PNG")) as HTMLButtonElement).click(); });
    await act(async () => { (buttons.find(button => button.textContent?.includes("Print sticker")) as HTMLButtonElement).click(); });

    expect(downloads).toEqual([plan.svg, plan.png]);
    expect(printed).toContain(`@page{size:${plan.printSizeMm.width}mm ${plan.printSizeMm.height}mm`);
    expect(host.querySelector("svg")?.textContent).toContain(value);
    root.unmount();
    host.remove();
  });
});
