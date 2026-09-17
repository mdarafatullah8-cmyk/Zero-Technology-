import type { Cart, CartItem, Image, Product } from "@shared/commerce/types";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { trpc } from "@/lib/trpc";

type CommerceMode = "shopify" | "personal";
type PersonalCartItemInput = Pick<Product, "handle" | "title" | "images"> & {
  variantId: string;
  variantTitle?: string;
  unitPrice: CartItem["unitPrice"];
};

type StoredPersonalItem = CartItem;

const CART_STORAGE_KEY = "commerce:cart-id";
const PERSONAL_CART_STORAGE_KEY = "commerce:personal-cart";

function readStoredCartId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CART_STORAGE_KEY);
}

function writeStoredCartId(value: string | null) {
  if (typeof window === "undefined") return;
  if (value) window.localStorage.setItem(CART_STORAGE_KEY, value);
  else window.localStorage.removeItem(CART_STORAGE_KEY);
}

function readPersonalItems(): StoredPersonalItem[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(PERSONAL_CART_STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writePersonalItems(items: StoredPersonalItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PERSONAL_CART_STORAGE_KEY, JSON.stringify(items));
}

function personalCart(items: StoredPersonalItem[]): Cart {
  const currencyCode = items[0]?.unitPrice.currencyCode ?? "BTD";
  const amount = items.reduce((sum, item) => sum + Number(item.lineTotal.amount), 0).toFixed(2);
  const total = { amount, currencyCode };
  return {
    id: "personal-cart",
    checkoutUrl: "",
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: total,
    total,
  };
}

type CartContextValue = {
  mode: CommerceMode;
  cart: Cart | null;
  isOpen: boolean;
  loading: boolean;
  itemCount: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (variantId: string, quantity?: number, personalItem?: PersonalCartItemInput) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  clearCart: () => void;
  proceedToCheckout: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartId, setCartId] = useState<string | null>(() => readStoredCartId());
  const [cart, setCart] = useState<Cart | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [personalItems, setPersonalItems] = useState<StoredPersonalItem[]>(() => readPersonalItems());
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const mode: CommerceMode = settings?.commerceMode ?? "shopify";
  const utils = trpc.useUtils();

  useEffect(() => {
    if (mode === "personal") {
      setCart(personalCart(personalItems));
      return;
    }
    if (!cartId) {
      setCart(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    utils.commerce.cart.get
      .fetch({ cartId })
      .then(currentCart => {
        if (cancelled) return;
        if (currentCart) setCart(currentCart);
        else {
          writeStoredCartId(null);
          setCartId(null);
        }
      })
      .catch(() => {
        if (cancelled) return;
        writeStoredCartId(null);
        setCartId(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cartId, mode, personalItems, utils.commerce.cart.get]);

  const itemCount = cart?.itemCount ?? 0;
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    async (variantId: string, quantity: number = 1, personalItem?: PersonalCartItemInput) => {
      setLoading(true);
      try {
        if (mode === "personal") {
          if (!personalItem) throw new Error("Personal products must include product details.");
          const existing = personalItems.find(item => item.variantId === variantId);
          const nextItems = existing
            ? personalItems.map(item => {
                if (item.variantId !== variantId) return item;
                const nextQuantity = item.quantity + quantity;
                return {
                  ...item,
                  quantity: nextQuantity,
                  lineTotal: {
                    ...item.unitPrice,
                    amount: (Number(item.unitPrice.amount) * nextQuantity).toFixed(2),
                  },
                };
              })
            : [
                ...personalItems,
                {
                  lineId: `personal-line-${variantId}`,
                  variantId,
                  productHandle: personalItem.handle,
                  productTitle: personalItem.title,
                  variantTitle: personalItem.variantTitle ?? "Default Title",
                  image: personalItem.images[0] ?? null,
                  unitPrice: personalItem.unitPrice,
                  quantity,
                  lineTotal: {
                    ...personalItem.unitPrice,
                    amount: (Number(personalItem.unitPrice.amount) * quantity).toFixed(2),
                  },
                },
              ];
          setPersonalItems(nextItems);
          writePersonalItems(nextItems);
          setCart(personalCart(nextItems));
          setIsOpen(true);
          return;
        }
        if (!cartId || !cart) {
          const created = await utils.client.commerce.cart.create.mutate({ lines: [{ variantId, quantity }] });
          setCart(created);
          setCartId(created.id);
          writeStoredCartId(created.id);
        } else {
          const updated = await utils.client.commerce.cart.addLines.mutate({ cartId, lines: [{ variantId, quantity }] });
          setCart(updated);
        }
        setIsOpen(true);
      } finally {
        setLoading(false);
      }
    },
    [cart, cartId, mode, personalItems, utils.client]
  );

  const updateQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      if (mode === "personal") {
        const nextItems = personalItems
          .map(item => {
            if (item.lineId !== lineId) return item;
            const nextQuantity = Math.max(0, quantity);
            return {
              ...item,
              quantity: nextQuantity,
              lineTotal: { ...item.unitPrice, amount: (Number(item.unitPrice.amount) * nextQuantity).toFixed(2) },
            };
          })
          .filter(item => item.quantity > 0);
        setPersonalItems(nextItems);
        writePersonalItems(nextItems);
        setCart(personalCart(nextItems));
        return;
      }
      if (!cartId) return;
      setLoading(true);
      try {
        const updated = await utils.client.commerce.cart.updateLines.mutate({ cartId, lines: [{ lineId, quantity }] });
        if (updated) setCart(updated);
      } finally {
        setLoading(false);
      }
    },
    [cartId, mode, personalItems, utils.client]
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      if (mode === "personal") {
        const nextItems = personalItems.filter(item => item.lineId !== lineId);
        setPersonalItems(nextItems);
        writePersonalItems(nextItems);
        setCart(personalCart(nextItems));
        return;
      }
      if (!cartId) return;
      setLoading(true);
      try {
        const updated = await utils.client.commerce.cart.removeLines.mutate({ cartId, lineIds: [lineId] });
        setCart(updated);
      } finally {
        setLoading(false);
      }
    },
    [cartId, mode, personalItems, utils.client]
  );

  const clearCart = useCallback(() => {
    if (mode === "personal") {
      setPersonalItems([]);
      writePersonalItems([]);
      setCart(null);
      return;
    }
    writeStoredCartId(null);
    setCartId(null);
    setCart(null);
  }, [mode]);

  const proceedToCheckout = useCallback(() => {
    if (mode === "personal") {
      window.location.assign("/checkout");
      return;
    }
    if (cart?.checkoutUrl) window.open(cart.checkoutUrl, "_blank", "noopener,noreferrer");
  }, [cart, mode]);

  const value = useMemo<CartContextValue>(
    () => ({
      mode,
      cart,
      isOpen,
      loading,
      itemCount,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      proceedToCheckout,
    }),
    [mode, cart, isOpen, loading, itemCount, openCart, closeCart, addItem, updateQuantity, removeItem, clearCart, proceedToCheckout]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
