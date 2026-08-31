import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, ShoppingCart, ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { toPersonalProduct } from "@/lib/personal";
import { useCart } from "@/contexts/CartContext";
import type { Product } from "@shared/commerce/types";

function formatMoney(money: Product["priceRange"]["min"]) {
  const amount = Number(money.amount).toLocaleString(undefined, { maximumFractionDigits: 2 });
  return money.currencyCode === "BDT" ? `৳${amount}` : `${money.currencyCode} ${amount}`;
}

function productEmoji(product: Product) {
  const text = `${product.productType} ${product.title}`.toLowerCase();
  return text.includes("battery") ? "🔋" : text.includes("display") || text.includes("screen") ? "🖥️" : "🔌";
}

export default function ProductDetail() {
  const [, navigate] = useLocation();
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const handle = params.get("handle") ?? "";
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const mode = settings?.commerceMode ?? "shopify";
  const { data: shopifyProduct, isLoading: shopifyLoading } = trpc.commerce.products.byHandle.useQuery({ handle }, { enabled: Boolean(handle) && mode === "shopify" });
  const { data: personalRecord, isLoading: personalLoading } = trpc.personal.products.byHandle.useQuery({ handle }, { enabled: Boolean(handle) && mode === "personal" });
  const product = mode === "personal" ? personalRecord ? toPersonalProduct(personalRecord) : undefined : shopifyProduct;
  const isLoading = mode === "personal" ? personalLoading : shopifyLoading;
  const { addItem, proceedToCheckout, loading } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAddedToCart(false);
  }, [handle, mode]);

  if (isLoading) return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1 container py-20 text-center text-foreground/70">Loading product...</main><Footer /></div>;
  if (!product) return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1 container py-20 text-center"><h1 className="text-3xl font-bold mb-4">Product Not Found</h1><Button onClick={() => navigate("/shop")}>Back to Shop</Button></main><Footer /></div>;

  const variant = product.variants[0];
  const image = product.images[0];
  const addCurrentItem = async () => {
    if (!variant) return false;
    await addItem(variant.id, quantity, mode === "personal" ? { handle: product.handle, title: product.title, images: product.images, variantId: variant.id, unitPrice: variant.price } : undefined);
    setAddedToCart(true);
    toast.success(`${quantity} × ${product.title} added to cart!`);
    setTimeout(() => setAddedToCart(false), 2000);
    return true;
  };
  const handleAddToCart = async () => {
    try { await addCurrentItem(); } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to add this item to the cart."); }
  };
  const handleBuyNow = async () => {
    try {
      const added = await addCurrentItem();
      if (added) proceedToCheckout();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to start checkout.");
    }
  };

  return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1 container py-8">
    <button onClick={() => navigate("/shop")} className="flex items-center gap-2 text-primary hover:text-primary/80 mb-8 transition-colors"><ArrowLeft size={20} /><span>Back to Shop</span></button>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12"><div className="flex items-center justify-center"><Card className="w-full aspect-square flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-border overflow-hidden">{image ? <img src={image.url} alt={image.altText ?? product.title} className="w-full h-full object-cover" /> : <div className="text-9xl">{productEmoji(product)}</div>}</Card></div>
      <div className="flex flex-col justify-center"><div className="mb-6"><div className="inline-block bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-medium mb-4">{product.productType || "Laptop Accessories"}</div><h1 className="text-4xl font-bold mb-2">{product.title}</h1><p className="text-foreground/70 text-lg mb-4">{product.description}</p></div>
        <div className="border-t border-b border-border py-6 mb-6"><div className="flex items-baseline gap-2 mb-4"><span className="text-4xl font-bold text-primary">{formatMoney(variant?.price ?? product.priceRange.min)}</span></div><div className="flex items-center gap-2 text-sm text-foreground/70"><Check size={18} className="text-green-600" /><span>{variant?.availableForSale ? "In Stock" : "Out of Stock"}</span></div></div>
        <div className="mb-6"><label className="block text-sm font-medium mb-3">Quantity</label><div className="flex items-center gap-3"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-lg border border-border hover:bg-muted">−</button><input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Math.max(1, parseInt(event.target.value) || 1))} className="w-16 h-10 border border-border rounded-lg text-center font-medium" /><button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-lg border border-border hover:bg-muted">+</button></div></div>
        <div className="flex flex-col sm:flex-row gap-3 mb-6"><Button onClick={handleBuyNow} disabled={!variant?.availableForSale || loading} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg"><ShoppingCart size={20} className="mr-2" />Buy Now</Button><Button onClick={handleAddToCart} disabled={!variant?.availableForSale || loading} variant="outline" className="flex-1 h-12 text-lg"><ShoppingCart size={20} className="mr-2" />{addedToCart ? "Added!" : "Add to Cart"}</Button><button aria-label="Add to wishlist" onClick={() => setIsWishlisted(!isWishlisted)} className={`w-12 h-12 rounded-lg border border-border flex items-center justify-center transition-colors ${isWishlisted ? "bg-red-100 text-red-600" : "hover:bg-gray-100"}`}><Heart size={20} fill={isWishlisted ? "currentColor" : "none"} /></button></div>
        <Card className="p-6 bg-blue-50 border-blue-200"><h3 className="font-bold mb-4">Product Details</h3><ul className="space-y-2 text-sm"><li className="flex justify-between"><span className="text-gray-600">Category:</span><span className="font-medium">{product.productType || (mode === "personal" ? "Personal Catalog" : "Laptop Accessories")}</span></li><li className="flex justify-between"><span className="text-gray-600">Availability:</span><span className="font-medium">{variant?.availableForSale ? "In Stock" : "Out of Stock"}</span></li></ul></Card>
      </div></div>
  </main><Footer /></div>;
}
