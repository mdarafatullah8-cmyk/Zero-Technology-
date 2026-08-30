import type { Image, Product } from "@shared/commerce/types";

type PersonalProductRecord = {
  id: number;
  title: string;
  handle: string;
  description: string | null;
  priceCents: number;
  currency: string;
  imageUrl: string | null;
  categoryId: number | null;
  inventory: number;
  available: number;
  warranty: string | null;
};

export function toPersonalProduct(record: PersonalProductRecord): Product {
  const image: Image | null = record.imageUrl
    ? { url: record.imageUrl, altText: record.title }
    : null;
  const price = {
    amount: (record.priceCents / 100).toFixed(2),
    currencyCode: record.currency,
  };
  const description = [record.description, record.warranty ? `Warranty: ${record.warranty}` : null]
    .filter(Boolean)
    .join(" ");

  return {
    id: `personal-${record.id}`,
    handle: record.handle,
    title: record.title,
    description,
    descriptionHtml: description,
    productType: record.categoryId ? `personal-category-${record.categoryId}` : "Personal Catalog",
    vendor: null,
    tags: record.categoryId ? [`personal-category:${record.categoryId}`] : [],
    images: image ? [image] : [],
    priceRange: { min: price, max: price },
    options: [],
    variants: [
      {
        id: `personal-${record.id}`,
        title: "Default Title",
        price,
        compareAtPrice: null,
        availableForSale: Boolean(record.available) && record.inventory > 0,
        selectedOptions: [],
      },
    ],
  };
}
