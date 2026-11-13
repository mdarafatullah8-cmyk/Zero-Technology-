import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  Activity,
  Bell,
  Boxes,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  FileText,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PanelLeft,
  Search,
  Settings2,
  ShoppingBag,
  Store,
  Tag,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const toolGroups = [
  {
    label: "Control center",
    items: [
      { label: "Overview", icon: LayoutDashboard, target: "overview" },
      { label: "Storefront", icon: Home, target: "/" },
      { label: "Brand & logo", icon: Tag, target: "brand" },
      { label: "Storefront source", icon: Store, target: "storefront" },
    ],
  },
  {
    label: "Content & catalog",
    items: [
      { label: "Products", icon: Package, target: "products" },
      { label: "Categories", icon: Boxes, target: "categories" },
      { label: "Media library", icon: ImageIcon, target: "/admin/media" },
      { label: "Homepage content", icon: FileText, target: "/admin/homepage" },
      { label: "Promotions", icon: Tag, target: "/admin/promotions" },
    ],
  },
  {
    label: "Sales & operations",
    items: [
      { label: "Orders", icon: ShoppingBag, target: "orders" },
      { label: "Analytics", icon: Activity, target: "/admin/analytics" },
      { label: "Notifications", icon: Bell, target: "overview" },
      { label: "Settings", icon: Settings2, target: "storefront" },
    ],
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { loading, user, logout } = useAuth();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [activeTool, setActiveTool] = useState(() => window.location.hash.replace(/^#tool=/, "") || "overview");

  useEffect(() => {
    const syncActiveTool = () => setActiveTool(window.location.hash.replace(/^#tool=/, "") || "overview");
    window.addEventListener("hashchange", syncActiveTool);
    return () => window.removeEventListener("hashchange", syncActiveTool);
  }, []);

  if (loading) return <DashboardLayoutSkeleton />;
  if (!user) {
    return <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] p-6"><div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-semibold">Sign in to continue</h1><p className="mt-3 text-sm text-muted-foreground">Access to this dashboard requires authentication.</p><Button onClick={() => startLogin()} size="lg" className="mt-8 w-full">Sign in</Button></div></div>;
  }
  if (user.role !== "admin") {
    return <div className="flex min-h-screen items-center justify-center bg-[#f8f6f1] p-6"><div className="w-full max-w-md rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-semibold">Admin access required</h1><p className="mt-3 text-sm text-muted-foreground">This account is not configured as a store administrator. Ask the primary owner to add your email in Second Master Owner settings.</p><Button onClick={() => setLocation("/")} size="lg" className="mt-8 w-full">Return to storefront</Button></div></div>;
  }

  const goToTool = (target: string) => {
    setMobileOpen(false);
    if (target.startsWith("/")) { setLocation(target); return; }
    if (location.split("?")[0] !== "/admin") setLocation("/admin");
    const nextHash = target === "overview" ? "" : `tool=${target}`;
    if (window.location.hash === (nextHash ? `#${nextHash}` : "")) {
      setActiveTool(target);
    } else {
      window.location.hash = nextHash;
    }
  };

  const visibleGroups = toolGroups.map(group => ({ ...group, items: group.items.filter(item => item.label.toLowerCase().includes(search.toLowerCase())) })).filter(group => group.items.length > 0);
  const brandName = settings?.brandName || "Zero Technology";
  const brandLogo = settings?.brandLogoUrl;

  return <div className="min-h-screen bg-[#f8f6f1] text-[#171717]">
    <header className="sticky top-0 z-50 flex h-[74px] items-center gap-4 border-b border-black/10 bg-[#fdfcf9]/95 px-4 backdrop-blur md:px-8">
      <Button variant="ghost" size="icon" className="shrink-0" onClick={() => { if (window.innerWidth >= 768) setCollapsed(value => !value); else setMobileOpen(true); }} aria-label={collapsed ? "Expand dashboard navigation" : "Open dashboard navigation"}><Menu className="h-5 w-5" /></Button>
      <button type="button" onClick={() => goToTool("overview")} className="flex min-w-[190px] items-center gap-3 text-left">
        {brandLogo ? <img src={brandLogo} alt={`${brandName} logo`} className="h-10 w-10 rounded-lg object-contain" style={{ transform: `scale(${(settings?.brandLogoScale ?? 100) / 100})` }} /> : <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-black text-white"><Store className="h-5 w-5" /></div>}
        <span className="hidden text-lg font-bold tracking-tight sm:block">{brandName}</span>
      </button>
      <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex"><span>Dashboard</span><ChevronRight className="h-4 w-4" /><span className="font-semibold text-foreground">Control center</span></div>
      <div className="relative ml-auto hidden w-full max-w-xl md:block"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search dashboard tools..." className="h-10 rounded-xl border-black/10 bg-white pl-9" /></div>
      {location.split("?")[0] !== "/admin" && <Button variant="outline" className="hidden rounded-xl border-black/10 bg-white sm:flex" onClick={() => setLocation("/admin")}><ArrowLeft className="mr-2 h-4 w-4" />Back to dashboard</Button>}
      <Button variant="outline" className="hidden rounded-xl border-black/10 bg-white sm:flex" onClick={() => window.open("/", "_blank")}><Home className="mr-2 h-4 w-4" />Live preview</Button>
      <Button variant="ghost" size="icon" className="rounded-xl" aria-label="Notifications"><Bell className="h-5 w-5" /></Button>
      <button type="button" className="hidden items-center gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-black/5 sm:flex" onClick={logout}><CircleUserRound className="h-5 w-5" /><span className="hidden max-w-28 truncate text-sm font-medium lg:block">{user.name || user.email}</span></button>
    </header>
    <div className="flex">
      <aside className={`${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"} ${collapsed ? "md:w-[76px]" : "md:w-[270px]"} fixed inset-y-[74px] left-0 z-40 w-[290px] overflow-y-auto border-r border-black/10 bg-[#fbfaf7] p-4 transition-all md:sticky md:top-[74px] md:h-[calc(100vh-74px)] md:shrink-0`}>
        <div className="mb-5 flex items-center justify-between"><p className={`${collapsed ? "md:hidden" : ""} px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground`}>All tools</p><Button variant="ghost" size="icon" className="hidden md:flex" onClick={() => setCollapsed(value => !value)} aria-label="Toggle sidebar">{collapsed ? <ChevronRight className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}</Button><Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(false)} aria-label="Close sidebar"><X className="h-4 w-4" /></Button></div>
        {visibleGroups.map(group => <div key={group.label} className="mb-6"><p className={`${collapsed ? "md:hidden" : ""} px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground`}>{group.label}</p><div className="space-y-1">{group.items.map(item => <button key={item.label} type="button" onClick={() => goToTool(item.target)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-black/5 ${activeTool === item.target ? "bg-black text-white hover:bg-black" : ""} ${collapsed ? "md:justify-center md:px-2" : ""}`} title={collapsed ? item.label : undefined}><item.icon className={`h-4 w-4 shrink-0 ${activeTool === item.target ? "text-white" : "text-muted-foreground"}`} /><span className={collapsed ? "md:hidden" : ""}>{item.label}</span></button>)}</div></div>)}
        <div className={`${collapsed ? "md:hidden" : ""} mt-auto rounded-2xl border border-emerald-200 bg-emerald-50 p-4`}><div className="flex items-center gap-2 text-sm font-semibold text-emerald-800"><span className="h-2 w-2 rounded-full bg-emerald-500" />All systems healthy</div><p className="mt-2 text-xs leading-5 text-emerald-700">Store data, media, and checkout services are ready.</p></div>
        <button type="button" onClick={logout} className={`${collapsed ? "md:justify-center md:px-2" : ""} mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-red-50 hover:text-red-700`} title={collapsed ? "Sign out" : undefined}><LogOut className="h-4 w-4" /><span className={collapsed ? "md:hidden" : ""}>Sign out</span></button>
      </aside>
      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 top-[74px] z-30 bg-black/20 md:hidden" onClick={() => setMobileOpen(false)} />}
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  </div>;
}
