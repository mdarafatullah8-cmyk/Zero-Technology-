import type { Product } from "@shared/commerce/types";

function productBrand(product: Product) {
  return "brand" in product && typeof product.brand === "string" ? product.brand : undefined;
}

export function rankRelatedProducts(catalogProducts: Product[], product: Product) {
  const currentTags = new Set(product.tags ?? []);
  return catalogProducts.filter(candidate => candidate.handle !== product.handle).map(candidate => {
    const sharedTags = (candidate.tags ?? []).filter(tag => currentTags.has(tag)).length;
    const sameType = candidate.productType && candidate.productType === product.productType ? 4 : 0;
    const candidateBrand = productBrand(candidate);
    const currentBrand = productBrand(product);
    const sameBrand = candidateBrand && currentBrand && candidateBrand.toLowerCase() === currentBrand.toLowerCase() ? 3 : 0;
    return { candidate, score: sameType + sameBrand + sharedTags };
  }).sort((a, b) => b.score - a.score).slice(0, 5).map(item => item.candidate);
}
