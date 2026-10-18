import { ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function ShopByCategory() {
  const [, setLocation] = useLocation();
  const navigate = (path: string) => setLocation(path);

  const categories = [
    {
      id: 1,
      title: "Laptops & Notebooks",
      slug: "laptops-and-notebooks",
      subtext: "High performance work & gaming laptops",
      gradient: "from-blue-900/40 to-blue-600/80",
      icon: "💻",
      color: "from-blue-500 to-blue-700",
    },
    {
      id: 2,
      title: "Processors & Motherboards",
      slug: "processors-and-motherboards",
      subtext: "Core components for custom builds",
      gradient: "from-purple-900/40 to-purple-600/80",
      icon: "⚙️",
      color: "from-purple-500 to-purple-700",
    },
    {
      id: 3,
      title: "RAM & SSD Storage",
      slug: "ram-and-ssd-storage",
      subtext: "High-speed memory & storage upgrades",
      gradient: "from-green-900/40 to-green-600/80",
      icon: "💾",
      color: "from-green-500 to-green-700",
    },
    {
      id: 4,
      title: "Graphics Cards",
      slug: "graphics-cards",
      subtext: "Powerful GPUs for gaming & rendering",
      gradient: "from-red-900/40 to-red-600/80",
      icon: "🎮",
      color: "from-red-500 to-red-700",
    },
    {
      id: 5,
      title: "Accessories & Peripherals",
      slug: "accessories-and-peripherals",
      subtext: "Keyboards, mice, bags & cooling pads",
      gradient: "from-orange-900/40 to-orange-600/80",
      icon: "🖱️",
      color: "from-orange-500 to-orange-700",
    },
    {
      id: 6,
      title: "Repair & Service Parts",
      slug: "repair-and-service-parts",
      subtext: "Displays, batteries & power adapters",
      gradient: "from-cyan-900/40 to-cyan-600/80",
      icon: "🔧",
      color: "from-cyan-500 to-cyan-700",
    },
  ];

  return (
    <section className="bg-background py-16">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-3">
              Shop By Category
            </p>
            <h2 className="text-4xl font-bold leading-tight text-foreground md:text-5xl">
              Featured Collections
            </h2>
          </div>
          <button
            onClick={() => navigate("/shop")}
            className="mt-6 md:mt-0 text-primary hover:text-primary/80 font-semibold flex items-center gap-2 transition-colors duration-300 group"
          >
            View All
            <ArrowRight
              size={20}
              className="group-hover:translate-x-1 transition-transform duration-300"
            />
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {categories.map((category) => (
            <div
              key={category.id}
              className="group relative aspect-[4/3] min-h-[150px] cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_14px_35px_rgba(30,64,175,0.2)] sm:min-h-[190px]"
              onClick={() => navigate(`/shop?category=${category.slug}`)}
            >
              {/* Background with gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-90 transition-transform duration-700 group-hover:scale-110`}
              />

              {/* Dark overlay gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-t ${category.gradient} opacity-95 transition-opacity duration-500 group-hover:opacity-80`}
              />

              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.18) 1px, transparent 1px)", backgroundSize: "22px 22px" }} />

              {/* Icon/Visual element */}
              <div className="absolute right-3 top-3 flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-4xl opacity-80 shadow-inner backdrop-blur-sm transition-all duration-500 group-hover:scale-110 group-hover:bg-white/20 sm:h-14 sm:w-14 sm:text-5xl">
                {category.icon}
              </div>

              {/* Content - positioned at bottom */}
              <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-5">
                <span className="mb-2 text-[9px] font-black uppercase tracking-[0.22em] text-white/60">Collection 0{category.id}</span>
                {/* Title */}
                <h3 className="mb-1 text-base font-bold leading-tight text-white sm:text-xl">
                  {category.title}
                </h3>

                {/* Subtext */}
                <p className="mb-3 line-clamp-1 text-[11px] font-light text-white/75 sm:text-xs">
                  {category.subtext}
                </p>

                {/* Shop Now Link */}
                <div className="flex items-center gap-1.5 text-xs font-bold text-white sm:text-sm group/link">
                  <span className="group-hover/link:translate-x-1 transition-transform duration-300">
                    Shop now
                  </span>
                  <ArrowRight
                    size={15}
                    className="group-hover/link:translate-x-1 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Hover border effect */}
              <div className="absolute inset-0 rounded-2xl border border-white/0 transition-all duration-500 group-hover:border-white/40" />
            </div>
          ))}
        </div>

        {/* Bottom CTA Section */}
        <div className="mt-20 pt-12 border-t border-border">
          <div className="max-w-2xl">
            <p className="text-foreground/70 text-lg mb-6">
              Browse our complete selection of laptop components, accessories, and repair parts. 
              All products come with warranty and genuine authenticity guarantee.
            </p>
            <button
              onClick={() => navigate("/shop")}
              className="px-8 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Explore All Products
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
