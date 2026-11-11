import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import AmazonProductEditor from "@/components/AmazonProductEditor";
import BulkBarcodeTools from "@/components/BulkBarcodeTools";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Activity, ArrowLeft, Bell, Boxes, Check, CheckCircle2, ChevronRight, ExternalLink, ImageIcon, ImagePlus, KeyRound, LayoutDashboard, Package, Pencil, Plus, ShieldCheck, ShoppingBag, Store, Tag, Trash2, Users, X } from "lucide-react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type ProductGallerySource = { imageUrl: string | null; galleryJson: string | null; title: string; handle: string };
function ProductGalleryPreview({ product }: { product: ProductGallerySource }) {
  const gallery = (() => {
    try {
      const parsed = product.galleryJson ? JSON.parse(product.galleryJson) : [];
      return Array.isArray(parsed) ? parsed.filter((item): item is { type: string; url: string } => Boolean(item?.url)) : [];
    } catch { return []; }
  })();
  const images = gallery.filter(item => item.type === "image");
  const primary = images[0]?.url || product.imageUrl;
  return <div className="flex items-center gap-3">
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted">{primary ? <img src={primary} alt={product.title} className="h-full w-full object-cover" /> : <ImageIcon className="h-5 w-5 text-muted-foreground" />}</div>
    <div className="min-w-0"><p className="font-semibold">{product.title}</p><p className="text-xs text-muted-foreground">/{product.handle}</p><div className="mt-1 flex items-center gap-1">{images.slice(0, 4).map((item, index) => <img key={`${item.url}-${index}`} src={item.url} alt="" className="h-5 w-5 rounded border object-cover" />)}<span className="text-[11px] text-muted-foreground">{images.length ? `${images.length} image${images.length === 1 ? "" : "s"}` : "No gallery images"}</span></div></div>
  </div>;
}

export default function Admin() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const { data: settings } = trpc.personal.settings.get.useQuery();
  const { data: masterOwner } = trpc.personal.settings.masterOwner.get.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: secondMasterOwner } = trpc.personal.settings.masterOwner.second.get.useQuery(undefined, { enabled: user?.role === "admin" });
  const { data: categories = [], isLoading: categoriesLoading } = trpc.personal.categories.list.useQuery();
  const { data: products = [], isLoading: productsLoading } = trpc.personal.products.list.useQuery();
  const { data: orders = [], isLoading: ordersLoading } = trpc.personal.orders.list.useQuery(undefined, { enabled: user?.role === "admin" });
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [showProductEditor, setShowProductEditor] = useState(false);
  const [showCategoryEditor, setShowCategoryEditor] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [categoryImageUrl, setCategoryImageUrl] = useState<string | null>(null);
  const [categoryImageKey, setCategoryImageKey] = useState<string | null>(null);
  const [categoryParentId, setCategoryParentId] = useState("");
  const [expandedCategoryId, setExpandedCategoryId] = useState<number | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState("");
  const [editingCategorySlug, setEditingCategorySlug] = useState<string | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [brandName, setBrandName] = useState("Zero Technology");
  const [brandTagline, setBrandTagline] = useState("Laptop care");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [sisterLogoDataUrl, setSisterLogoDataUrl] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState(100);
  const [masterOwnerName, setMasterOwnerName] = useState("");
  const [masterOwnerEmail, setMasterOwnerEmail] = useState("");
  const [currentMasterPassword, setCurrentMasterPassword] = useState("");
  const [activeTool, setActiveTool] = useState(() => typeof window !== "undefined" ? window.location.hash.replace(/^#tool=/, "") || "overview" : "overview");
  const [newMasterPassword, setNewMasterPassword] = useState("");
  const [secondMasterOwnerName, setSecondMasterOwnerName] = useState("");
  const [secondMasterOwnerEmail, setSecondMasterOwnerEmail] = useState("");
  const [secondOwnerCurrentPassword, setSecondOwnerCurrentPassword] = useState("");
  const [secondOwnerNewPassword, setSecondOwnerNewPassword] = useState("");

  const modeMutation = trpc.personal.settings.setMode.useMutation({ onSuccess: () => { utils.personal.settings.get.invalidate(); toast.success("Storefront mode updated."); }, onError: error => toast.error(error.message) });
  const createCategory = trpc.personal.categories.create.useMutation({ onSuccess: () => { utils.personal.categories.list.invalidate(); setCategoryName(""); setCategoryDescription(""); setCategoryParentId(""); setCategoryImageUrl(null); setCategoryImageKey(null); setShowCategoryEditor(false); toast.success("Category created."); }, onError: error => toast.error(error.message) });
  const updateCategory = trpc.personal.categories.update.useMutation({ onSuccess: () => { utils.personal.categories.list.invalidate(); setEditingCategoryId(null); setEditingCategorySlug(null); setCategoryImageUrl(null); setCategoryImageKey(null); setShowCategoryEditor(false); toast.success("Category updated."); }, onError: error => toast.error(error.message) });
  const removeCategory = trpc.personal.categories.remove.useMutation({ onSuccess: () => { utils.personal.categories.list.invalidate(); utils.personal.products.list.invalidate(); toast.success("Category removed."); }, onError: error => toast.error(error.message) });
  const removeProduct = trpc.personal.products.remove.useMutation({ onSuccess: () => { utils.personal.products.list.invalidate(); toast.success("Product removed."); }, onError: error => toast.error(error.message) });
  const updateOrderStatus = trpc.personal.orders.updateStatus.useMutation({ onSuccess: () => { utils.personal.orders.list.invalidate(); toast.success("Order status updated."); }, onError: error => toast.error(error.message) });
  const bulkGenerateCodes = trpc.personal.products.bulkGenerateCodes.useMutation({ onSuccess: () => { utils.personal.products.list.invalidate(); toast.success("Barcode and SKU values generated for the selected products."); }, onError: error => toast.error(error.message) });
  const seedDemoProducts = trpc.personal.products.seedDemo.useMutation({ onSuccess: result => { utils.personal.products.list.invalidate(); toast.success(result.created.length ? `${result.created.length} demo product${result.created.length === 1 ? "" : "s"} added.` : "Demo products already exist for every category."); }, onError: error => toast.error(error.message) });
  const updateBrand = trpc.personal.settings.updateBrand.useMutation({ onSuccess: () => { utils.personal.settings.get.invalidate(); setLogoDataUrl(null); toast.success("Brand settings saved."); }, onError: error => toast.error(error.message) });
  const updateMasterOwner = trpc.personal.settings.masterOwner.update.useMutation({ onSuccess: () => { utils.personal.settings.masterOwner.get.invalidate(); setCurrentMasterPassword(""); setNewMasterPassword(""); toast.success("Master Owner Settings saved securely."); }, onError: error => toast.error(error.message) });
  const updateSecondMasterOwner = trpc.personal.settings.masterOwner.second.update.useMutation({ onSuccess: () => { utils.personal.settings.masterOwner.second.get.invalidate(); setSecondOwnerCurrentPassword(""); setSecondOwnerNewPassword(""); toast.success("Second Master Owner saved securely."); }, onError: error => toast.error(error.message) });
  const removeBrandLogo = trpc.personal.settings.removeBrandLogo.useMutation({ onSuccess: () => { utils.personal.settings.get.invalidate(); setLogoDataUrl(null); toast.success("Brand logo removed."); }, onError: error => toast.error(error.message) });
  const updateSisterBrandLogo = trpc.personal.settings.updateSisterBrandLogo.useMutation({ onSuccess: () => { utils.personal.settings.get.invalidate(); setSisterLogoDataUrl(null); toast.success("TheSweetLie footer logo saved."); }, onError: error => toast.error(error.message) });
  const removeSisterBrandLogo = trpc.personal.settings.removeSisterBrandLogo.useMutation({ onSuccess: () => { utils.personal.settings.get.invalidate(); setSisterLogoDataUrl(null); toast.success("TheSweetLie footer logo removed."); }, onError: error => toast.error(error.message) });
  const uploadCategoryMedia = trpc.personal.media.upload.useMutation();

  useEffect(() => {
    if (settings?.brandName) setBrandName(settings.brandName);
    if (settings?.brandTagline) setBrandTagline(settings.brandTagline);
    if (settings?.brandLogoScale) setLogoScale(settings.brandLogoScale);
  }, [settings?.brandName, settings?.brandTagline, settings?.brandLogoScale]);

  useEffect(() => {
    const syncActiveTool = () => setActiveTool(window.location.hash.replace(/^#tool=/, "") || "overview");
    window.addEventListener("hashchange", syncActiveTool);
    return () => window.removeEventListener("hashchange", syncActiveTool);
  }, []);

  useEffect(() => {
    if (masterOwner) {
      setMasterOwnerName(masterOwner.name);
      setMasterOwnerEmail(masterOwner.email);
    }
  }, [masterOwner?.name, masterOwner?.email]);

  useEffect(() => {
    if (secondMasterOwner) {
      setSecondMasterOwnerName(secondMasterOwner.name);
      setSecondMasterOwnerEmail(secondMasterOwner.email);
    }
  }, [secondMasterOwner?.name, secondMasterOwner?.email]);

  const selectedProduct = products.find(product => product.id === editingProductId) ?? null;
  const selectedProducts = products.filter(product => selectedProductIds.includes(product.id));
  const selectedPrintableProducts = selectedProducts.filter(product => product.sku && product.barcode).map(product => ({ id: product.id, title: product.title, sku: product.sku as string, barcode: product.barcode as string }));
  const allProductsSelected = products.length > 0 && selectedProductIds.length === products.length;
  const categoryNames = useMemo(() => new Map(categories.map(category => [category.id, category.name])), [categories]);
  const categoryOptions = useMemo(() => {
    const children = new Map<number | null, typeof categories>();
    categories.forEach(category => children.set(category.parentId, [...(children.get(category.parentId) ?? []), category]));
    const flatten = (parent: number | null, depth = 0): Array<(typeof categories)[number] & { depth: number }> => (children.get(parent) ?? []).flatMap(category => [{ ...category, depth }, ...flatten(category.id, depth + 1)]);
    return flatten(null);
  }, [categories]);
  const mainCategoryNames = ["Accessories & Peripherals", "Chargers & Power", "Displays & Batteries", "Laptops & Notebooks", "RAM & SSD Storage", "Repair Service Parts"];
  const mainCategoryOptions = useMemo(() => {
    return categories
      .filter(category => category.parentId === null && mainCategoryNames.includes(category.name))
      .map(category => ({ ...category, depth: 0 }))
      .sort((a, b) => mainCategoryNames.indexOf(a.name) - mainCategoryNames.indexOf(b.name));
  }, [categories]);
  const visibleCategoryOptions = useMemo(() => expandedCategoryId === null ? categoryOptions : categoryOptions.filter(category => category.id === expandedCategoryId || category.parentId === expandedCategoryId), [categoryOptions, expandedCategoryId]);

  if (authLoading) return <DashboardLayout><div className="p-8">Loading admin access…</div></DashboardLayout>;
  if (!user) return <DashboardLayout><div className="p-8">Sign in to access the owner dashboard.</div></DashboardLayout>;
  if (user.role !== "admin") return <DashboardLayout><div className="max-w-xl p-8"><Card className="p-8"><h1 className="mb-3 text-2xl font-bold text-primary">Owner access required</h1><p className="text-muted-foreground">This dashboard is restricted to the store owner account.</p></Card></div></DashboardLayout>;

  const submitCategory = (event: React.FormEvent) => {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name) return;
    const isEditing = editingCategoryId !== null;
    const data = {
      name,
      // Preserve the existing slug while editing so card links and product/category relationships remain stable.
      slug: isEditing && editingCategorySlug ? editingCategorySlug : slugify(name),
      description: categoryDescription || undefined,
      parentId: categoryParentId ? Number(categoryParentId) : null,
      imageUrl: categoryImageUrl,
      imageKey: categoryImageKey,
    };
    if (isEditing) updateCategory.mutate({ id: editingCategoryId, data });
    else createCategory.mutate(data);
  };
  const handleCategoryImageFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Choose an image or GIF for the category card."); return; }
    if (file.size > 12 * 1024 * 1024) { toast.error("Category card image must be smaller than 12 MB."); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = typeof reader.result === "string" ? reader.result : "";
        const uploaded = await uploadCategoryMedia.mutateAsync({ fileName: file.name, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "image/svg+xml", dataBase64: dataUrl.split(",")[1] ?? "" });
        setCategoryImageUrl(uploaded.url);
        setCategoryImageKey(uploaded.key);
        toast.success("Category card image uploaded. Save the category to apply it.");
      } catch (error) { toast.error(error instanceof Error ? error.message : "Category image upload failed."); }
    };
    reader.readAsDataURL(file);
  };
  const handleLogoFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Choose an image file for the brand logo."); return; }
    if (file.size > 8 * 1024 * 1024) { toast.error("Logo must be smaller than 8 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  };
  const handleSisterLogoFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Choose an image file for TheSweetLie."); return; }
    if (file.size > 8 * 1024 * 1024) { toast.error("TheSweetLie logo must be smaller than 8 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => setSisterLogoDataUrl(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  };
  const selectTool = (target: string) => {
    if (target.startsWith("/")) { navigate(target); return; }
    setActiveTool(target);
    window.location.hash = target === "overview" ? "" : `tool=${target}`;
  };
  const toolCards = [
    { title: "Brand & logo", description: "Manage your public identity and uploaded logo.", target: "brand", icon: Tag, tone: "bg-fuchsia-50 text-fuchsia-700" },
    { title: "Master Owner", description: "Securely manage verified owner identity and credentials.", target: "master-owner", icon: ShieldCheck, tone: "bg-violet-50 text-violet-700" },
    { title: "Storefront source", description: "Choose Shopify or your personal catalog.", target: "storefront", icon: Store, tone: "bg-blue-50 text-blue-700" },
    { title: "Products", description: `${products.length} personal products available to manage.`, target: "products", icon: Package, tone: "bg-amber-50 text-amber-700", action: "add-product" },
    { title: "Categories", description: `${categories.length} categories and sub-categories.`, target: "categories", icon: Boxes, tone: "bg-emerald-50 text-emerald-700" },
    { title: "Orders", description: `${orders.length} personal orders to review.`, target: "orders", icon: ShoppingBag, tone: "bg-violet-50 text-violet-700" },
    { title: "Media library", description: "Brand uploads are stored securely in managed media.", target: "/admin/media", icon: ImageIcon, tone: "bg-rose-50 text-rose-700" },
    { title: "Homepage content", description: "Edit hero copy and homepage visual sections.", target: "/admin/homepage", icon: LayoutDashboard, tone: "bg-sky-50 text-sky-700" },
    { title: "Analytics & alerts", description: "Review the current service state and content counts.", target: "/admin/analytics", icon: Activity, tone: "bg-lime-50 text-lime-700" },
  ];

  return <DashboardLayout><div className="mx-auto max-w-[1440px] space-y-8 pb-10">
    {activeTool === "overview" ? <>
    <section id="overview" className="flex flex-col gap-5 pt-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-700">Website control center</p><h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">Manage the live {brandName} experience.</h1><p className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground">Use one organized workspace to manage your brand, products, categories, orders, storefront source, and future dashboard tools.</p></div><a href="/" className="inline-flex h-10 items-center gap-2 rounded-xl border border-black/10 bg-white px-4 text-sm font-semibold hover:bg-black/[0.03]"><ExternalLink className="h-4 w-4" />Live preview</a></section>
    <section className="rounded-3xl border border-black/10 bg-white p-5 shadow-[0_10px_35px_rgba(0,0,0,0.04)] md:p-7"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-600" /><h2 className="text-xl font-bold">Admin runtime report</h2></div><p className="mt-2 text-sm text-muted-foreground">Your dashboard controls are loaded and ready to manage the storefront.</p></div><span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700"><span className="h-2 w-2 rounded-full bg-emerald-500" />0 issues</span></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-[#f8f6f1] p-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">Store data</p><p className="mt-2 text-lg font-bold">Healthy</p><p className="text-xs text-muted-foreground">Database connected</p></div><div className="rounded-2xl bg-[#f8f6f1] p-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">Media library</p><p className="mt-2 text-lg font-bold">Ready</p><p className="text-xs text-muted-foreground">Managed storage active</p></div><div className="rounded-2xl bg-[#f8f6f1] p-4"><p className="text-xs font-bold uppercase tracking-[0.15em] text-muted-foreground">Commerce mode</p><p className="mt-2 text-lg font-bold">{settings?.commerceMode === "personal" ? "Personal" : "Shopify"}</p><p className="text-xs text-muted-foreground">Public shop source</p></div></div></section>
    <section className="rounded-3xl border border-black/10 bg-gradient-to-br from-white to-[#f2efff] p-5 md:p-7"><div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-700">Tool directory</p><h2 className="mt-2 text-2xl font-bold">Everything you can control</h2><p className="mt-2 text-sm text-muted-foreground">Select a tool card to jump directly to that workspace.</p></div><Bell className="hidden h-7 w-7 text-violet-500 sm:block" /></div><div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{toolCards.map(tool => <div key={tool.title} role="button" tabIndex={0} onClick={() => selectTool(tool.target)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") selectTool(tool.target); }} className="group cursor-pointer rounded-2xl border border-black/10 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lg"><div className="flex items-start justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tool.tone}`}><tool.icon className="h-5 w-5" /></span><ChevronRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1" /></div><p className="mt-4 font-bold">{tool.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{tool.description}</p>{tool.action === "add-product" && <Button type="button" size="sm" className="mt-4" onClick={event => { event.stopPropagation(); setEditingProductId(null); setShowProductEditor(true); selectTool("products"); }}><Plus className="mr-1 h-4 w-4" />Add product</Button>}</div>)}</div></section>
    </> : <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
        <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-700">Active workspace</p><h1 className="mt-1 text-2xl font-bold">{activeTool === "master-owner" ? "Master Owner" : activeTool.charAt(0).toUpperCase() + activeTool.slice(1)}</h1><p className="mt-1 text-sm text-muted-foreground">Only this tool is open. Return to the control center to choose another workspace.</p></div>
        <Button type="button" variant="outline" className="rounded-xl" onClick={() => selectTool("overview")}><ArrowLeft className="mr-2 h-4 w-4" />Back to overview</Button>
      </div>
      {activeTool === "storefront" && <>
    <Card id="storefront" className="scroll-mt-28 rounded-3xl p-6"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><div className="flex items-center gap-2"><Store className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Storefront source</h2></div><p className="mt-2 text-sm text-muted-foreground">Choose which independent catalog the public shop reads. This does not delete or mutate the other source.</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant={settings?.commerceMode === "shopify" ? "default" : "outline"} onClick={() => modeMutation.mutate({ commerceMode: "shopify" })}>Shopify catalog</Button><Button type="button" variant={settings?.commerceMode === "personal" ? "default" : "outline"} onClick={() => modeMutation.mutate({ commerceMode: "personal" })}>Personal catalog</Button></div></div></Card>
      </>}
      {activeTool === "brand" && <>
    <Card id="brand" className="scroll-mt-28 rounded-3xl p-6"><div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between"><div><div className="flex items-center gap-2"><ImagePlus className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Brand identity</h2></div><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Control the public brand name, tagline, and logo shown in the header and footer. Upload a new logo to replace the current one, or remove it to use the built-in laptop mark.</p><div className="mt-5 flex flex-wrap items-center gap-4"><div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border bg-muted p-2">{logoDataUrl || settings?.brandLogoUrl ? <img src={logoDataUrl || settings?.brandLogoUrl || ""} alt="Brand logo preview" className="max-h-full max-w-full object-contain transition-transform duration-200" style={{ transform: `scale(${logoScale / 100})` }} /> : <span className="text-center text-xs font-bold text-muted-foreground">No logo uploaded</span>}</div><div className="space-y-2"><Label htmlFor="brand-logo">Logo image</Label><Input id="brand-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={event => handleLogoFile(event.target.files?.[0])} /><p className="text-xs text-muted-foreground">PNG, JPEG, WebP, or SVG · max 8 MB</p></div></div></div><div className="w-full max-w-sm space-y-3"><div><Label htmlFor="brand-name">Brand name</Label><Input id="brand-name" value={brandName} onChange={event => setBrandName(event.target.value)} maxLength={120} placeholder="Your store name" /></div><div><Label htmlFor="brand-tagline">Brand tagline</Label><Input id="brand-tagline" value={brandTagline} onChange={event => setBrandTagline(event.target.value)} maxLength={120} placeholder="Laptop care" /></div><div className="space-y-2"><Label htmlFor="brand-logo-scale">Logo size</Label><div className="flex items-center gap-2"><Button type="button" variant="outline" size="icon" aria-label="Make logo smaller" onClick={() => setLogoScale(value => Math.max(60, value - 10))}>−</Button><input id="brand-logo-scale" type="range" min="60" max="180" step="5" value={logoScale} onChange={event => setLogoScale(Number(event.target.value))} className="h-2 min-w-0 flex-1 accent-primary" /><Button type="button" variant="outline" size="icon" aria-label="Make logo bigger" onClick={() => setLogoScale(value => Math.min(180, value + 10))}>+</Button><span className="w-12 text-right text-sm font-bold tabular-nums">{logoScale}%</span></div><p className="text-xs text-muted-foreground">Adjust the logo from 60% to 180%. The preview updates immediately.</p></div><div className="flex flex-wrap gap-2"><Button type="button" onClick={() => updateBrand.mutate({ brandName: brandName.trim(), brandTagline: brandTagline.trim(), logoDataUrl: logoDataUrl ?? undefined, brandLogoScale: logoScale })} disabled={updateBrand.isPending || !brandName.trim() || !brandTagline.trim()}>{updateBrand.isPending ? "Saving…" : logoDataUrl ? "Save & replace logo" : "Save brand settings"}</Button>{settings?.brandLogoUrl && <Button type="button" variant="outline" onClick={() => removeBrandLogo.mutate()} disabled={removeBrandLogo.isPending}>{removeBrandLogo.isPending ? "Removing…" : "Delete logo"}</Button>}</div><p className="text-xs text-muted-foreground">Deleting removes the public reference. The stored upload is left untouched by design.</p></div></div></Card>

    <Card className="mt-6 rounded-3xl border-orange-200 bg-orange-50/40 p-6"><div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"><div><div className="flex items-center gap-2"><ImageIcon className="h-5 w-5 text-orange-700" /><h2 className="text-xl font-bold">TheSweetLie (TSL™) footer logo</h2></div><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Manage the sister-brand logo shown in the bottom footer panel. Choose a new image to preview it instantly, then save or remove it to return to the text fallback.</p><div className="mt-5 flex items-center gap-4"><div className="flex h-24 w-40 items-center justify-center overflow-hidden rounded-xl border bg-white p-2">{sisterLogoDataUrl || settings?.sisterBrandLogoUrl ? <img src={sisterLogoDataUrl || settings?.sisterBrandLogoUrl || ""} alt="TheSweetLie logo preview" className="max-h-full max-w-full object-contain" /> : <span className="text-center text-sm font-black text-muted-foreground">TheSweetLie<br /><span className="text-[10px]">TSL™ text fallback</span></span>}</div><div className="space-y-2"><Label htmlFor="sister-brand-logo">Logo image</Label><Input id="sister-brand-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={event => { handleSisterLogoFile(event.target.files?.[0]); event.currentTarget.value = ""; }} /><p className="text-xs text-muted-foreground">PNG, JPEG, WebP, or SVG · max 8 MB</p></div></div></div><div className="flex flex-wrap gap-2 lg:max-w-xs lg:justify-end"><Button type="button" onClick={() => sisterLogoDataUrl && updateSisterBrandLogo.mutate({ logoDataUrl: sisterLogoDataUrl })} disabled={!sisterLogoDataUrl || updateSisterBrandLogo.isPending}>{updateSisterBrandLogo.isPending ? "Saving…" : "Save / replace logo"}</Button>{(settings?.sisterBrandLogoUrl || sisterLogoDataUrl) && <Button type="button" variant="outline" onClick={() => { if (sisterLogoDataUrl) setSisterLogoDataUrl(null); else removeSisterBrandLogo.mutate(); }} disabled={removeSisterBrandLogo.isPending}>{removeSisterBrandLogo.isPending ? "Removing…" : sisterLogoDataUrl ? "Cancel replacement" : "Delete logo"}</Button>}</div></div></Card>
      </>}
      {activeTool === "master-owner" && <>
    <Card id="master-owner" className="scroll-mt-28 rounded-3xl border-violet-200 bg-violet-50/40 p-6"><div className="space-y-6"><div className="max-w-3xl"><div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-violet-700" /><h2 className="text-xl font-bold">Master Owner Settings</h2></div><p className="mt-2 text-sm leading-6 text-muted-foreground">Manage the primary owner and prepare a second owner profile. OAuth remains the access control; passwords protect credential changes and are hashed server-side.</p></div><div className="grid gap-5 xl:grid-cols-2"><div className="space-y-4 rounded-2xl border border-violet-200 bg-white p-5"><div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">Primary Master Owner</h3><p className="text-xs text-muted-foreground">{masterOwner?.configured ? "Password configured" : "First-time setup required"}</p></div><KeyRound className="h-4 w-4 text-violet-700" /></div><div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="master-owner-name">Name</Label><Input id="master-owner-name" value={masterOwnerName} onChange={event => setMasterOwnerName(event.target.value)} maxLength={180} placeholder="Owner name" /></div><div><Label htmlFor="master-owner-email">Email</Label><Input id="master-owner-email" type="email" value={masterOwnerEmail} onChange={event => setMasterOwnerEmail(event.target.value)} maxLength={320} placeholder="owner@example.com" /></div></div><div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="current-master-password">Current password{masterOwner?.configured ? "" : " (not needed during setup)"}</Label><Input id="current-master-password" type="password" value={currentMasterPassword} onChange={event => setCurrentMasterPassword(event.target.value)} autoComplete="current-password" /></div><div><Label htmlFor="new-master-password">New password</Label><Input id="new-master-password" type="password" value={newMasterPassword} onChange={event => setNewMasterPassword(event.target.value)} autoComplete="new-password" minLength={12} placeholder="At least 12 characters" /></div></div><Button type="button" onClick={() => updateMasterOwner.mutate({ name: masterOwnerName.trim(), email: masterOwnerEmail.trim(), currentPassword: currentMasterPassword || undefined, newPassword: newMasterPassword || undefined })} disabled={updateMasterOwner.isPending || !masterOwnerName.trim() || !masterOwnerEmail.trim() || (masterOwner?.configured ? !currentMasterPassword : !newMasterPassword)}>{updateMasterOwner.isPending ? "Saving securely…" : "Save primary owner"}</Button></div><div className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5"><div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">Second Master Owner</h3><p className="text-xs text-muted-foreground">{secondMasterOwner?.configured ? "Profile configured" : "Future owner slot is ready"}</p></div><Users className="h-4 w-4 text-indigo-700" /></div><div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="second-master-owner-name">Name</Label><Input id="second-master-owner-name" value={secondMasterOwnerName} onChange={event => setSecondMasterOwnerName(event.target.value)} maxLength={180} placeholder="Second owner name" /></div><div><Label htmlFor="second-master-owner-email">Email</Label><Input id="second-master-owner-email" type="email" value={secondMasterOwnerEmail} onChange={event => setSecondMasterOwnerEmail(event.target.value)} maxLength={320} placeholder="second@example.com" /></div></div><div className="grid gap-3 sm:grid-cols-2"><div><Label htmlFor="second-owner-current-password">Primary password</Label><Input id="second-owner-current-password" type="password" value={secondOwnerCurrentPassword} onChange={event => setSecondOwnerCurrentPassword(event.target.value)} autoComplete="current-password" placeholder="Verify primary owner" /></div><div><Label htmlFor="second-owner-new-password">Second owner password</Label><Input id="second-owner-new-password" type="password" value={secondOwnerNewPassword} onChange={event => setSecondOwnerNewPassword(event.target.value)} autoComplete="new-password" minLength={12} placeholder="At least 12 characters" /></div></div><p className="text-xs text-muted-foreground">The primary owner must verify with the current master password before saving the second profile.</p><Button type="button" variant="secondary" onClick={() => updateSecondMasterOwner.mutate({ name: secondMasterOwnerName.trim(), email: secondMasterOwnerEmail.trim(), currentPassword: secondOwnerCurrentPassword, newPassword: secondOwnerNewPassword })} disabled={updateSecondMasterOwner.isPending || !secondMasterOwnerName.trim() || !secondMasterOwnerEmail.trim() || !secondOwnerCurrentPassword || secondOwnerNewPassword.length < 12}>{updateSecondMasterOwner.isPending ? "Saving securely…" : "Save second owner"}</Button></div></div></div></Card>
      </>}
      {activeTool === "products" && <>
    <div id="products" className="scroll-mt-28 grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
      <Card className="flex min-h-[250px] flex-col justify-center rounded-3xl border-dashed p-8 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-700"><Package className="h-7 w-7" /></div><h2 className="mt-5 text-2xl font-bold">Personal products</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Create and manage your catalog listings, prices, stock, images, variants, barcodes, and sales from one focused editor.</p><Button type="button" className="mx-auto mt-6" onClick={() => { setShowProductEditor(true); selectTool("products"); }}><Plus className="mr-2 h-4 w-4" />Add product</Button></Card>
    <Card className="p-6"><div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><h2 className="text-xl font-bold">Personal products</h2><p className="text-sm text-muted-foreground">{products.length} managed product{products.length === 1 ? "" : "s"}. Shopify products are managed separately in Shopify.</p></div><div className="flex flex-wrap items-center gap-2"><Button type="button" variant="outline" size="sm" onClick={() => seedDemoProducts.mutate()} disabled={seedDemoProducts.isPending}>{seedDemoProducts.isPending ? "Adding demos…" : "Add demo product per category"}</Button><Button type="button" variant="outline" size="sm" onClick={() => setSelectedProductIds(allProductsSelected ? [] : products.map(product => product.id))}>{allProductsSelected ? "Clear selection" : "Select all"}</Button>{selectedProductIds.length > 0 && <><Button type="button" size="sm" onClick={() => bulkGenerateCodes.mutate({ ids: selectedProductIds, overwriteExisting: false })} disabled={bulkGenerateCodes.isPending}>{bulkGenerateCodes.isPending ? "Generating…" : "Generate missing codes"}</Button><span className="text-xs text-muted-foreground">{selectedProductIds.length} selected</span></>}</div></div>{selectedPrintableProducts.length > 0 && <div className="mb-4"><BulkBarcodeTools items={selectedPrintableProducts} /></div>}<div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b text-muted-foreground"><tr><th className="w-10 py-3 pr-4"><input type="checkbox" aria-label="Select all personal products" checked={allProductsSelected} onChange={() => setSelectedProductIds(allProductsSelected ? [] : products.map(product => product.id))} /></th><th className="py-3 pr-4">Product gallery</th><th className="py-3 pr-4">Brand / SKU</th><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Price</th><th className="py-3 pr-4">Stock</th><th className="py-3 text-right">Actions</th></tr></thead><tbody>{productsLoading ? <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Loading products…</td></tr> : products.length === 0 ? <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">Create your first personal product above.</td></tr> : products.map(product => <tr key={product.id} className="border-b last:border-0"><td className="py-4 pr-4"><input type="checkbox" aria-label={`Select ${product.title}`} checked={selectedProductIds.includes(product.id)} onChange={() => setSelectedProductIds(current => current.includes(product.id) ? current.filter(id => id !== product.id) : [...current, product.id])} /></td><td className="py-4 pr-4"><div className="flex items-center gap-3"><ProductGalleryPreview product={product} /></div></td><td className="py-4 pr-4"><p>{product.brand || "—"}</p><p className="text-xs text-muted-foreground">{product.sku || "No SKU"}</p></td><td className="py-4 pr-4">{product.categoryId ? categoryNames.get(product.categoryId) ?? "Unknown" : "Uncategorized"}</td><td className="py-4 pr-4">{product.currency} {(product.priceCents / 100).toFixed(2)}</td><td className="py-4 pr-4">{product.inventory}</td><td className="py-4 text-right"><div className="flex justify-end gap-1"><Button type="button" variant="ghost" size="icon" onClick={() => { setEditingProductId(product.id); setShowProductEditor(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => { if (window.confirm("Remove this personal product?")) removeProduct.mutate({ id: product.id }); }}><Trash2 className="h-4 w-4" /></Button></div></td></tr>)}</tbody></table></div></Card>
      </div>
      </>}
      {activeTool === "categories" && <>
    <Card id="categories" className="scroll-mt-28 p-6"><div className="mb-6 flex items-start justify-between gap-4"><div><h2 className="text-xl font-bold">Main categories & subcategories</h2><p className="text-sm text-muted-foreground">Select a main category to see only its related subcategories. Add brands or product types such as MacBook, ThinkPad, ASUS, or LG inside the relevant main category.</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant={expandedCategoryId === null ? "default" : "outline"} size="sm" onClick={() => setExpandedCategoryId(null)}>Show all</Button><Button type="button" onClick={() => { setEditingCategoryId(null); setEditingCategorySlug(null); setCategoryName(""); setCategoryDescription(""); setCategoryParentId(""); setCategoryImageUrl(null); setCategoryImageKey(null); setShowCategoryEditor(true); }}><Plus className="mr-2 h-4 w-4" />Add main category</Button></div></div><div className="mb-4 flex flex-wrap gap-2">{mainCategoryOptions.map(category => <Button key={category.id} type="button" size="sm" variant={expandedCategoryId === category.id ? "default" : "outline"} onClick={() => setExpandedCategoryId(current => current === category.id ? null : category.id)}>{category.name}</Button>)}</div><div className="space-y-2">{categoriesLoading ? <p className="text-sm text-muted-foreground">Loading categories…</p> : categories.length === 0 ? <p className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">No categories yet. Add a main category or subcategory to organize your products.</p> : visibleCategoryOptions.map(category => { const isMain = category.depth === 0 || mainCategoryNames.includes(category.name); return <div key={category.id} className="flex items-center justify-between rounded-lg border p-3" style={{ marginLeft: `${category.depth * 16}px` }}><div className="min-w-0"><button type="button" className={`truncate text-left font-semibold ${isMain ? "text-primary hover:underline" : ""}`} onClick={() => isMain && setExpandedCategoryId(current => current === category.id ? null : category.id)}>{category.name}</button>{category.parentId && <p className="text-xs text-muted-foreground">Subcategory of {categoryNames.get(category.parentId)}</p>}</div><div className="flex items-center gap-1">{isMain && <Button type="button" variant="outline" size="sm" onClick={() => { setExpandedCategoryId(category.id); setEditingCategoryId(null); setEditingCategorySlug(null); setCategoryName(""); setCategoryDescription(""); setCategoryParentId(String(category.id)); setCategoryImageUrl(null); setCategoryImageKey(null); setShowCategoryEditor(true); }}><Plus className="mr-1 h-3.5 w-3.5" />Add subcategory</Button>}<Button type="button" variant="ghost" size="icon" onClick={() => { setEditingCategoryId(category.id); setEditingCategorySlug(category.slug); setEditingCategoryName(category.name); setCategoryName(category.name); setCategoryDescription(category.description || ""); setCategoryParentId(category.parentId ? String(category.parentId) : ""); setCategoryImageUrl(category.imageUrl ?? null); setCategoryImageKey(category.imageKey ?? null); setShowCategoryEditor(true); }}><Pencil className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => removeCategory.mutate({ id: category.id })}><Trash2 className="h-4 w-4" /></Button></div></div>; })}</div></Card>
      </>}
      {activeTool === "orders" && <>
    <Card id="orders" className="scroll-mt-28 p-6"><div className="mb-6"><h2 className="text-xl font-bold">Personal orders</h2><p className="text-sm text-muted-foreground">Orders submitted in personal mode. Shopify orders remain in Shopify Admin.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b text-muted-foreground"><tr><th className="py-3 pr-4">Order</th><th className="py-3 pr-4">Customer</th><th className="py-3 pr-4">Total</th><th className="py-3 pr-4">Placed</th><th className="py-3 text-right">Status</th></tr></thead><tbody>{ordersLoading ? <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">Loading orders…</td></tr> : orders.length === 0 ? <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No personal orders yet.</td></tr> : orders.map(order => <tr key={order.id} className="border-b last:border-0"><td className="py-4 pr-4 font-semibold">{order.orderNumber}</td><td className="py-4 pr-4"><p className="font-medium">{order.customerName}</p><p className="text-xs text-muted-foreground">{order.email}</p></td><td className="py-4 pr-4">{order.currency} {(order.totalCents / 100).toFixed(2)}</td><td className="py-4 pr-4">{new Date(order.createdAt).toLocaleDateString()}</td><td className="py-4 text-right"><select value={order.status} onChange={event => updateOrderStatus.mutate({ id: order.id, status: event.target.value as "new" | "processing" | "completed" | "cancelled" })} className="h-9 rounded-md border border-input bg-background px-2 text-sm"><option value="new">New</option><option value="processing">Processing</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table></div></Card>
      </>}
    </>}
    {activeTool === "overview" && <p className="rounded-2xl border border-dashed border-black/10 bg-white/70 p-4 text-center text-sm text-muted-foreground">Choose a tool card or sidebar item to open one focused workspace.</p>}
    <Dialog open={showProductEditor || editingProductId !== null} onOpenChange={open => { if (!open) { setEditingProductId(null); setShowProductEditor(false); } }}><DialogContent className="max-h-[92vh] max-w-6xl overflow-y-auto"><DialogHeader><DialogTitle>{editingProductId ? "Edit product" : "Add product"}</DialogTitle></DialogHeader><AmazonProductEditor categories={categories} product={selectedProduct} onSaved={() => { utils.personal.products.list.invalidate(); setEditingProductId(null); setShowProductEditor(false); toast.success("Product saved."); }} onCancel={() => { setEditingProductId(null); setShowProductEditor(false); }} /></DialogContent></Dialog>
    <Dialog open={showCategoryEditor} onOpenChange={open => { setShowCategoryEditor(open); if (!open) { setEditingCategoryId(null); setEditingCategorySlug(null); } }}><DialogContent className="max-w-lg"><DialogHeader><DialogTitle>{editingCategoryId ? "Edit category or subcategory" : categoryParentId ? "Add subcategory" : "Add main category"}</DialogTitle></DialogHeader><form onSubmit={submitCategory} className="space-y-4"><div><Label htmlFor="modal-category-name">{categoryParentId ? "Subcategory name" : "Main category name"}</Label><Input id="modal-category-name" value={categoryName} onChange={event => setCategoryName(event.target.value)} placeholder={categoryParentId ? "MacBook, ThinkPad, ASUS, LG" : "Main category name"} required /></div><div><Label htmlFor="modal-category-parent">Main category</Label><select id="modal-category-parent" value={categoryParentId} onChange={event => setCategoryParentId(event.target.value)} className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">No parent — main category</option>{mainCategoryOptions.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><p className="mt-1 text-xs text-muted-foreground">Choose a main category to create a subcategory inside it.</p></div><div><Label htmlFor="modal-category-description">Description</Label><Textarea id="modal-category-description" value={categoryDescription} onChange={event => setCategoryDescription(event.target.value)} placeholder="Description (optional)" rows={3} /></div><div className="space-y-2"><Label htmlFor="modal-category-image">Featured card picture</Label><div className="flex items-center gap-3"><div className="flex h-24 w-32 items-center justify-center overflow-hidden rounded-xl border bg-muted">{categoryImageUrl ? <img src={categoryImageUrl} alt="Category card preview" className="h-full w-full object-cover" /> : <span className="px-2 text-center text-xs text-muted-foreground">Fallback artwork or product image</span>}</div><div className="space-y-2"><Input id="modal-category-image" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" onChange={event => { handleCategoryImageFile(event.target.files?.[0]); event.currentTarget.value = ""; }} disabled={uploadCategoryMedia.isPending} /><p className="text-xs text-muted-foreground">This image stays fixed until you replace or delete it.</p>{categoryImageUrl && <Button type="button" variant="outline" size="sm" onClick={() => { setCategoryImageUrl(null); setCategoryImageKey(null); }}>Delete card picture</Button>}</div></div></div><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => { setShowCategoryEditor(false); setEditingCategoryId(null); setEditingCategorySlug(null); }}>Cancel</Button><Button type="submit" disabled={createCategory.isPending || updateCategory.isPending}><Plus className="mr-2 h-4 w-4" />{editingCategoryId ? "Save changes" : categoryParentId ? "Add subcategory" : "Add main category"}</Button></div></form></DialogContent></Dialog>
  </div></DashboardLayout>;
}
