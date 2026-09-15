const CODE_SAFE = /^[A-Za-z0-9._-]+$/;

export function normalizeCode(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "-");
}

export function isValidCatalogCode(value: string) {
  const normalized = normalizeCode(value);
  return normalized.length >= 3 && normalized.length <= 120 && CODE_SAFE.test(normalized);
}

export function categoryCode(categoryName?: string | null) {
  const token = (categoryName ?? "GEN").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 8);
  return token || "GEN";
}

export function productCode(productName?: string | null, categoryName?: string | null) {
  const token = (productName ?? "").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 16);
  return token || categoryCode(categoryName);
}

export function generateCatalogCode(categoryName?: string | null, now = new Date(), random = Math.floor(Math.random() * 9000) + 1000, productName?: string | null) {
  const year = now.getFullYear();
  const sequence = String(random).padStart(4, "0").slice(-4);
  return `TSL-${productCode(productName, categoryName)}-${sequence}-${year}`;
}

export function generateBarcodeValue(categoryName?: string | null, now = new Date(), random = Math.floor(Math.random() * 9000) + 1000, productName?: string | null) {
  return generateCatalogCode(categoryName, now, random, productName);
}

export function isBarcodeValue(value: string) {
  return isValidCatalogCode(value);
}
