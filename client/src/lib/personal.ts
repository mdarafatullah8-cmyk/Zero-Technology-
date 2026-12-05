import sanitizeHtml from "sanitize-html";
import type { Image, Product } from "@shared/commerce/types";

export type CatalogMedia = { type: "image" | "video"; url: string; key?: string; alt?: string };
export type PersonalCatalogMeta = {
  brand: string | null;
  sku: string | null;
  discountCents: number;
  saleType?: string | null;
  saleValue?: number | null;
  saleStartsAt?: Date | string | null;
  saleEndsAt?: Date | string | null;
  ratingBps: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string | null;
  specifications: Array<{ label: string; value: string }>;
  gallery: CatalogMedia[];
};

type PersonalProductRecord = {
  id: number; title: string; titleBn?: string | null; titlePl?: string | null; handle: string; description: string | null; descriptionBn?: string | null; descriptionPl?: string | null; detailsJson?: string | null; brand?: string | null; sku?: string | null;
  priceCents: number; priceUsdCents?: number | null; priceBdtCents?: number | null; discountCents?: number; currency: string; saleType?: string | null; saleValue?: number | null; saleStartsAt?: Date | string | null; saleEndsAt?: Date | string | null; imageUrl: string | null; galleryJson?: string | null;
  categoryId: number | null; specificationsJson?: string | null; variantsJson?: string | null; sizesJson?: string | null; colorsJson?: string | null; variantInventoryJson?: string | null; ratingBps?: number;
  inventory: number; available: number; warranty: string | null; seoTitle?: string | null; seoDescription?: string | null; seoKeywords?: string | null;
};

const parseJson = <T,>(value: string | null, fallback: T): T => { try { return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } };
const sanitizeRichText = (value: string) => sanitizeHtml(value, { allowedTags: ["p", "br", "strong", "b", "em", "i", "h3", "ul", "ol", "li"], allowedAttributes: {}, allowedSchemes: [] });

export function selectPersonalVariant(product: Product, index: number) { return product.variants[index] ?? product.variants[0]; }
export function toPersonalCartMetadata(product: Product, variant: Product["variants"][number]) { return { handle: product.handle, title: product.title, images: product.images, variantId: variant.id, unitPrice: variant.price }; }

export function toPersonalProduct(record: PersonalProductRecord): Product & PersonalCatalogMeta {
  const now = Date.now();
  const saleStart = record.saleStartsAt ? new Date(record.saleStartsAt).getTime() : null;
  const saleEnd = record.saleEndsAt ? new Date(record.saleEndsAt).getTime() : null;
  const saleIsActive = Boolean(record.saleType && record.saleValue && (!saleStart || now >= saleStart) && (!saleEnd || now <= saleEnd));
  const scheduledDiscountCents = saleIsActive ? (record.saleType === "percent" ? Math.round(record.priceCents * (record.saleValue ?? 0) / 10000) : Math.round((record.saleValue ?? 0) / 100)) : 0;
  const discountCents = scheduledDiscountCents || (record.discountCents ?? 0);
  const ratingBps = record.ratingBps ?? 0;
  const gallery = parseJson<CatalogMedia[]>(record.galleryJson ?? null, record.imageUrl ? [{ type: "image", url: record.imageUrl, alt: record.title }] : []);
  const primaryImage = record.imageUrl ? { type: "image" as const, url: record.imageUrl, alt: record.title } : gallery.find(item => item.type === "image");
  const image: Image | null = primaryImage ? { url: primaryImage.url, altText: record.title } : null;
  const originalPrice = { amount: (record.priceCents / 100).toFixed(2), currencyCode: record.currency };
  const salePrice = { amount: (Math.max(0, record.priceCents - discountCents) / 100).toFixed(2), currencyCode: record.currency };
  const price = discountCents > 0 ? salePrice : originalPrice;
  const description = [record.description, record.warranty ? `Warranty: ${record.warranty}` : null].filter(Boolean).join(" ");
  const descriptionHtml = sanitizeRichText(record.description ?? "");
  const variants = parseJson<Array<{ title: string; priceCents: number; inventory: number; attributes: Record<string, string> }>>(record.variantsJson ?? null, []);
  const productVariants = variants.length ? variants.map((variant, index) => ({ id: `personal-${record.id}-variant-${index}`, title: variant.title, price: { amount: ((saleIsActive && discountCents > 0 ? Math.max(0, variant.priceCents - discountCents) : variant.priceCents) / 100).toFixed(2), currencyCode: record.currency }, compareAtPrice: saleIsActive && discountCents > 0 ? { amount: (variant.priceCents / 100).toFixed(2), currencyCode: record.currency } : null, availableForSale: Boolean(record.available) && variant.inventory > 0, selectedOptions: Object.entries(variant.attributes).map(([name, value]) => ({ name, value })) })) : [{ id: `personal-${record.id}`, title: "Default Title", price, compareAtPrice: discountCents > 0 ? originalPrice : null, availableForSale: Boolean(record.available) && record.inventory > 0, selectedOptions: [] }];
  return {
    id: `personal-${record.id}`, handle: record.handle, title: record.title, description, descriptionHtml,
    productType: record.categoryId ? `personal-category-${record.categoryId}` : "Personal Catalog", vendor: record.brand,
    tags: [record.categoryId ? `personal-category:${record.categoryId}` : "", record.brand ? `brand:${record.brand}` : ""].filter(Boolean),
    images: image ? [image] : [], priceRange: { min: productVariants[0].price, max: productVariants[productVariants.length - 1].price }, options: [], variants: productVariants,
    brand: record.brand ?? null, sku: record.sku ?? null, discountCents, ratingBps,
    seoTitle: record.seoTitle ?? null, seoDescription: record.seoDescription ?? null, seoKeywords: record.seoKeywords ?? null,
    specifications: parseJson(record.specificationsJson ?? null, []), gallery,
  } as Product & PersonalCatalogMeta;
}
