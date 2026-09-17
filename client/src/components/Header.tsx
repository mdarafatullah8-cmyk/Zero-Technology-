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
        <div className="flex items-center justify-between">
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

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className="text-foreground hover:text-primary transition-colors font-medium text-sm"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <form onSubmit={submitSearch} className="hidden sm:flex items-center gap-2 rounded-lg bg-muted px-3 py-2 transition-colors focus-within:ring-2 focus-within:ring-primary/30">
              <Search size={18} className="shrink-0 text-muted-foreground" aria-hidden="true" />
              <input aria-label={language === "en" ? "Search products" : "পণ্য অনুসন্ধান করুন"} value={searchTerm} onChange={event => setSearchTerm(event.target.value)} placeholder={language === "en" ? "Search..." : "অনুসন্ধান..."} className="w-24 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground lg:w-32" />
            </form>

            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === "en" ? "bn" : "en")}
              className="px-3 py-2 bg-muted rounded-lg hover:bg-muted/80 transition-colors font-medium text-sm"
            >
              {language === "en" ? "বাংলা" : "EN"}
            </button>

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

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden mt-4 pt-4 border-t border-border flex flex-col gap-3">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => {
                  navigate(item.href);
                  setIsMenuOpen(false);
                }}
                className="text-foreground hover:text-primary transition-colors font-medium text-sm py-2"
              >
                {item.label}
              </button>
            ))}
            <Button
              onClick={() => {
                navigate("/services");
                setIsMenuOpen(false);
              }}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground mt-2"
            >
              {language === "en" ? "Book Service" : "সেবা বুক করুন"}
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
}
