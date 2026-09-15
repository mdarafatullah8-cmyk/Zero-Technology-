export type CommerceMode = "shopify" | "personal";

export function canProceedToCheckout(mode: CommerceMode, checkoutUrl?: string | null) {
  return mode === "personal" || Boolean(checkoutUrl);
}

export function checkoutAction(mode: CommerceMode) {
  return mode === "personal" ? "personal-order" as const : "shopify-checkout" as const;
}
