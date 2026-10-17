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
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-16">
          <div>
            <p className="text-xs font-bold text-primary uppercase tracking-[0.2em] mb-3">
              Shop By Category
            </p>
            <h2 className="text-5xl md:text-6xl font-bold text-foreground leading-tight">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {categories.map((category) => (
            <div
              key={category.id}
              className="group relative overflow-hidden rounded-xl aspect-[4/5] cursor-pointer"
              onClick={() => navigate(`/shop?category=${category.slug}`)}
            >
              {/* Background with gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${category.color} transition-transform duration-700 group-hover:scale-110`}
              />

              {/* Dark overlay gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-t ${category.gradient} opacity-90 group-hover:opacity-75 transition-opacity duration-500`}
              />

              {/* Icon/Visual element */}
              <div className="absolute inset-0 flex items-center justify-center opacity-20 group-hover:opacity-30 transition-opacity duration-500 text-8xl">
                {category.icon}
              </div>

              {/* Content - positioned at bottom */}
              <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                {/* Title */}
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 leading-tight">
                  {category.title}
                </h3>

                {/* Subtext */}
                <p className="text-white/80 text-sm md:text-base font-light mb-6 line-clamp-2">
                  {category.subtext}
                </p>

                {/* Shop Now Link */}
                <div className="flex items-center gap-2 text-white font-semibold text-sm md:text-base group/link">
                  <span className="group-hover/link:translate-x-1 transition-transform duration-300">
                    Shop now
                  </span>
                  <ArrowRight
                    size={18}
                    className="group-hover/link:translate-x-1 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Hover border effect */}
              <div className="absolute inset-0 border-2 border-white/0 group-hover:border-white/20 rounded-xl transition-all duration-500" />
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
