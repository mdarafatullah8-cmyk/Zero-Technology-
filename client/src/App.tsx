import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CartProvider } from "./contexts/CartContext";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Shop from "./pages/Shop";
import About from "./pages/About";
import Contact from "./pages/Contact";
import TrackRepair from "./pages/TrackRepair";
import Blog from "./pages/Blog";
import FAQ from "./pages/FAQ";
import BusinessInquiry from "./pages/BusinessInquiry";
import SellLaptop from "./pages/SellLaptop";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import WarrantyPolicy from "./pages/WarrantyPolicy";
import ReturnPolicy from "./pages/ReturnPolicy";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import ProductDetail from "./pages/ProductDetail";
import Account from "./pages/Account";
import Admin from "./pages/Admin";
import Analytics from "./pages/Analytics";
import HomepageContent from "./pages/HomepageContent";
import Promotions from "./pages/Promotions";
import MediaManagement from "./pages/MediaManagement";
import { trpc } from "./lib/trpc";


function SeoRuntime() {
  const { data: settings } = trpc.personal.settings.get.useQuery();
  useEffect(() => {
    if (!settings) return;
    document.title = settings.seoTitle || `${settings.brandName} | Laptop Repair & Genuine Parts`;
    const description = settings.seoDescription || settings.brandTagline;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) { tag = document.createElement("meta"); tag.setAttribute("name", "description"); document.head.appendChild(tag); }
    tag.setAttribute("content", description);
    let keywords = ""; try { keywords = settings.seoKeywords ? (JSON.parse(settings.seoKeywords) as string[]).join(", ") : ""; } catch {}
    let keywordTag = document.querySelector('meta[name="keywords"]');
    if (!keywordTag) { keywordTag = document.createElement("meta"); keywordTag.setAttribute("name", "keywords"); document.head.appendChild(keywordTag); }
    keywordTag.setAttribute("content", keywords);
  }, [settings]);
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/product"} component={ProductDetail} />
      <Route path={"/account"} component={Account} />
      <Route path={"/services"} component={Services} />
      <Route path={"/shop"} component={Shop} />
      <Route path={"/about"} component={About} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/track-repair"} component={TrackRepair} />
      <Route path={"/blog"} component={Blog} />
      <Route path={"/faq"} component={FAQ} />
      <Route path={"/business-inquiry"} component={BusinessInquiry} />
      <Route path={"/sell-laptop"} component={SellLaptop} />
      <Route path={"/privacy-policy"} component={PrivacyPolicy} />
      <Route path={"/terms-conditions"} component={TermsConditions} />
      <Route path={"/warranty-policy"} component={WarrantyPolicy} />
      <Route path={"/return-policy"} component={ReturnPolicy} />
      <Route path={"/cart"} component={Cart} />
      <Route path={"/checkout"} component={Checkout} />
      <Route path={"/admin"} component={Admin} />
      <Route path={"/admin/analytics"} component={Analytics} />
      <Route path={"/admin/homepage"} component={HomepageContent} />
      <Route path={"/admin/promotions"} component={Promotions} />
      <Route path={"/admin/media"} component={MediaManagement} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <CartProvider>
        <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <Toaster />
            <SeoRuntime />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </CartProvider>
    </ErrorBoundary>
  );
}

export default App;
