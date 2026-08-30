import { useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, ShoppingCart, Filter } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { trpc } from "@/lib/trpc";
import type { Product } from "@shared/commerce/types";

const categories = [
  { id: "all", label: "All Products" },
  { id: "chargers-hp", label: "HP Chargers" },
  { id: "chargers-dell", label: "Dell Chargers" },
  { id: "chargers-asus", label: "Asus Chargers" },
  { id: "chargers-acer", label: "Acer Chargers" },
  { id: "chargers-toshiba", label: "Toshiba Chargers" },
  { id: "chargers-lenovo", label: "Lenovo Chargers" },
  { id: "chargers-samsung", label: "Samsung Chargers" },
  { id: "chargers-typec", label: "Type-C Chargers" },
  { id: "displays", label: "Displays" },
  { id: "batteries-hp", label: "HP Batteries" },
  { id: "batteries-dell", label: "Dell Batteries" },
];

function formatMoney(money: Product["priceRange"]["min"]) {
  const amount = Number(money.amount).toLocaleString(undefined, { maximumFractionDigits: 2 });
  return money.currencyCode === "BDT" ? `৳${amount}` : `${money.currencyCode} ${amount}`;
}

function productEmoji(product: Product) {
  const type = `${product.productType} ${product.title}`.toLowerCase();
  if (type.includes("battery")) return "🔋";
  if (type.includes("display") || type.includes("screen")) return "🖥️";
  return "🔌";
}

function matchesCategory(product: Product, category: string) {
  if (category === "all") return true;
  const haystack = [product.productType, product.title, ...product.tags].join(" ").toLowerCase();
  const normalized = category.replaceAll("-", " ");
  return haystack.includes(normalized) || (category === "displays" && haystack.includes("display"));
}

function ProductCard({ product, onAdd, wished, onWish }: { product: Product; onAdd: (product: Product) => void; wished: boolean; onWish: () => void }) {
  const [, navigate] = useLocation();
  const variant = product.variants[0];
  const image = product.images[0];

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div onClick={() => navigate(`/product?handle=${encodeURIComponent(product.handle)}`)} className="h-40 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center cursor-pointer overflow-hidden">
        {image ? <img src={image.url} alt={image.altText ?? product.title} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300" /> : <span className="text-6xl group-hover:scale-110 transition-transform duration-300">{productEmoji(product)}</span>}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-foreground mb-2 line-clamp-2">{product.title}</h3>
        <div className="flex items-center justify-between mb-3">
          <p className="text-2xl font-bold text-primary">{formatMoney(product.priceRange.min)}</p>
        </div>
        <div className="mb-4"><span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${variant?.availableForSale ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{variant?.availableForSale ? "In Stock" : "Out of Stock"}</span></div>
        <div className="flex gap-2">
          <Button onClick={() => onAdd(product)} disabled={!variant?.availableForSale} className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground"><ShoppingCart size={16} className="mr-2" />Add</Button>
          <button aria-label={`Add ${product.title} to wishlist`} onClick={onWish} className={`px-4 py-2 rounded-lg transition-colors ${wished ? "bg-red-100 text-red-600" : "bg-muted text-foreground hover:bg-muted/80"}`}><Heart size={18} fill={wished ? "currentColor" : "none"} /></button>
        </div>
      </div>
    </Card>
  );
}

export default function Shop() {
  const { data: products = [], isLoading } = trpc.commerce.products.list.useQuery({ first: 50 });
  const { addItem, loading } = useCart();
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [filter, setFilter] = useState("all");
  const filteredProducts = useMemo(() => products.filter((product) => matchesCategory(product, filter)), [products, filter]);
  const categoryLabel = categories.find((category) => category.id === filter)?.label ?? "All Products";

  const handleAddToCart = async (product: Product) => {
    const variant = product.variants[0];
    if (!variant) return;
    try {
      await addItem(variant.id, 1);
      toast.success(`${product.title} added to cart!`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to add this item to the cart.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background"><Header /><main className="flex-1">
      <section className="py-12 bg-gradient-to-r from-primary/10 to-accent/10"><div className="container mx-auto px-4"><h1 className="text-4xl font-bold text-primary mb-4">PC-TECH Shop</h1><p className="text-lg text-foreground/70">Genuine laptop chargers, displays, and batteries with warranty.</p></div></section>
      <section className="py-20"><div className="container mx-auto px-4">
        <div className="mb-12"><div className="flex items-center gap-2 mb-6"><Filter size={20} className="text-primary" /><h2 className="text-2xl font-bold text-primary">Filter by Category</h2></div><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">{categories.map((cat) => <button key={cat.id} onClick={() => setFilter(cat.id)} className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${filter === cat.id ? "bg-primary text-white shadow-lg" : "bg-muted text-foreground hover:bg-muted/80"}`}>{cat.label}</button>)}</div></div>
        <h2 className="text-2xl font-bold text-primary mb-8">{categoryLabel} ({filteredProducts.length})</h2>
        {isLoading ? <div className="py-16 text-center text-foreground/70">Loading products...</div> : filteredProducts.length === 0 ? <div className="py-16 text-center text-foreground/70">No products are available in this category yet.</div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={handleAddToCart} wished={wishlist.includes(product.id)} onWish={() => setWishlist((prev) => prev.includes(product.id) ? prev.filter((id) => id !== product.id) : [...prev, product.id])} />)}</div>}
      </div></section>
    </main><Footer /></div>
  );
}
