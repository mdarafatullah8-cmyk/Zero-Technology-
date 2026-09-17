import { FormEvent, useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Button } from "@/components/ui/button";
import { Menu, X, ShoppingCart, User, Search, Store, Laptop } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { trpc } from "@/lib/trpc";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [language, setLanguage] = useState<"en" | "bn">("en");
  const [searchTerm, setSearchTerm] = useState("");
  const [, navigate] = useLocation();
  const { itemCount } = useCart();
  const { user } = useAuth();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const brandName = settings?.brandName || "THESWEETLIE";
  const brandTagline = settings?.brandTagline || "Laptop care";
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = searchTerm.trim();
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : "/shop");
  };

  const navItems = [
    { label: language === "en" ? "Home" : "হোম", href: "/" },
    { label: language === "en" ? "Services" : "সেবা", href: "/services" },
    { label: language === "en" ? "Shop" : "দোকান", href: "/shop" },
    { label: language === "en" ? "About" : "আমাদের সম্পর্কে", href: "/about" },
    { label: language === "en" ? "Contact" : "যোগাযোগ", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
      <div className="w-full px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
          {/* Brand mark stays self-contained so the shell never depends on an account-hosted image. */}
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            {settings?.brandLogoUrl ? <img src={settings.brandLogoUrl} alt={`${brandName} logo`} className="h-11 w-11 rounded-xl object-contain" /> : <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Laptop className="h-6 w-6" aria-hidden="true" /></div>}
            <div className="hidden leading-tight sm:block">
              <p className="text-base font-black tracking-tight text-primary">{brandName}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{brandTagline}</p>
            </div>
          </div>

          {/* Right Actions */}
          <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-3 sm:gap-4">
            {/* Search */}
            <form onSubmit={submitSearch} className="group flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-primary/15 bg-gradient-to-r from-white via-primary/[0.03] to-accent/[0.06] px-4 py-2.5 shadow-[0_0_0_1px_rgba(37,99,235,0.04),0_8px_24px_rgba(37,99,235,0.08)] transition-all duration-200 focus-within:border-primary/45 focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.10),0_10px_30px_rgba(37,99,235,0.16)] sm:px-5 lg:max-w-none">
              <Search size={20} className="shrink-0 text-primary transition-transform duration-200 group-focus-within:scale-110" aria-hidden="true" />
              <input aria-label={language === "en" ? "Search products" : "পণ্য অনুসন্ধান করুন"} value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder={language === "en" ? "Search laptops, chargers, batteries, accessories..." : "ল্যাপটপ, চার্জার, ব্যাটারি, অ্যাক্সেসরিজ খুঁজুন..."} className="min-w-0 flex-1 bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground sm:text-base" />
              <button type="submit" className="hidden rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md sm:inline-flex">Search</button>
            </form>

            {/* User Profile */}
            <button onClick={() => user?.role === "admin" ? navigate("/admin") : startLogin()} aria-label={user?.role === "admin" ? "Open owner dashboard" : "Sign in"} className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-muted hover:bg-muted/80 transition-colors">
              <User size={18} className="text-foreground" />
            </button>

            {user?.role === "admin" && <button onClick={() => navigate("/admin")} aria-label="Open owner dashboard" className="hidden lg:flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"><Store size={18} /></button>}

            {/* Cart */}
            <button onClick={() => navigate("/cart")} className="relative flex items-center justify-center w-10 h-10 rounded-full bg-muted hover:bg-muted/80 transition-colors">
              <ShoppingCart size={18} className="text-foreground" />
              <span className="absolute top-0 right-0 w-5 h-5 bg-accent text-white text-xs rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            </button>

            {/* Clothing Store Link */}
            <a
              href="https://tslshop-qrpjfcof.manus.space/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-all duration-200 transform hover:scale-105 shadow-md"
            >
              {language === "en" ? "👗 Visit Store" : "👗 স্টোর ভিজিট করুন"}
            </a>

            {/* Service CTA */}
            <Button
              onClick={() => navigate("/services")}
              className="hidden sm:inline-flex bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {language === "en" ? "Book Service" : "সেবা বুক করুন"}
            </Button>

            {/* Unified navigation menu */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted transition-colors hover:bg-muted/80"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Unified navigation menu for desktop and mobile */}
        {isMenuOpen && (
          <nav className="absolute right-4 top-[calc(100%-0.5rem)] z-50 mt-2 flex w-64 flex-col gap-1 rounded-2xl border border-border bg-white p-3 shadow-xl sm:right-6 lg:right-8">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => {
                  navigate(item.href);
                  setIsMenuOpen(false);
                }}
                className="rounded-xl px-4 py-3 text-left text-sm font-semibold text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => {
                setLanguage(language === "en" ? "bn" : "en");
              }}
              className="mt-1 rounded-xl border-t border-border px-4 py-3 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              {language === "en" ? "বাংলা / Language" : "English / ভাষা"}
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
