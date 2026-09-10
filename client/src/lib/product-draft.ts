export type ProductDraft = Record<string, unknown>;

export const productDraftKey = (productId?: number | null) => `personal-product-draft:${productId ?? "new"}`;

export function serializeProductDraft(draft: ProductDraft) {
  return JSON.stringify(draft);
}

export function parseProductDraft(value: string | null): ProductDraft | null {
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as ProductDraft : null;
  } catch {
    return null;
  }
}
