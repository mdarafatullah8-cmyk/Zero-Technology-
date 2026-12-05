import { useLocation } from "wouter";
import { Facebook, Instagram, Youtube, MessageCircle, Laptop } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Footer() {
  const [, navigate] = useLocation();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const brandName = settings?.brandName || "Zero Technology";
  const brandTagline = settings?.brandTagline || "Laptop care";

  return (
    <footer className="bg-foreground text-white py-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="mb-4 flex items-center gap-3">
              {settings?.brandLogoUrl ? <img src={settings.brandLogoUrl} alt={`${brandName} logo`} className="h-12 w-12 rounded-xl object-contain" /> : <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground"><Laptop className="h-6 w-6" aria-hidden="true" /></div>}
              <div>
                <p className="text-lg font-black tracking-tight text-white">{brandName}</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">{brandTagline}</p>
              </div>
            </div>
            <p className="text-gray-300 text-sm font-semibold mb-2">Zero Technology</p>
            <p className="text-gray-300 text-sm">
              Expert laptop repair and genuine accessories in Feni, Bangladesh.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <button
                  onClick={() => navigate("/services")}
                  className="hover:text-accent transition-colors"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/about")}
                  className="hover:text-accent transition-colors"
                >
                  About Zero Technology
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/shop")}
                  className="hover:text-accent transition-colors"
                >
                  Shop
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/track-repair")}
                  className="hover:text-accent transition-colors"
                >
                  Track Repair
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/blog")}
                  className="hover:text-accent transition-colors"
                >
                  Blog
                </button>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-bold text-lg mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <button
                  onClick={() => navigate("/faq")}
                  className="hover:text-accent transition-colors"
                >
                  FAQ
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/contact")}
                  className="hover:text-accent transition-colors"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/warranty-policy")}
                  className="hover:text-accent transition-colors"
                >
                  Warranty
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/return-policy")}
                  className="hover:text-accent transition-colors"
                >
                  Returns
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-lg mb-4">Contact</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <p>📍 Shop No:70 Somobay Super Market Complex, 3 SSK Road, Feni</p>
              <p>📞 +880-1898-896050</p>
              <p>💬 WhatsApp: +880-1898-896050</p>
              <p>✉️ info@zerotechnology.com</p>
            </div>
          </div>
        </div>

        {/* Sister brand */}
        <a
          href="https://thesweetlie.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit TheSweetLie, our sister concern"
          className="group mb-8 block rounded-2xl border border-white/15 bg-white/5 px-5 py-5 transition hover:border-accent/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex sm:items-center sm:justify-between sm:gap-6"
        >
          <div className="flex min-w-0 items-center gap-4">
            {settings?.sisterBrandLogoUrl ? <div className={`h-20 w-20 shrink-0 overflow-hidden ${settings.sisterBrandLogoBackground === "transparent" ? "rounded-xl" : "rounded-full border-2 border-white/70 bg-white shadow-[0_4px_18px_rgba(0,0,0,0.22)]"}`}><img src={settings.sisterBrandLogoUrl} alt="TheSweetLie (TSL) logo" className="h-full w-full" style={{ objectFit: settings.sisterBrandLogoFit ?? "contain", objectPosition: settings.sisterBrandLogoPosition ?? "center center" }} /></div> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-white/20 bg-white/10 px-2 text-center text-sm font-black tracking-tight text-white">TSL<span className="ml-1 text-[10px] text-gray-400">™</span></div>}
            <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-accent">Our sister concern</p>
            <h2 className="mt-2 text-xl font-black text-white">TheSweetLie <span className="text-sm font-semibold text-gray-400">(TSL™)</span></h2>
            <p className="mt-1 text-sm text-gray-300">Discover Our International Luxury Apparel &amp; Streetwear Brand</p>
            </div>
          </div>
          <span className="mt-4 inline-flex shrink-0 items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-black text-accent-foreground transition group-hover:bg-accent/85 sm:mt-0">
            Explore TheSweetLie
          </span>
        </a>

        {/* Social Links */}
        <div className="border-t border-gray-700 pt-8 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <a
              href="#"
              className="w-10 h-10 bg-accent rounded-full flex items-center justify-center hover:bg-accent/80 transition-colors"
            >
              <Facebook size={18} className="text-foreground" />
            </a>
            <a
              href="#"
              className="w-10 h-10 bg-accent rounded-full flex items-center justify-center hover:bg-accent/80 transition-colors"
            >
              <Instagram size={18} className="text-foreground" />
            </a>
            <a
              href="#"
              className="w-10 h-10 bg-accent rounded-full flex items-center justify-center hover:bg-accent/80 transition-colors"
            >
              <Youtube size={18} className="text-foreground" />
            </a>
            <a
              href="#"
              className="w-10 h-10 bg-accent rounded-full flex items-center justify-center hover:bg-accent/80 transition-colors"
            >
              <MessageCircle size={18} className="text-foreground" />
            </a>
          </div>

          {/* Legal Links */}
          <div className="flex items-center gap-4 text-sm text-gray-300">
            <button
              onClick={() => navigate("/privacy-policy")}
              className="hover:text-accent transition-colors"
            >
              Privacy
            </button>
            <button
              onClick={() => navigate("/terms-conditions")}
              className="hover:text-accent transition-colors"
            >
              Terms
            </button>
            <span>&copy; 2026 {brandName}. All rights reserved.</span>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/8801898896050"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors shadow-lg z-40 hover:scale-110 transition-transform"
      >
        <MessageCircle size={24} className="text-white" />
      </a>
    </footer>
  );
}
