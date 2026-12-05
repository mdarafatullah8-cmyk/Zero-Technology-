import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, ShoppingCart, ArrowLeft, Check, Video, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { selectPersonalVariant, toPersonalCartMetadata, toPersonalProduct } from "@/lib/personal";
import { rankRelatedProducts } from "@/lib/recommendations";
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

type RecentView = { handle: string; title: string; imageUrl: string | null };

function ProductRail({ title, subtitle, products, onOpen }: { title: string; subtitle: string; products: Product[]; onOpen: (product: Product) => void }) {
  if (products.length === 0) return null;
  const headingId = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-heading`;
  return <section className="mt-16 border-t border-border pt-12" aria-labelledby={headingId}>
    <div className="mb-6 flex items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-primary">For your next visit</p><h2 id={headingId} className="text-2xl font-black text-foreground md:text-3xl">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{subtitle}</p></div><ArrowRight className="hidden h-5 w-5 text-primary sm:block" /></div>
    <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-webkit-overflow-scrolling:touch] md:grid md:grid-cols-4 md:overflow-visible lg:grid-cols-5">{products.map(item => { const image = item.images[0]; const brand = "brand" in item && typeof item.brand === "string" ? item.brand : undefined; return <Card key={item.id} className="group flex min-w-[78%] snap-start flex-col overflow-hidden rounded-2xl border-border/80 bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:min-w-[48%] md:min-w-0"><button type="button" onClick={() => onOpen(item)} className="flex h-full flex-col text-left"><div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted/50 p-3">{image ? <img src={image.url} alt={image.altText ?? item.title} className="h-full w-full object-contain transition group-hover:scale-105" /> : <span className="text-4xl">{productEmoji(item)}</span>}</div><div className="flex flex-1 flex-col p-3"><p className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-foreground">{item.title}</p>{brand && <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{brand}</p>}<p className="mt-auto pt-3 text-base font-black text-primary">{formatMoney(item.priceRange.min)}</p></div></button></Card>; })}</div>
  </section>;
}

export default function ProductDetail() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const handle = useMemo(() => new URLSearchParams(search).get("handle") ?? "", [search]);
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const mode = settings?.commerceMode ?? "shopify";
  const { data: shopifyProduct, isLoading: shopifyLoading } = trpc.commerce.products.byHandle.useQuery({ handle }, { enabled: Boolean(handle) && mode === "shopify" });
  const { data: shopifyProducts = [] } = trpc.commerce.products.list.useQuery({ first: 50 }, { enabled: mode === "shopify" });
  const { data: personalRecord, isLoading: personalLoading } = trpc.personal.products.byHandle.useQuery({ handle }, { enabled: Boolean(handle) && mode === "personal" });
  const { data: personalProducts = [] } = trpc.personal.products.list.useQuery(undefined, { enabled: mode === "personal" });
  const product = mode === "personal" ? personalRecord ? toPersonalProduct(personalRecord) : undefined : shopifyProduct;
  const isLoading = mode === "personal" ? personalLoading : shopifyLoading;
  const catalogProducts = useMemo(() => mode === "personal" ? personalProducts.map(toPersonalProduct) : shopifyProducts, [mode, personalProducts, shopifyProducts]);
  const { addItem, proceedToCheckout, loading } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [recentViews, setRecentViews] = useState<RecentView[]>([]);

  useEffect(() => {
    setQuantity(1);
    setAddedToCart(false);
    setSelectedMediaIndex(0);
    setSelectedVariantIndex(0);
  }, [handle, mode]);

  useEffect(() => {
    if (!product?.handle || typeof window === "undefined") return;
    const entry: RecentView = { handle: product.handle, title: product.title, imageUrl: product.images[0]?.url ?? null };
    try {
      const saved = JSON.parse(window.localStorage.getItem("arman-recently-viewed") ?? "[]") as RecentView[];
      const next = [entry, ...saved.filter(item => item.handle !== entry.handle)].slice(0, 8);
      window.localStorage.setItem("arman-recently-viewed", JSON.stringify(next));
      setRecentViews(next);
    } catch {
      setRecentViews([entry]);
    }
  }, [product?.handle, product?.title, product?.images]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return rankRelatedProducts(catalogProducts, product);
  }, [catalogProducts, product]);

  useEffect(() => {
    if (!product) return;
    const meta = product as Product & { seoTitle?: string | null; seoDescription?: string | null; seoKeywords?: string | null };
    document.title = meta.seoTitle || `${product.title} | ${settings?.brandName ?? "Zero Technology"}`;
    const description = meta.seoDescription || product.description;
    let descriptionTag = document.querySelector('meta[name="description"]');
    if (!descriptionTag) { descriptionTag = document.createElement("meta"); descriptionTag.setAttribute("name", "description"); document.head.appendChild(descriptionTag); }
    descriptionTag.setAttribute("content", description.slice(0, 320));
    let keywordsTag = document.querySelector('meta[name="keywords"]');
    if (!keywordsTag) { keywordsTag = document.createElement("meta"); keywordsTag.setAttribute("name", "keywords"); document.head.appendChild(keywordsTag); }
    keywordsTag.setAttribute("content", meta.seoKeywords || product.tags.join(", "));
    const structuredData = { "@context": "https://schema.org", "@type": "Product", name: product.title, description, image: product.images.map(item => item.url), sku: "sku" in product ? product.sku : undefined, offers: { "@type": "Offer", price: product.priceRange.min.amount, priceCurrency: product.priceRange.min.currencyCode, availability: product.variants.some(item => item.availableForSale) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: window.location.href } };
    let jsonLd = document.querySelector('script[data-seo="product-jsonld"]');
    if (!jsonLd) { jsonLd = document.createElement("script"); jsonLd.setAttribute("type", "application/ld+json"); jsonLd.setAttribute("data-seo", "product-jsonld"); document.head.appendChild(jsonLd); }
    jsonLd.textContent = JSON.stringify(structuredData);
    return () => { jsonLd?.remove(); };
  }, [product, settings?.brandName]);

  const recentlyViewedProducts = useMemo(() => {
    const byHandle = new Map(catalogProducts.map(item => [item.handle, item]));
    return recentViews.filter(item => item.handle !== product?.handle).map(item => byHandle.get(item.handle)).filter((item): item is Product => Boolean(item)).slice(0, 5);
  }, [catalogProducts, product?.handle, recentViews]);

  if (isLoading) return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1 container py-20 text-center text-foreground/70">Loading product...</main><Footer /></div>;
  if (!product) return <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1 container py-20 text-center"><h1 className="text-3xl font-bold mb-4">Product Not Found</h1><Button onClick={() => navigate("/shop")}>Back to Shop</Button></main><Footer /></div>;

  const variant = selectPersonalVariant(product, selectedVariantIndex);
  const image = product.images[0];
  const gallery = "gallery" in product && Array.isArray(product.gallery) ? product.gallery : (image ? [{ type: "image" as const, url: image.url, alt: product.title }] : []);
  const selectedMedia = gallery[selectedMediaIndex] ?? gallery[0];
  const personalSpecifications = "specifications" in product && Array.isArray(product.specifications) ? product.specifications as Array<{ label: string; value: string }> : [];
  const addCurrentItem = async () => {
    if (!variant) return false;
    await addItem(variant.id, quantity, mode === "personal" ? toPersonalCartMetadata(product, variant) : undefined);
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
    <div className="grid grid-cols-1 gap-12 md:grid-cols-2"><div className="space-y-4"><Card className="relative flex aspect-square w-full items-center justify-center overflow-hidden border-2 border-border bg-gradient-to-br from-blue-50 to-purple-50">{selectedMedia?.type === "video" ? <video src={selectedMedia.url} controls className="h-full w-full object-contain" /> : selectedMedia ? <img src={selectedMedia.url} alt={selectedMedia.alt ?? product.title} className="h-full w-full object-cover" /> : <div className="text-9xl">{productEmoji(product)}</div>}{selectedMedia?.type === "video" && <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-slate-950/90 px-3 py-2 text-xs font-black uppercase tracking-wider text-white shadow-lg"><Video className="h-4 w-4" />Video</span>}</Card>{gallery.length > 1 && <div className="grid grid-cols-5 gap-2">{gallery.map((item, index) => <button type="button" key={`${item.url}-${index}`} onClick={() => setSelectedMediaIndex(index)} className={`relative aspect-square overflow-hidden rounded-md border-2 ${selectedMediaIndex === index ? "border-primary" : "border-border"}`}>{item.type === "video" ? <div className="flex h-full w-full items-center justify-center bg-slate-900 text-white"><Video className="h-7 w-7" /></div> : <img src={item.url} alt={item.alt ?? product.title} className="h-full w-full object-cover" />}{item.type === "video" && <span className="absolute bottom-1 left-1 rounded bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-black uppercase text-white">Video</span>}</button>)}</div>}</div>
      <div className="flex flex-col justify-center"><div className="mb-6"><div className="inline-block bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-medium mb-4">{product.productType || "Laptop Accessories"}</div><h1 className="text-4xl font-bold mb-2">{product.title}</h1>{mode === "personal" && product.descriptionHtml ? <div className="prose prose-sm max-w-none text-foreground/70 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} /> : <p className="text-foreground/70 text-lg mb-4">{product.description}</p>}</div>
        {mode === "personal" && product.variants.length > 1 && <div className="mb-6"><p className="mb-3 text-sm font-semibold">Choose an option</p><div className="flex flex-wrap gap-2">{product.variants.map((item, index) => <button type="button" key={item.id} onClick={() => setSelectedVariantIndex(index)} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${selectedVariantIndex === index ? "border-primary bg-primary text-white" : "border-border hover:border-primary"}`}>{item.title}{item.selectedOptions.length > 0 && <span className="ml-2 text-xs opacity-80">{item.selectedOptions.map(option => `${option.name}: ${option.value}`).join(" · ")}</span>}</button>)}</div></div>}
        <div className="border-t border-b border-border py-6 mb-6"><div className="flex items-baseline gap-2 mb-4"><span className="text-4xl font-bold text-primary">{formatMoney(variant?.price ?? product.priceRange.min)}</span>{variant?.compareAtPrice && <span className="text-lg text-muted-foreground line-through">{formatMoney(variant.compareAtPrice)}</span>}</div><div className="flex items-center gap-2 text-sm text-foreground/70"><Check size={18} className="text-green-600" /><span>{variant?.availableForSale ? "In Stock" : "Out of Stock"}</span></div></div>
        <div className="mb-6"><label className="block text-sm font-medium mb-3">Quantity</label><div className="flex items-center gap-3"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-lg border border-border hover:bg-muted">−</button><input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Math.max(1, parseInt(event.target.value) || 1))} className="w-16 h-10 border border-border rounded-lg text-center font-medium" /><button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-lg border border-border hover:bg-muted">+</button></div></div>
        <div className="flex flex-col sm:flex-row gap-3 mb-6"><Button onClick={handleBuyNow} disabled={!variant?.availableForSale || loading} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-lg"><ShoppingCart size={20} className="mr-2" />Buy Now</Button><Button onClick={handleAddToCart} disabled={!variant?.availableForSale || loading} variant="outline" className="flex-1 h-12 text-lg"><ShoppingCart size={20} className="mr-2" />{addedToCart ? "Added!" : "Add to Cart"}</Button><button aria-label="Add to wishlist" onClick={() => setIsWishlisted(!isWishlisted)} className={`w-12 h-12 rounded-lg border border-border flex items-center justify-center transition-colors ${isWishlisted ? "bg-red-100 text-red-600" : "hover:bg-gray-100"}`}><Heart size={20} fill={isWishlisted ? "currentColor" : "none"} /></button></div>
        <Card className="border-blue-200 bg-blue-50 p-6"><h3 className="mb-4 font-bold">Product Details</h3><ul className="space-y-2 text-sm"><li className="flex justify-between"><span className="text-gray-600">Category:</span><span className="font-medium">{product.productType || (mode === "personal" ? "Personal Catalog" : "Laptop Accessories")}</span></li><li className="flex justify-between"><span className="text-gray-600">Availability:</span><span className="font-medium">{variant?.availableForSale ? "In Stock" : "Out of Stock"}</span></li>{mode === "personal" && personalSpecifications.map(specification => <li key={specification.label} className="flex justify-between gap-4"><span className="text-gray-600">{specification.label}:</span><span className="font-medium text-right">{specification.value}</span></li>)}</ul></Card>
      </div></div>
    <ProductRail title="Recently Viewed" subtitle="Pick up where you left off with products you viewed recently." products={recentlyViewedProducts} onOpen={item => navigate(`/product?handle=${encodeURIComponent(item.handle)}`)} />
    <ProductRail title="Suggested For You" subtitle="Related products selected from the same catalog category and product details." products={relatedProducts} onOpen={item => navigate(`/product?handle=${encodeURIComponent(item.handle)}`)} />
  </main><Footer /></div>;
}
