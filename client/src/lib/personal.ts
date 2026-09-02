import sanitizeHtml from "sanitize-html";
import type { Image, Product } from "@shared/commerce/types";

export type CatalogMedia = { type: "image" | "video"; url: string; key?: string; alt?: string };
export type PersonalCatalogMeta = {
  brand: string | null;
  sku: string | null;
  discountCents: number;
  ratingBps: number;
  specifications: Array<{ label: string; value: string }>;
  gallery: CatalogMedia[];
};

type PersonalProductRecord = {
  id: number; title: string; handle: string; description: string | null; brand?: string | null; sku?: string | null;
  priceCents: number; discountCents?: number; currency: string; imageUrl: string | null; galleryJson?: string | null;
  categoryId: number | null; specificationsJson?: string | null; variantsJson?: string | null; ratingBps?: number;
  inventory: number; available: number; warranty: string | null;
};

const parseJson = <T,>(value: string | null, fallback: T): T => { try { return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } };
const sanitizeRichText = (value: string) => sanitizeHtml(value, { allowedTags: ["p", "br", "strong", "b", "em", "i", "h3", "ul", "ol", "li"], allowedAttributes: {}, allowedSchemes: [] });

export function selectPersonalVariant(product: Product, index: number) {
  return product.variants[index] ?? product.variants[0];
}

export function toPersonalCartMetadata(product: Product, variant: Product["variants"][number]) {
  return { handle: product.handle, title: product.title, images: product.images, variantId: variant.id, unitPrice: variant.price };
}

export function toPersonalProduct(record: PersonalProductRecord): Product & PersonalCatalogMeta {
  const discountCents = record.discountCents ?? 0;
  const ratingBps = record.ratingBps ?? 0;
  const gallery = parseJson<CatalogMedia[]>(record.galleryJson ?? null, record.imageUrl ? [{ type: "image", url: record.imageUrl, alt: record.title }] : []);
  const image: Image | null = (gallery.find(item => item.type === "image") ?? null) ? { url: (gallery.find(item => item.type === "image") as CatalogMedia).url, altText: record.title } : null;
  const price = { amount: (record.priceCents / 100).toFixed(2), currencyCode: record.currency };
  const description = [record.description, record.warranty ? `Warranty: ${record.warranty}` : null].filter(Boolean).join(" ");
  const descriptionHtml = sanitizeRichText(record.description ?? "");
  const variants = parseJson<Array<{ title: string; priceCents: number; inventory: number; attributes: Record<string, string> }>>(record.variantsJson ?? null, []);
  const productVariants = variants.length ? variants.map((variant, index) => ({ id: `personal-${record.id}-variant-${index}`, title: variant.title, price: { amount: (variant.priceCents / 100).toFixed(2), currencyCode: record.currency }, compareAtPrice: null, availableForSale: Boolean(record.available) && variant.inventory > 0, selectedOptions: Object.entries(variant.attributes).map(([name, value]) => ({ name, value })) })) : [{ id: `personal-${record.id}`, title: "Default Title", price, compareAtPrice: discountCents > 0 ? { amount: ((record.priceCents + discountCents) / 100).toFixed(2), currencyCode: record.currency } : null, availableForSale: Boolean(record.available) && record.inventory > 0, selectedOptions: [] }];
  return {
    id: `personal-${record.id}`, handle: record.handle, title: record.title, description, descriptionHtml,
    productType: record.categoryId ? `personal-category-${record.categoryId}` : "Personal Catalog", vendor: record.brand,
    tags: [record.categoryId ? `personal-category:${record.categoryId}` : "", record.brand ? `brand:${record.brand}` : ""].filter(Boolean),
    images: image ? [image] : [], priceRange: { min: productVariants[0].price, max: productVariants[productVariants.length - 1].price }, options: [], variants: productVariants,
    brand: record.brand ?? null, sku: record.sku ?? null, discountCents, ratingBps,
    specifications: parseJson(record.specificationsJson ?? null, []), gallery,
  } as Product & PersonalCatalogMeta;
}
