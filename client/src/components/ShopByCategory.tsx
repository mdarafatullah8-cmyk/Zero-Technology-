import { ArrowRight, Package } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toPersonalProduct } from "@/lib/personal";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const fallbackCategories = [
  { title: "Laptops & Notebooks", subtext: "High performance work & gaming laptops", icon: "💻", color: "from-blue-500 to-blue-700" },
  { title: "Chargers & Power", subtext: "Reliable adapters and power accessories", icon: "🔌", color: "from-orange-500 to-orange-700" },
  { title: "RAM & SSD Storage", subtext: "High-speed memory and storage upgrades", icon: "💾", color: "from-green-500 to-green-700" },
  { title: "Displays & Batteries", subtext: "Repair parts for dependable laptop care", icon: "🖥️", color: "from-cyan-500 to-cyan-700" },
  { title: "Accessories & Peripherals", subtext: "Keyboards, mice, bags and cooling pads", icon: "🖱️", color: "from-purple-500 to-purple-700" },
  { title: "Repair Service Parts", subtext: "Genuine components with warranty support", icon: "🔧", color: "from-red-500 to-red-700" },
];

export default function ShopByCategory() {
  const [, navigate] = useLocation();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const mode = settings?.commerceMode ?? "shopify";
  const { data: personalCategories = [] } = trpc.personal.categories.list.useQuery(undefined, { enabled: mode === "personal" });
  const { data: personalProducts = [] } = trpc.personal.products.list.useQuery(undefined, { enabled: mode === "personal" });
  const products = personalProducts.map(toPersonalProduct);
  const categories = mode === "personal" && personalCategories.length > 0
    ? personalCategories.slice(0, 6).map((category, index) => ({ id: String(category.id), title: category.name, subtext: category.description || "Browse products in this collection", icon: ["💻", "🔌", "💾", "🖥️", "🖱️", "🔧"][index % 6], color: ["from-blue-500 to-blue-700", "from-orange-500 to-orange-700", "from-green-500 to-green-700", "from-cyan-500 to-cyan-700", "from-purple-500 to-purple-700", "from-red-500 to-red-700"][index % 6] }))
    : fallbackCategories.map((category, index) => ({ ...category, id: `fallback-${index}` }));
  const featuredProducts = products.slice(0, 4);

  return <section className="border-y border-border bg-background py-20"><div className="w-full px-4 sm:px-6 lg:px-8"><div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between"><div><p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-primary">Shop by category</p><h2 className="text-4xl font-bold leading-tight text-foreground md:text-5xl">Find the right gear for your setup.</h2><p className="mt-3 max-w-2xl text-foreground/70">Browse focused collections instead of searching through one long product list.</p></div><Button type="button" variant="outline" onClick={() => navigate("/shop")} className="w-fit">View all products <ArrowRight className="ml-2 h-4 w-4" /></Button></div><div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">{categories.map(category => <button type="button" key={category.id} onClick={() => navigate(mode === "personal" && category.id.startsWith("fallback-") ? "/shop" : `/shop?category=${encodeURIComponent(category.id)}`)} className={`group relative flex min-h-52 flex-col overflow-hidden rounded-2xl bg-gradient-to-br ${category.color} p-5 text-left text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl`}><span className="flex h-12 w-12 shrink-0 self-center items-center justify-center rounded-xl bg-white/15 text-4xl leading-none">{category.icon}</span><span className="mt-auto block pt-6"><span className="block min-h-12 text-lg font-bold leading-tight">{category.title}</span><span className="mt-1 block min-h-10 text-xs leading-5 text-white/80">{category.subtext}</span><ArrowRight className="mt-3 h-4 w-4 transition group-hover:translate-x-1" /></span></button>)}</div><div className="mt-20"><div className="flex items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">Featured products</p><h3 className="text-3xl font-bold">Popular picks from the catalog</h3></div><Button type="button" variant="ghost" onClick={() => navigate("/shop")}>Explore shop <ArrowRight className="ml-2 h-4 w-4" /></Button></div>{mode === "personal" && featuredProducts.length > 0 ? <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{featuredProducts.map(product => <Card key={product.id} className="group overflow-hidden"><button type="button" onClick={() => navigate(`/product?handle=${encodeURIComponent(product.handle)}`)} className="block w-full text-left"><div className="flex h-44 items-center justify-center bg-muted/60 p-4">{product.images[0] ? <img src={product.images[0].url} alt={product.title} className="h-full w-full object-contain transition group-hover:scale-105" /> : <Package className="h-12 w-12 text-muted-foreground" />}</div><div className="p-4"><p className="line-clamp-2 font-bold">{product.title}</p><p className="mt-2 text-lg font-bold text-primary">{product.priceRange.min.currencyCode} {product.priceRange.min.amount}</p>{product.brand && <p className="mt-1 text-xs text-muted-foreground">{product.brand}</p>}</div></button></Card>)}</div> : <div className="mt-6 rounded-2xl border border-dashed bg-muted/30 p-8 text-center"><p className="font-semibold">Featured products will appear here</p><p className="mt-1 text-sm text-muted-foreground">Add products in the dashboard and select Personal catalog to showcase them on the homepage.</p><Button type="button" className="mt-4" onClick={() => navigate("/shop")}>Browse the shop</Button></div>}</div></div></section>;
}
