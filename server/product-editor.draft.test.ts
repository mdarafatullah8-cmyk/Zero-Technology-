/** @vitest-environment jsdom */
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { productDraftKey, serializeProductDraft } from "../client/src/lib/product-draft";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@/lib/trpc", () => {
  const mutation = () => ({ mutate: vi.fn(), mutateAsync: vi.fn(async () => ({ type: "image", url: "https://example.com/media.png" })), isPending: false });
  return { trpc: { personal: { media: { upload: { useMutation: mutation } }, products: { create: { useMutation: mutation }, update: { useMutation: mutation } } } } };
});
vi.mock("@/components/BarcodeTools", () => ({ default: ({ value }: { value: string }) => createElement("div", { "data-testid": "barcode-preview" }, value) }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import AmazonProductEditor from "../client/src/components/AmazonProductEditor";

const categories: Array<{ id: number; name: string; parentId: number | null; depth: number }> = [{ id: 3, name: "Electronics", parentId: null, depth: 0 }];
const product = {
  id: 42, title: "Existing laptop", titleBn: null, titlePl: null, handle: "existing-laptop", description: null, descriptionBn: null, descriptionPl: null, detailsJson: null, brand: "TSL", sku: "TSL-LAPTOP-0042-2026", barcode: "TSL-LAPTOP-0042-2026", priceCents: 10000, priceUsdCents: null, priceBdtCents: null, discountCents: 0, currency: "PLN", saleType: null, saleValue: null, saleStartsAt: null, saleEndsAt: null, imageUrl: null, galleryJson: null, categoryId: null, specificationsJson: null, variantsJson: null, sizesJson: null, colorsJson: null, variantInventoryJson: null, ratingBps: 0, inventory: 3, available: 1, warranty: null,
};

async function mountEditor(currentProduct?: typeof product) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root = createRoot(host);
  await act(async () => { root.render(createElement(AmazonProductEditor, { categories, product: currentProduct ?? null, onSaved: vi.fn(), onCancel: vi.fn() })); await new Promise(resolve => setTimeout(resolve, 20)); });
  return { host, root };
}

function setInput(host: HTMLElement, id: string, value: string) {
  const input = host.querySelector(`#${id}`) as HTMLInputElement;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

afterEach(() => { localStorage.clear(); document.body.innerHTML = ""; vi.clearAllMocks(); });

describe("AmazonProductEditor drafts", () => {
  it("restores, saves, and discards the complete create draft", async () => {
    const draft = { title: "Draft laptop", titleBn: "ড্রাফট", titlePl: "Szkic", handle: "draft-laptop", brand: "TSL", sku: "TSL-DRAFT-0001-2026", barcode: "TSL-DRAFT-0001-2026", description: "<p>Draft description</p>", details: { memory: "16 GB" }, price: "100", priceUsd: "29.99", priceBdt: "3200", discount: "5", currency: "PLN", saleType: "percent", saleValue: "1500", saleStartsAt: "", saleEndsAt: "", inventory: "4", categoryId: "3", warranty: "12 months", available: true, rating: "0", media: [{ type: "image", url: "https://example.com/laptop.png" }], featuredIndex: 0, specifications: [{ label: "RAM", value: "16 GB" }], variants: [{ title: "16 GB / 512 GB", sku: "V-1", priceCents: 10000, inventory: 2, attributes: { RAM: "16 GB" } }], sizes: ["16 GB"], colors: ["Black"], variantInventory: [{ size: "16 GB", color: "Black", inventory: 4 }] };
    localStorage.setItem(productDraftKey(), serializeProductDraft(draft));
    const { host, root } = await mountEditor();
    expect((host.querySelector("#product-title") as HTMLInputElement).value).toBe("Draft laptop");
    expect((host.querySelector("#product-price-usd") as HTMLInputElement).value).toBe("29.99");
    expect((host.querySelector("#product-sku") as HTMLInputElement).value).toBe("TSL-DRAFT-0001-2026");
    expect((host.querySelector("#product-barcode") as HTMLInputElement).value).toBe("TSL-DRAFT-0001-2026");
    expect((host.querySelector("#product-category") as HTMLSelectElement).value).toBe("3");
    expect((host.querySelector("#product-inventory") as HTMLInputElement).value).toBe("4");
    expect((host.querySelector("#product-price") as HTMLInputElement).value).toBe("100");
    expect((host.querySelector("#product-price-bdt") as HTMLInputElement).value).toBe("3200");
    expect((host.querySelector("#product-currency") as HTMLInputElement).value).toBe("PLN");
    expect((host.querySelector("#sale-type") as HTMLSelectElement).value).toBe("percent");
    expect((host.querySelector("#sale-value") as HTMLInputElement).value).toBe("1500");
    expect((host.querySelector("#product-description") as HTMLElement).innerHTML).toContain("Draft description");
    expect((host.querySelector("#detail-memory") as HTMLInputElement).value).toBe("16 GB");
    expect(host.querySelector('img[src="https://example.com/laptop.png"]')).not.toBeNull();
    expect((host.querySelector('[aria-label="Specification name 1"]') as HTMLInputElement).value).toBe("RAM");
    expect((host.querySelector('input[placeholder="16 GB / 512 GB"]') as HTMLInputElement).value).toBe("16 GB / 512 GB");
    expect(host.textContent).toContain("Variant inventory");
    await act(async () => { setInput(host, "product-brand", "Updated brand"); await new Promise(resolve => setTimeout(resolve, 450)); });
    const saved = JSON.parse(localStorage.getItem(productDraftKey()) ?? "{}");
    expect(saved.title).toBe("Draft laptop");
    expect(saved.brand).toBe("Updated brand");
    expect(saved.description).toBe("<p>Draft description</p>");
    expect(saved.sku).toBe("TSL-DRAFT-0001-2026");
    expect(saved.barcode).toBe("TSL-DRAFT-0001-2026");
    expect(saved.details.memory).toBe("16 GB");
    expect(saved.categoryId).toBe("3");
    expect(saved.inventory).toBe("4");
    expect(saved.price).toBe("100");
    expect(saved.priceUsd).toBe("29.99");
    expect(saved.priceBdt).toBe("3200");
    expect(saved.currency).toBe("PLN");
    expect(saved.saleType).toBe("percent");
    expect(saved.saleValue).toBe("1500");
    expect(saved.media[0].type).toBe("image");
    expect(saved.specifications[0].label).toBe("RAM");
    expect(saved.variants[0].title).toBe("16 GB / 512 GB");
    expect(saved.variantInventory[0].inventory).toBe(4);
    await act(async () => { (Array.from(host.querySelectorAll("button")).find(button => button.textContent?.includes("Discard draft")) as HTMLButtonElement).click(); });
    expect(localStorage.getItem(productDraftKey())).toBeNull();
    expect((host.querySelector("#product-title") as HTMLInputElement).value).toBe("");
    root.unmount(); host.remove();
  });

  it("autosaves, remounts, and discards an edit-specific draft", async () => {
    localStorage.setItem(productDraftKey(42), serializeProductDraft({ title: "Edited draft laptop", brand: "Draft brand", details: { processor: "Core Ultra" }, variantInventory: [{ size: "32 GB", color: "Black", inventory: 2 }] }));
    let mounted = await mountEditor(product);
    expect((mounted.host.querySelector("#product-title") as HTMLInputElement).value).toBe("Edited draft laptop");
    expect((mounted.host.querySelector("#product-brand") as HTMLInputElement).value).toBe("Draft brand");
    await act(async () => { setInput(mounted.host, "product-brand", "Autosaved brand"); await new Promise(resolve => setTimeout(resolve, 450)); });
    expect(JSON.parse(localStorage.getItem(productDraftKey(42)) ?? "{}").brand).toBe("Autosaved brand");
    mounted.root.unmount(); mounted.host.remove();

    mounted = await mountEditor(product);
    expect((mounted.host.querySelector("#product-brand") as HTMLInputElement).value).toBe("Autosaved brand");
    await act(async () => { (Array.from(mounted.host.querySelectorAll("button")).find(button => button.textContent?.includes("Discard draft")) as HTMLButtonElement).click(); });
    expect(localStorage.getItem(productDraftKey(42))).toBeNull();
    mounted.root.unmount(); mounted.host.remove();

    mounted = await mountEditor(product);
    expect((mounted.host.querySelector("#product-title") as HTMLInputElement).value).toBe("Existing laptop");
    expect((mounted.host.querySelector("#product-brand") as HTMLInputElement).value).toBe("TSL");
    mounted.root.unmount(); mounted.host.remove();
  });
});
