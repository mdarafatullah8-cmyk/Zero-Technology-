import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, ShoppingCart, Filter, SlidersHorizontal, Star, Video, ChevronRight, X, Search as SearchIcon } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { trpc } from "@/lib/trpc";
import { toPersonalProduct, type PersonalCatalogMeta } from "@/lib/personal";
import type { Product } from "@shared/commerce/types";

const shopifyCategories = [
  { id: "all", label: "All Products", slug: "all" },
  { id: "chargers-hp", label: "HP Chargers", slug: "hp-chargers" },
  { id: "chargers-dell", label: "Dell Chargers", slug: "dell-chargers" },
  { id: "chargers-asus", label: "Asus Chargers", slug: "asus-chargers" },
  { id: "chargers-acer", label: "Acer Chargers", slug: "acer-chargers" },
  { id: "chargers-toshiba", label: "Toshiba Chargers", slug: "toshiba-chargers" },
  { id: "chargers-lenovo", label: "Lenovo Chargers", slug: "lenovo-chargers" },
  { id: "chargers-samsung", label: "Samsung Chargers", slug: "samsung-chargers" },
  { id: "chargers-typec", label: "Type-C Chargers", slug: "type-c-chargers" },
  { id: "displays", label: "Displays", slug: "displays" },
  { id: "batteries-hp", label: "HP Batteries", slug: "hp-batteries" },
  { id: "batteries-dell", label: "Dell Batteries", slug: "dell-batteries" },
];

export type CatalogCategory = { id: string; label: string; slug: string };
type CatalogProduct = Product & Partial<PersonalCatalogMeta>;
type SortOption = "newest" | "price-low" | "price-high" | "popular";
const PAGE_SIZE = 12;

const slugify = (value: string) => value.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const normalize = (value: string) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();
const formatMoney = (money: Product["priceRange"]["min"]) => {
  const amount = Number(money.amount).toLocaleString(undefined, { maximumFractionDigits: 2 });
  return money.currencyCode === "BDT" ? `৳${amount}` : `${money.currencyCode} ${amount}`;
};
const productEmoji = (product: Product) => {
  const type = `${product.productType} ${product.title}`.toLowerCase();
  if (type.includes("battery")) return "🔋";
  if (type.includes("display") || type.includes("screen")) return "🖥️";
  return "🔌";
};

export function resolveCategory(categories: CatalogCategory[], value: string) {
  return categories.find(category => category.id === value || category.slug === value) ?? {
    id: value,
    label: value === "all" ? "All Products" : value.replace(/-/g, " ").replace(/\b\w/g, letter => letter.toUpperCase()),
    slug: value,
  };
}

export function matchesCategory(product: CatalogProduct, selected: CatalogCategory, mode: "shopify" | "personal") {
  if (!selected || selected.id === "all") return true;
  if (mode === "personal") {
    const categoryToken = `personal-category:${selected.id}`;
    return product.tags.includes(categoryToken) || product.productType === `personal-category-${selected.id}`;
  }
  const haystack = normalize([product.productType ?? "", product.title, ...product.tags].join(" "));
  const categoryPhrase = normalize(selected.label);
  const terms = categoryPhrase.split(" ").filter(term => term && term !== "and");
  return haystack.includes(categoryPhrase) || terms.every(term => haystack.includes(term));
}

function ProductCard({ product, onAdd, wished, onWish }: { product: CatalogProduct; onAdd: (product: Product) => void; wished: boolean; onWish: () => void }) {
  const [, navigate] = useLocation();
  const variant = product.variants[0];
  const image = product.images[0];
  const hasVideo = product.gallery?.some(media => media.type === "video");
  const rating = (product.ratingBps ?? 0) / 100;
  const compareAt = variant?.compareAtPrice;
  const openProduct = () => navigate(`/product?handle=${encodeURIComponent(product.handle)}`);

  return <Card className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border-border/80 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
    <button type="button" onClick={openProduct} className="relative block aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" aria-label={`View ${product.title}`}>
      {image ? <img src={image.url} alt={image.altText ?? product.title} className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-5xl transition-transform duration-300 group-hover:scale-110">{productEmoji(product)}</span>}
      {hasVideo && <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-950/90 px-2.5 py-1.5 text-xs font-black uppercase tracking-wide text-white shadow-lg"><Video className="h-4 w-4" />Video</span>}
      {!variant?.availableForSale && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-red-700 shadow">Out of stock</span>}
    </button>
    <div className="flex flex-1 flex-col p-3">
      <button type="button" onClick={openProduct} className="mb-1 line-clamp-2 min-h-10 text-left text-sm font-bold leading-5 text-foreground transition-colors hover:text-primary">{product.title}</button>
      {product.brand && <p className="mb-1 truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{product.brand}</p>}
      <div className="mb-3 flex items-end justify-between gap-2"><div><p className="text-lg font-black text-primary">{formatMoney(product.priceRange.min)}</p>{compareAt && <p className="text-[10px] text-muted-foreground line-through">{formatMoney(compareAt)}</p>}</div>{rating > 0 && <span className="flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-1 text-[10px] font-bold text-amber-700"><Star className="h-3 w-3 fill-current" />{rating.toFixed(1)}</span>}</div>
      <div className="mt-auto flex min-w-0 gap-1.5"><Button onClick={() => onAdd(product)} disabled={!variant?.availableForSale} className="min-w-0 flex-1 px-2 text-xs bg-accent text-accent-foreground hover:bg-accent/90"><ShoppingCart size={14} className="mr-1 shrink-0" /><span className="truncate">Add</span></Button><Button type="button" variant="outline" onClick={openProduct} className="px-2 text-xs" aria-label={`View details for ${product.title}`}>View</Button><button aria-label={`Add ${product.title} to wishlist`} onClick={onWish} className={`rounded-lg border px-2 transition-colors ${wished ? "border-red-200 bg-red-50 text-red-600" : "border-border bg-background text-foreground hover:bg-muted"}`}><Heart size={16} fill={wished ? "currentColor" : "none"} /></button></div>
    </div>
  </Card>;
}

function LabelText({ children }: { children: React.ReactNode }) { return <p className="text-sm font-bold text-foreground">{children}</p>; }

export default function Shop() {
  const [location, navigate] = useLocation();
  const { data: settings, isLoading: settingsLoading } = trpc.personal.settings.get.useQuery();
  const mode = settings?.commerceMode ?? "personal";
  const shopifyQuery = trpc.commerce.products.list.useQuery({ first: 50 }, { enabled: !settingsLoading && mode === "shopify" });
  const shopifyUnavailable = mode === "shopify" && Boolean(shopifyQuery.error);
  const effectiveMode = mode === "personal" || shopifyUnavailable ? "personal" : "shopify";
  const personalQuery = trpc.personal.products.list.useQuery(undefined, { enabled: effectiveMode === "personal" });
  const { data: personalCategories = [] } = trpc.personal.categories.list.useQuery(undefined, { enabled: effectiveMode === "personal" });
  const { addItem } = useCart();
  const [wishlist, setWishlist] = useState<string[]>([]);
  const queryParams = useMemo(() => new URLSearchParams(location.includes("?") ? location.split("?")[1] : window.location.search.slice(1)), [location]);
  const queryCategory = queryParams.get("category") ?? "all";
  const [filter, setFilter] = useState(queryCategory);
  const [minPrice, setMinPrice] = useState(() => queryParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(() => queryParams.get("maxPrice") ?? "");
  const [brand, setBrand] = useState(() => queryParams.get("brand") ?? "all");
  const [rating, setRating] = useState(() => queryParams.get("rating") ?? "0");
  const [specification, setSpecification] = useState(() => queryParams.get("specification") ?? "");
  const [searchTerm, setSearchTerm] = useState(() => queryParams.get("search") ?? "");
  const [sortBy, setSortBy] = useState<SortOption>(() => {
    const value = queryParams.get("sort");
    return value === "price-low" || value === "price-high" || value === "popular" ? value : "newest";
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  const products: CatalogProduct[] = effectiveMode === "personal" ? (personalQuery.data ?? []).map(toPersonalProduct) : (shopifyQuery.data ?? []);
  const categories: CatalogCategory[] = effectiveMode === "personal" ? [{ id: "all", label: "All Products", slug: "all" }, ...personalCategories.map(category => ({ id: String(category.id), label: category.name, slug: category.slug ?? slugify(category.name) }))] : shopifyCategories;
  const activeCategory = resolveCategory(categories, filter);
  const personalMainCategories = useMemo(() => personalCategories.filter(category => category.parentId === null), [personalCategories]);
  const selectedPersonalCategory = effectiveMode === "personal" ? personalCategories.find(category => String(category.id) === activeCategory.id || category.slug === activeCategory.slug) : undefined;
  const selectedMainCategory = useMemo(() => {
    if (!selectedPersonalCategory) return undefined;
    return selectedPersonalCategory.parentId === null
      ? selectedPersonalCategory
      : personalCategories.find(category => category.id === selectedPersonalCategory.parentId);
  }, [personalCategories, selectedPersonalCategory]);
  const relatedSubcategories = useMemo(() => selectedMainCategory ? personalCategories.filter(category => category.parentId === selectedMainCategory.id) : [], [personalCategories, selectedMainCategory]);
  const brands = useMemo(() => Array.from(new Set(products.map(product => product.brand ?? product.vendor).filter(Boolean) as string[])).sort(), [products]);
  const maxCatalogPrice = useMemo(() => Math.max(1, Math.ceil(Math.max(...products.map(product => Number(product.priceRange.min.amount)), 0))), [products]);
  const isLoading = effectiveMode === "personal" ? personalQuery.isLoading : shopifyQuery.isLoading;

  const filteredProducts = useMemo(() => products.filter(product => {
    const amount = Number(product.priceRange.min.amount);
    const productRating = (product.ratingBps ?? 0) / 100;
    const specs = (product.specifications ?? []).map(item => `${item.label} ${item.value}`).join(" ").toLowerCase();
    const searchable = [product.title, product.productType, product.vendor, product.brand, product.sku, ...(product.tags ?? []), specs].filter(Boolean).join(" ").toLowerCase();
    return (!searchTerm.trim() || searchable.includes(searchTerm.trim().toLowerCase())) && matchesCategory(product, activeCategory, effectiveMode) && (!minPrice || amount >= Number(minPrice)) && (!maxPrice || amount <= Number(maxPrice)) && (brand === "all" || (product.brand ?? product.vendor) === brand) && productRating >= Number(rating) && (!specification.trim() || specs.includes(specification.trim().toLowerCase()));
  }), [products, activeCategory, effectiveMode, minPrice, maxPrice, brand, rating, specification, searchTerm]);

  const sortedProducts = useMemo(() => [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return Number(a.priceRange.min.amount) - Number(b.priceRange.min.amount);
    if (sortBy === "price-high") return Number(b.priceRange.min.amount) - Number(a.priceRange.min.amount);
    if (sortBy === "popular") return (b.ratingBps ?? 0) - (a.ratingBps ?? 0) || Number(b.priceRange.min.amount) - Number(a.priceRange.min.amount);
    return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
  }), [filteredProducts, sortBy]);
  const visibleProducts = sortedProducts.slice(0, page * PAGE_SIZE);
  const hasMoreProducts = visibleProducts.length < sortedProducts.length;

  useEffect(() => { setFilter(queryCategory); }, [queryCategory]);
  useEffect(() => { setBrand("all"); setMinPrice(""); setMaxPrice(""); setRating("0"); setSpecification(""); setPage(1); }, [effectiveMode]);
  useEffect(() => { setPage(1); }, [queryCategory, searchTerm, minPrice, maxPrice, brand, rating, specification, sortBy]);

  useEffect(() => {
    const params = new URLSearchParams(location.includes("?") ? location.split("?")[1] : "");
    const setOrDelete = (key: string, value: string, defaultValue = "") => {
      if (value && value !== defaultValue) params.set(key, value); else params.delete(key);
    };
    setOrDelete("category", filter, "all");
    setOrDelete("search", searchTerm);
    setOrDelete("minPrice", minPrice);
    setOrDelete("maxPrice", maxPrice);
    setOrDelete("brand", brand, "all");
    setOrDelete("rating", rating, "0");
    setOrDelete("specification", specification);
    setOrDelete("sort", sortBy, "newest");
    const nextLocation = params.toString() ? `/shop?${params.toString()}` : "/shop";
    if (nextLocation !== location) navigate(nextLocation);
  }, [filter, searchTerm, minPrice, maxPrice, brand, rating, specification, sortBy, location, navigate]);
  const updateSearch = (value: string) => setSearchTerm(value);
  const selectCategory = (category: CatalogCategory) => setFilter(category.slug);
  const handleAddToCart = async (product: Product) => { const variant = product.variants[0]; if (!variant) return; try { await addItem(variant.id, 1, effectiveMode === "personal" ? { handle: product.handle, title: product.title, images: product.images, variantId: variant.id, unitPrice: variant.price } : undefined); toast.success(`${product.title} added to cart!`); } catch (error) { toast.error(error instanceof Error ? error.message : "Unable to add this item to the cart."); } };
  const clearFilters = () => { setMinPrice(""); setMaxPrice(""); setBrand("all"); setRating("0"); setSpecification(""); };

  return <div className="flex min-h-screen flex-col bg-background"><Header /><main className="w-full flex-1">
    <section className="w-full border-b bg-gradient-to-r from-primary/10 via-background to-accent/10 py-12"><div className="w-full px-4 sm:px-6 lg:px-10"><div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><div className="mb-3 flex items-center gap-2 text-sm font-semibold text-primary"><span>Home</span><ChevronRight className="h-4 w-4" /><span>Shop</span>{activeCategory.id !== "all" && <><ChevronRight className="h-4 w-4" /><span>{activeCategory.label}</span></>}</div><h1 className="text-4xl font-black tracking-tight text-primary md:text-5xl">{activeCategory.id === "all" ? "Zero Technology Catalog" : activeCategory.label}</h1><p className="mt-3 max-w-2xl text-base text-foreground/70">Browse genuine laptop parts, accessories, and upgrades with clear stock, pricing, and category results.</p></div><span className="inline-flex w-fit rounded-full border border-primary/20 bg-white/80 px-4 py-2 text-sm font-bold text-primary">{effectiveMode === "personal" ? "Personal catalog" : "Shopify catalog"}</span></div>{shopifyUnavailable && <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Shopify is not configured, so we are showing your personal catalog instead.</p>}</div></section>
    <section className="w-full px-4 py-10 sm:px-6 lg:px-10"><div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between"><div><p className="text-xs font-black uppercase tracking-[0.2em] text-primary">Browse departments</p><h2 className="mt-2 text-3xl font-black text-foreground">Shop by category</h2></div><div className="flex items-center gap-2 text-sm text-muted-foreground"><Filter className="h-4 w-4 text-primary" />{filteredProducts.length} matching product{filteredProducts.length === 1 ? "" : "s"}</div></div>
      <div className="mb-10 flex gap-3 overflow-x-auto pb-2">{(effectiveMode === "personal" ? [{ id: "all", label: "All Products", slug: "all" }, ...personalMainCategories.map(category => ({ id: String(category.id), label: category.name, slug: category.slug ?? slugify(category.name) }))] : categories).map(category => <button type="button" key={category.id} onClick={() => selectCategory(category)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-all ${activeCategory.id === category.id || (effectiveMode === "personal" && selectedMainCategory && String(selectedMainCategory.id) === category.id) ? "border-primary bg-primary text-white shadow-lg" : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-primary/5"}`}>{category.label}</button>)}</div>
      {effectiveMode === "personal" && selectedMainCategory && relatedSubcategories.length > 0 && <div className="mb-8 rounded-xl border border-primary/15 bg-background/70 p-4"><p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-primary">Subcategories in {selectedMainCategory.name}</p><div className="flex flex-wrap gap-2">{relatedSubcategories.map(category => <button type="button" key={category.id} onClick={() => selectCategory({ id: String(category.id), label: category.name, slug: category.slug ?? slugify(category.name) })} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeCategory.id === String(category.id) ? "bg-primary text-white" : "bg-primary/10 text-primary hover:bg-primary/20"}`}>{category.name}</button>)}</div></div>}
      <div className="grid gap-8 xl:grid-cols-[260px_minmax(0,1fr)]"><aside className="hidden h-fit rounded-2xl border border-border/80 bg-card p-5 shadow-sm xl:sticky xl:top-24 xl:block"><div className="mb-6 flex items-center justify-between"><div className="flex items-center gap-2"><SlidersHorizontal className="h-5 w-5 text-primary" /><h3 className="text-lg font-black">Filters</h3></div><button type="button" onClick={clearFilters} className="text-xs font-bold text-primary hover:underline">Clear all</button></div><div className="space-y-6"><div><LabelText>Price range</LabelText><div className="mt-3 flex items-center justify-between text-xs font-semibold text-muted-foreground"><span>{minPrice ? formatMoney({ amount: minPrice, currencyCode: products[0]?.priceRange.min.currencyCode ?? "BDT" }) : "Any"}</span><span>{maxPrice ? formatMoney({ amount: maxPrice, currencyCode: products[0]?.priceRange.min.currencyCode ?? "BDT" }) : "Any"}</span></div><input aria-label="Maximum price slider" type="range" min="0" max={maxCatalogPrice} value={Number(maxPrice || maxCatalogPrice)} onChange={event => setMaxPrice(event.target.value)} className="mt-2 w-full accent-primary" /><div className="mt-2 grid grid-cols-2 gap-2"><input aria-label="Minimum price" value={minPrice} onChange={event => setMinPrice(event.target.value)} type="number" min="0" placeholder="Min" className="h-10 w-full rounded-lg border bg-background px-3 text-sm" /><input aria-label="Maximum price" value={maxPrice} onChange={event => setMaxPrice(event.target.value)} type="number" min="0" placeholder="Max" className="h-10 w-full rounded-lg border bg-background px-3 text-sm" /></div></div><div><LabelText>Brand</LabelText><select value={brand} onChange={event => setBrand(event.target.value)} className="mt-2 h-10 w-full rounded-lg border bg-background px-3 text-sm"><option value="all">All brands</option>{brands.map(item => <option key={item} value={item}>{item}</option>)}</select></div><div><LabelText>Rating</LabelText><select value={rating} onChange={event => setRating(event.target.value)} className="mt-2 h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm"><option value="0">Any rating</option><option value="4">4 stars & up</option><option value="3">3 stars & up</option><option value="2">2 stars & up</option></select></div><div><LabelText>Specifications</LabelText><input aria-label="Specification filter" value={specification} onChange={event => setSpecification(event.target.value)} placeholder="RAM, storage, processor…" className="mt-2 h-10 w-full rounded-lg border bg-background px-3 text-sm" /></div><div className="rounded-xl bg-muted/60 p-3 text-xs leading-5 text-muted-foreground">Category filtering is strict: only products assigned to the selected category are shown.</div></div></aside>
        <div className="min-w-0"><div className="mb-6 flex flex-col gap-4"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-2xl font-black text-foreground">{activeCategory.label}</h2><p className="mt-1 text-sm text-muted-foreground">Showing {visibleProducts.length} of {sortedProducts.length} result{sortedProducts.length === 1 ? "" : "s"}</p></div><div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end"><div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border bg-card px-3 py-2 sm:max-w-sm"><SearchIcon className="h-4 w-4 shrink-0 text-muted-foreground" /><input aria-label="Search catalog" value={searchTerm} onChange={event => updateSearch(event.target.value)} placeholder="Search products..." className="min-w-0 flex-1 bg-transparent text-sm outline-none" />{searchTerm && <button type="button" onClick={() => updateSearch("")} className="text-xs font-semibold text-primary">Clear</button>}</div><label className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm font-semibold"><span className="hidden sm:inline">Sort</span><select aria-label="Sort products" value={sortBy} onChange={event => setSortBy(event.target.value as SortOption)} className="bg-transparent text-sm outline-none"><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="popular">Popularity</option></select></label><Button type="button" variant="outline" className="xl:hidden" onClick={() => setMobileFiltersOpen(true)}><SlidersHorizontal className="mr-2 h-4 w-4" />Filters</Button>{activeCategory.id !== "all" && <Button type="button" variant="outline" onClick={() => selectCategory(categories[0])}><X className="mr-2 h-4 w-4" />Clear category</Button>}</div></div></div>{isLoading ? <div className="rounded-2xl border border-dashed py-20 text-center text-muted-foreground">Loading catalog…</div> : sortedProducts.length === 0 ? <div className="rounded-2xl border border-dashed bg-card py-20 text-center text-muted-foreground"><p className="text-lg font-bold text-foreground">No products in this category yet</p><p className="mt-2">Try another category or clear your filters.</p></div> : <><div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-6">{Array.from(new Map(visibleProducts.map(product => [product.id, product])).values()).map(product => <ProductCard key={product.id} product={product} onAdd={handleAddToCart} wished={wishlist.includes(product.id)} onWish={() => setWishlist(previous => previous.includes(product.id) ? previous.filter(id => id !== product.id) : [...previous, product.id])} />)}</div><div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"><p className="text-sm text-muted-foreground">Showing {visibleProducts.length} of {sortedProducts.length}</p>{hasMoreProducts && <Button type="button" variant="outline" onClick={() => setPage(current => current + 1)}>Load more products</Button>}</div></>}</div>
      </div>
    </section>
    {mobileFiltersOpen && <div className="fixed inset-0 z-50 xl:hidden"><button type="button" aria-label="Close filters" className="absolute inset-0 bg-slate-950/40" onClick={() => setMobileFiltersOpen(false)} /><aside role="dialog" aria-modal="true" aria-label="Catalog filters" className="absolute inset-y-0 left-0 w-[min(92vw,380px)] overflow-y-auto bg-background p-5 shadow-2xl"><div className="mb-6 flex items-center justify-between"><div className="flex items-center gap-2"><SlidersHorizontal className="h-5 w-5 text-primary" /><h3 className="text-lg font-black">Filters</h3></div><button type="button" onClick={() => setMobileFiltersOpen(false)} className="rounded-lg p-2 hover:bg-muted" aria-label="Close filters"><X className="h-5 w-5" /></button></div><div className="space-y-6"><div><LabelText>Price range</LabelText><div className="mt-2 grid grid-cols-2 gap-2"><input aria-label="Mobile minimum price" value={minPrice} onChange={event => setMinPrice(event.target.value)} type="number" min="0" placeholder="Min" className="h-10 w-full rounded-lg border bg-background px-3 text-sm" /><input aria-label="Mobile maximum price" value={maxPrice} onChange={event => setMaxPrice(event.target.value)} type="number" min="0" placeholder="Max" className="h-10 w-full rounded-lg border bg-background px-3 text-sm" /></div></div><div><LabelText>Brand</LabelText><select value={brand} onChange={event => setBrand(event.target.value)} className="mt-2 h-10 w-full rounded-lg border bg-background px-3 text-sm"><option value="all">All brands</option>{brands.map(item => <option key={item} value={item}>{item}</option>)}</select></div><div><LabelText>Rating</LabelText><select value={rating} onChange={event => setRating(event.target.value)} className="mt-2 h-10 w-full rounded-lg border bg-background px-3 py-2 text-sm"><option value="0">Any rating</option><option value="4">4 stars & up</option><option value="3">3 stars & up</option></select></div><div><LabelText>Specifications</LabelText><input aria-label="Mobile specification filter" value={specification} onChange={event => setSpecification(event.target.value)} placeholder="RAM, storage, processor…" className="mt-2 h-10 w-full rounded-lg border bg-background px-3 text-sm" /></div></div><div className="mt-6 flex gap-2"><Button type="button" variant="outline" className="flex-1" onClick={clearFilters}>Clear all</Button><Button type="button" className="flex-1" onClick={() => setMobileFiltersOpen(false)}>Apply filters</Button></div></aside></div>}
  </main><Footer /></div>;
}
