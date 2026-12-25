import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { generateBarcodeValue, generateCatalogCode, isValidCatalogCode, normalizeCode } from "@/lib/barcode";
import { parseProductDraft, productDraftKey, serializeProductDraft } from "@/lib/product-draft";
import BarcodeTools from "@/components/BarcodeTools";
import { Bold, Heading2, ImagePlus, Italic, List, Loader2, Plus, RefreshCw, Save, Star, Trash2, Video, X } from "lucide-react";

export type CatalogMedia = { type: "image" | "video"; url: string; key?: string; alt?: string };
type Specification = { label: string; value: string };
type Variant = { sku?: string; title: string; attributes: Record<string, string>; priceCents: number; inventory: number; imageUrl?: string };
type Category = { id: number; name: string; parentId: number | null };
type Product = {
  id: number; title: string; titleBn?: string | null; titlePl?: string | null; handle: string; description: string | null; descriptionBn?: string | null; descriptionPl?: string | null; detailsJson?: string | null; brand: string | null; sku: string | null; barcode: string | null;
  priceCents: number; priceUsdCents?: number | null; priceBdtCents?: number | null; discountCents: number; currency: string; saleType?: string | null; saleValue?: number | null; saleStartsAt?: Date | string | null; saleEndsAt?: Date | string | null; imageUrl: string | null; galleryJson: string | null;
  categoryId: number | null; specificationsJson: string | null; variantsJson: string | null; sizesJson?: string | null; colorsJson?: string | null; variantInventoryJson?: string | null; ratingBps: number;
  inventory: number; available: number; warranty: string | null; seoTitle?: string | null; seoDescription?: string | null; seoKeywords?: string | null;
};

type Props = { categories: Category[]; product?: Product | null; onSaved: () => void; onCancel: () => void };

const parseJson = <T,>(value: string | null, fallback: T): T => { try { return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } };
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AmazonProductEditor({ categories, product, onSaved, onCancel }: Props) {
  const isEditing = Boolean(product);
  const [title, setTitle] = useState(product?.title ?? "");
  const [titleBn, setTitleBn] = useState(product?.titleBn ?? "");
  const [titlePl, setTitlePl] = useState(product?.titlePl ?? "");
  const [handle, setHandle] = useState(product?.handle ?? "");
  const [handleManuallyEdited, setHandleManuallyEdited] = useState(Boolean(product));
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [sku, setSku] = useState(product?.sku ?? "");
  const [barcode, setBarcode] = useState(product?.barcode ?? "");
  const [skuManuallyEdited, setSkuManuallyEdited] = useState(Boolean(product?.sku));
  const [barcodeManuallyEdited, setBarcodeManuallyEdited] = useState(Boolean(product?.barcode));
  const [description, setDescription] = useState(product?.description ?? "");
  const [descriptionBn, setDescriptionBn] = useState(product?.descriptionBn ?? "");
  const [descriptionPl, setDescriptionPl] = useState(product?.descriptionPl ?? "");
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(product?.seoDescription ?? "");
  const [seoKeywords, setSeoKeywords] = useState(product?.seoKeywords ?? "");
  const [details, setDetails] = useState<Record<string, string>>(() => parseJson<Record<string, string>>(product?.detailsJson ?? null, {}));
  const [price, setPrice] = useState(product ? (product.priceCents / 100).toFixed(2) : "");
  const [discount, setDiscount] = useState(product ? (product.discountCents / 100).toFixed(2) : "");
  const [currency, setCurrency] = useState(product?.currency ?? "BTD");
  const [priceUsd, setPriceUsd] = useState(product?.priceUsdCents != null ? String(product.priceUsdCents / 100) : "");
  const [priceBdt, setPriceBdt] = useState(product?.priceBdtCents != null ? String(product.priceBdtCents / 100) : "");
  const [saleType, setSaleType] = useState(product?.saleType ?? "");
  const [saleValue, setSaleValue] = useState(product?.saleValue != null ? String(product.saleValue / (product.saleType === "percent" ? 100 : 100)) : "");
  const [saleStartsAt, setSaleStartsAt] = useState(product?.saleStartsAt ? new Date(product.saleStartsAt).toISOString().slice(0, 16) : "");
  const [saleEndsAt, setSaleEndsAt] = useState(product?.saleEndsAt ? new Date(product.saleEndsAt).toISOString().slice(0, 16) : "");
  const [inventory, setInventory] = useState(String(product?.inventory ?? 0));
  const [categoryId, setCategoryId] = useState(product?.categoryId ? String(product.categoryId) : "");
  const [mainCategoryId, setMainCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [warranty, setWarranty] = useState(product?.warranty ?? "");
  const [available, setAvailable] = useState(Boolean(product?.available ?? 1));
  const [rating, setRating] = useState(product ? String(product.ratingBps / 100) : "");
  const [media, setMedia] = useState<CatalogMedia[]>(() => parseJson<CatalogMedia[]>(product?.galleryJson ?? null, product?.imageUrl ? [{ type: "image", url: product.imageUrl, alt: product.title }] : []));
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [specifications, setSpecifications] = useState<Specification[]>(() => parseJson(product?.specificationsJson ?? null, []));
  const [variants, setVariants] = useState<Variant[]>(() => parseJson(product?.variantsJson ?? null, []));
  const [sizes, setSizes] = useState<string[]>(() => parseJson<string[]>(product?.sizesJson ?? null, []));
  const [colors, setColors] = useState<string[]>(() => parseJson<string[]>(product?.colorsJson ?? null, []));
  const [variantInventory, setVariantInventory] = useState<Array<{ size: string; color: string; inventory: number; sku?: string }>>(() => parseJson(product?.variantInventoryJson ?? null, []));
  const [attributeDraft, setAttributeDraft] = useState("Color");
  const draftKey = productDraftKey(product?.id);
  const [draftHydrated, setDraftHydrated] = useState(false);
  const [draftDisabled, setDraftDisabled] = useState(false);
  const generatedIdentity = useRef("");

  useEffect(() => {
    if (media.length && !media[featuredIndex]) setFeaturedIndex(0);
  }, [media, featuredIndex]);

  useEffect(() => {
    if (!draftHydrated || !categories.length) return;
    const selected = categories.find(category => String(category.id) === categoryId);
    if (!selected) { setMainCategoryId(""); setSubcategoryId(""); return; }
    const root = selected.parentId ? categories.find(category => category.id === selected.parentId) : selected;
    setMainCategoryId(root ? String(root.id) : "");
    setSubcategoryId(selected.parentId ? String(selected.id) : "");
  }, [categories, categoryId, draftHydrated]);

  useEffect(() => {
    const saved = parseProductDraft(localStorage.getItem(draftKey));
    if (!saved) { setDraftHydrated(true); return; }
    try {
      if (typeof saved.title === "string") setTitle(saved.title);
      if (typeof saved.titleBn === "string") setTitleBn(saved.titleBn);
      if (typeof saved.titlePl === "string") setTitlePl(saved.titlePl);
      if (typeof saved.handle === "string") setHandle(saved.handle);
      if (typeof saved.brand === "string") setBrand(saved.brand);
      if (typeof saved.sku === "string") { setSku(saved.sku); setSkuManuallyEdited(true); }
      if (typeof saved.barcode === "string") { setBarcode(saved.barcode); setBarcodeManuallyEdited(true); }
      if (typeof saved.description === "string") setDescription(saved.description);
      if (typeof saved.descriptionBn === "string") setDescriptionBn(saved.descriptionBn);
      if (typeof saved.descriptionPl === "string") setDescriptionPl(saved.descriptionPl);
      if (typeof saved.seoTitle === "string") setSeoTitle(saved.seoTitle);
      if (typeof saved.seoDescription === "string") setSeoDescription(saved.seoDescription);
      if (typeof saved.seoKeywords === "string") setSeoKeywords(saved.seoKeywords);
      if (saved.details && typeof saved.details === "object") setDetails(saved.details as Record<string, string>);
      if (typeof saved.price === "string") setPrice(saved.price);
      if (typeof saved.priceUsd === "string") setPriceUsd(saved.priceUsd);
      if (typeof saved.priceBdt === "string") setPriceBdt(saved.priceBdt);
      if (typeof saved.discount === "string") setDiscount(saved.discount);
      if (typeof saved.currency === "string") setCurrency(saved.currency);
      if (typeof saved.saleType === "string") setSaleType(saved.saleType);
      if (typeof saved.saleValue === "string") setSaleValue(saved.saleValue);
      if (typeof saved.saleStartsAt === "string") setSaleStartsAt(saved.saleStartsAt);
      if (typeof saved.saleEndsAt === "string") setSaleEndsAt(saved.saleEndsAt);
      if (typeof saved.inventory === "string") setInventory(saved.inventory);
      if (typeof saved.categoryId === "string") setCategoryId(saved.categoryId);
      if (typeof saved.warranty === "string") setWarranty(saved.warranty);
      if (typeof saved.available === "boolean") setAvailable(saved.available);
      if (typeof saved.rating === "string") setRating(saved.rating);
      if (Array.isArray(saved.media)) setMedia(saved.media as CatalogMedia[]);
      if (typeof saved.featuredIndex === "number") setFeaturedIndex(saved.featuredIndex);
      if (Array.isArray(saved.specifications)) setSpecifications(saved.specifications as Specification[]);
      if (Array.isArray(saved.variants)) setVariants(saved.variants as Variant[]);
      if (Array.isArray(saved.sizes)) setSizes(saved.sizes.filter((value): value is string => typeof value === "string"));
      if (Array.isArray(saved.colors)) setColors(saved.colors.filter((value): value is string => typeof value === "string"));
      if (Array.isArray(saved.variantInventory)) setVariantInventory(saved.variantInventory as Array<{ size: string; color: string; inventory: number; sku?: string }>);
      toast.success("Draft restored.");
    } catch { localStorage.removeItem(draftKey); }
    setDraftHydrated(true);
  }, [draftKey]);

  useEffect(() => {
    if (!draftHydrated || draftDisabled) return;
    const draft = { title, titleBn, titlePl, handle, brand, sku, barcode, description, descriptionBn, descriptionPl, seoTitle, seoDescription, seoKeywords, details, price, priceUsd, priceBdt, discount, currency, saleType, saleValue, saleStartsAt, saleEndsAt, inventory, categoryId, warranty, available, rating, media, featuredIndex, specifications, variants, sizes, colors, variantInventory };
    const timer = window.setTimeout(() => localStorage.setItem(draftKey, serializeProductDraft(draft)), 350);
    return () => window.clearTimeout(timer);
  }, [draftHydrated, draftDisabled, draftKey, title, titleBn, titlePl, handle, brand, sku, barcode, description, descriptionBn, descriptionPl, seoTitle, seoDescription, seoKeywords, details, price, priceUsd, priceBdt, discount, currency, saleType, saleValue, saleStartsAt, saleEndsAt, inventory, categoryId, warranty, available, rating, media, featuredIndex, specifications, variants, sizes, colors, variantInventory]);

  useEffect(() => {
    if (!draftHydrated || isEditing || skuManuallyEdited || barcodeManuallyEdited) return;
    const hasProductDetails = title.trim().length >= 2 && Boolean(brand.trim() || description.trim() || price.trim() || categoryId);
    if (!hasProductDetails) {
      if (generatedIdentity.current) {
        setSku("");
        setBarcode("");
        generatedIdentity.current = "";
      }
      return;
    }
    const selectedCategory = categories.find(category => String(category.id) === categoryId);
    const identity = `${title.trim()}|${brand.trim()}|${categoryId}`;
    if (generatedIdentity.current === identity) return;
    const generatedSku = generateCatalogCode(selectedCategory?.name, new Date(), undefined, title);
    const generatedBarcode = generateBarcodeValue(selectedCategory?.name, new Date(), undefined, title);
    setSku(generatedSku);
    setBarcode(generatedBarcode);
    generatedIdentity.current = identity;
  }, [draftHydrated, title, brand, description, price, categoryId, categories, isEditing, skuManuallyEdited, barcodeManuallyEdited]);

  const mainCategoryOrder = ["Accessories & Peripherals", "Chargers & Power", "Displays & Batteries", "Laptops & Notebooks", "RAM & SSD Storage", "Repair Service Parts"];
  const mainCategories = useMemo(() => {
    return categories.filter(category => category.parentId === null && mainCategoryOrder.includes(category.name)).sort((a, b) => {
      const aIndex = mainCategoryOrder.indexOf(a.name);
      const bIndex = mainCategoryOrder.indexOf(b.name);
      return aIndex - bIndex;
    });
  }, [categories]);
  const subcategories = useMemo(() => categories.filter(category => category.parentId === (mainCategoryId ? Number(mainCategoryId) : -1)), [categories, mainCategoryId]);

  const uploadMedia = trpc.personal.media.upload.useMutation();
  const createProduct = trpc.personal.products.create.useMutation({ onSuccess: onSaved, onError: error => toast.error(error.message) });
  const updateProduct = trpc.personal.products.update.useMutation({ onSuccess: onSaved, onError: error => toast.error(error.message) });

  const regenerateCodes = () => {
    if (!title.trim()) { toast.error("Add a product name before regenerating codes."); return; }
    const selectedCategory = categories.find(category => String(category.id) === categoryId);
    setSku(generateCatalogCode(selectedCategory?.name, new Date(), undefined, title));
    setBarcode(generateBarcodeValue(selectedCategory?.name, new Date(), undefined, title));
    setSkuManuallyEdited(false);
    setBarcodeManuallyEdited(false);
    generatedIdentity.current = `${title.trim()}|${brand.trim()}|${categoryId}`;
    toast.success("New SKU and barcode generated. Review them before saving.");
  };

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) { toast.error(`${file.name} is not an image or video.`); continue; }
      if (file.size > 25 * 1024 * 1024) { toast.error(`${file.name} is larger than 25 MB.`); continue; }
      const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file); });
      try {
        const result = await uploadMedia.mutateAsync({ fileName: file.name, contentType: file.type as "image/jpeg", dataBase64: dataUrl.split(",")[1] ?? "" });
        setMedia(current => [...current, result]);
        toast.success(`${file.name} uploaded.`);
      } catch (error) { toast.error(error instanceof Error ? error.message : "Upload failed."); }
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedSku = sku ? normalizeCode(sku) : "";
    const toList = (value: string) => value.split(",").map(item => item.trim()).filter(Boolean);
    const saleValueNumber = saleValue ? Math.round(Number(saleValue) * (saleType === "percent" ? 100 : 100)) : null;
    const normalizedBarcode = barcode ? normalizeCode(barcode) : "";
    if ((normalizedSku && !isValidCatalogCode(normalizedSku)) || (normalizedBarcode && !isValidCatalogCode(normalizedBarcode))) { toast.error("SKU and barcode may use only letters, numbers, dots, underscores, and hyphens."); return; }
    const gallery = media.filter(Boolean);
    const featured = gallery[featuredIndex] ?? gallery[0];
    const data = {
      title, titleBn: titleBn || undefined, titlePl: titlePl || undefined, handle: handle || slugify(title), brand: brand || undefined, sku: normalizedSku || undefined, barcode: normalizedBarcode || undefined, autoGenerateCodes: false, description: description || undefined, descriptionBn: descriptionBn || undefined, descriptionPl: descriptionPl || undefined, seoTitle: seoTitle || undefined, seoDescription: seoDescription || undefined, seoKeywords: seoKeywords || undefined, details,
      priceCents: Math.round(Number(price || 0) * 100), priceUsdCents: priceUsd ? Math.round(Number(priceUsd) * 100) : null, priceBdtCents: priceBdt ? Math.round(Number(priceBdt) * 100) : null, discountCents: Math.round(Number(discount || 0) * 100), currency, saleType: saleType ? saleType as "percent" | "amount" : null, saleValue: saleValueNumber, saleStartsAt: saleStartsAt ? new Date(saleStartsAt).toISOString() : null, saleEndsAt: saleEndsAt ? new Date(saleEndsAt).toISOString() : null,
      imageUrl: featured?.type === "image" ? featured.url : (gallery.find(item => item.type === "image")?.url ?? ""), gallery,
      categoryId: categoryId ? Number(categoryId) : null, inventory: Math.max(0, Number(inventory || 0)), available,
      warranty: warranty || undefined, specifications: specifications.filter(item => item.label.trim() && item.value.trim()), variants, sizes: sizes.length ? sizes : toList((details.sizes ?? "") as string), colors: colors.length ? colors : toList((details.colors ?? "") as string), variantInventory,
      ratingBps: Math.round(Math.max(0, Math.min(5, Number(rating || 0))) * 100),
    };
    if (isEditing && product) updateProduct.mutate({ id: product.id, data }); else createProduct.mutate(data, { onSuccess: () => { localStorage.removeItem(draftKey); onSaved(); } });
  };

  const discardDraft = () => { localStorage.removeItem(draftKey); setDraftDisabled(true); if (!isEditing) { setTitle(""); setTitleBn(""); setTitlePl(""); setDescription(""); setDescriptionBn(""); setDescriptionPl(""); setHandle(""); setHandleManuallyEdited(false); setBrand(""); setSku(""); setBarcode(""); setPrice(""); setPriceUsd(""); setPriceBdt(""); setDiscount(""); setCurrency("BTD"); setSaleType(""); setSaleValue(""); setSaleStartsAt(""); setSaleEndsAt(""); setInventory("0"); setCategoryId(""); setWarranty(""); setRating(""); setMedia([]); setSpecifications([]); setVariants([]); setSizes([]); setColors([]); setVariantInventory([]); } toast.success("Draft discarded."); };
  const setDetail = (key: string, value: string) => setDetails(current => ({ ...current, [key]: value }));
  const csvValue = (items: string[]) => items.join(",");
  const parseCsv = (value: string) => value.split(",").map(item => item.trim()).filter(Boolean);
  const addSpecification = () => setSpecifications(items => [...items, { label: "", value: "" }]);
  const addVariant = () => setVariants(items => [...items, { title: "New variant", attributes: { [attributeDraft || "Option"]: "" }, priceCents: Math.round(Number(price || 0) * 100), inventory: 0 }]);

  return <Card className="p-6">
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Catalog builder</p><h2 className="mt-1 text-2xl font-bold">{isEditing ? "Edit personal product" : "Add Product"}</h2><p className="mt-1 text-sm text-muted-foreground">Create a complete Personal catalog listing. Barcode values are generated automatically and remain editable.</p></div>{isEditing && <Button type="button" variant="ghost" onClick={onCancel}><X className="mr-2 h-4 w-4" />Cancel</Button>}</div>
    <div className="mb-6 rounded-2xl border border-sky-200 bg-sky-50 p-5"><p className="text-lg font-bold text-sky-950">Draft saved automatically</p><p className="mt-1 text-sm text-sky-800">Your product fields, variants, barcode details, and uploaded media stay here when you leave or rearrange the product form.</p>{isEditing && <p className="mt-2 text-xs text-sky-700">Discarding clears the saved edit draft; the current fields remain visible until you close and reopen the editor.</p>}<Button type="button" variant="outline" className="mt-4" onClick={discardDraft}>Discard draft</Button></div>
    <form onSubmit={submit} className="space-y-7">
      <section className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2"><div className="sm:col-span-2"><Label htmlFor="product-title">Name (English) *</Label><Input id="product-title" placeholder="Product name" value={title} onChange={event => { const value = event.target.value; setTitle(value); if (!handleManuallyEdited) setHandle(slugify(value)); }} required /></div><div><Label htmlFor="product-title-bn">Name (Bengali)</Label><Input id="product-title-bn" value={titleBn} onChange={event => setTitleBn(event.target.value)} /></div><div><Label htmlFor="product-title-pl">Name (Polish)</Label><Input id="product-title-pl" value={titlePl} onChange={event => setTitlePl(event.target.value)} /></div><div><Label htmlFor="product-brand">Brand</Label><Input id="product-brand" value={brand} onChange={event => setBrand(event.target.value)} placeholder="Lenovo" /></div><div><div className="flex items-center justify-between gap-2"><Label htmlFor="product-sku">SKU</Label><Button type="button" variant="ghost" size="sm" onClick={regenerateCodes} className="h-7 px-2 text-xs"><RefreshCw className="mr-1 h-3.5 w-3.5" />Regenerate</Button></div><Input id="product-sku" value={sku} onChange={event => { setSkuManuallyEdited(true); setSku(event.target.value); }} placeholder="Fill product details to generate" /><p className="mt-1 text-xs text-muted-foreground">Generated from the product name; editable.</p></div><div><Label htmlFor="product-barcode">Barcode value</Label><Input id="product-barcode" value={barcode} onChange={event => { setBarcodeManuallyEdited(true); setBarcode(event.target.value); }} placeholder="Fill product details to generate" /><p className="mt-1 text-xs text-muted-foreground">Name-based Code 128 value; editable before save.</p></div><div className="sm:col-span-2"><Button type="button" variant="outline" size="sm" onClick={regenerateCodes}><RefreshCw className="mr-2 h-4 w-4" />Regenerate SKU & barcode</Button></div><div><Label htmlFor="product-handle">URL handle</Label><Input id="product-handle" value={handle} onChange={event => { setHandleManuallyEdited(true); setHandle(slugify(event.target.value)); }} required /><p className="mt-1 text-xs text-muted-foreground">Generated from the product name. Duplicate handles are automatically suffixed.</p></div><select id="product-category" value={categoryId} onChange={event => setCategoryId(event.target.value)} aria-hidden="true" tabIndex={-1} className="hidden"><option value="">Uncategorized</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><div className="sm:col-span-2 grid gap-4 sm:grid-cols-2"><div><Label htmlFor="product-main-category">Main Category *</Label><select id="product-main-category" value={mainCategoryId} onChange={event => { const value = event.target.value; setMainCategoryId(value); setSubcategoryId(""); setCategoryId(value); }} className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Choose one of the six main categories</option>{mainCategories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><p className="mt-1 text-xs text-muted-foreground">Choose the primary storefront category first.</p></div><div><Label htmlFor="product-subcategory">Subcategory</Label><select id="product-subcategory" value={subcategoryId} disabled={!mainCategoryId || subcategories.length === 0} onChange={event => { const value = event.target.value; setSubcategoryId(value); setCategoryId(value || mainCategoryId); }} className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">{mainCategoryId ? (subcategories.length ? "Choose a subcategory (optional)" : "No subcategories yet") : "Select a main category first"}</option>{subcategories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select><p className="mt-1 text-xs text-muted-foreground">Examples: Laptop, Lenovo, MacBook, or another product type.</p></div></div></section>
      <BarcodeTools value={barcode ? normalizeCode(barcode) : ""} title={title || "Personal product"} sku={sku ? normalizeCode(sku) : null} />
      <section className="grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2"><div><Label htmlFor="product-price-usd">Price USD ($) *</Label><Input id="product-price-usd" type="number" min="0" step="0.01" placeholder="29.99" value={priceUsd} onChange={event => setPriceUsd(event.target.value)} /></div><div><Label htmlFor="product-inventory">Stock</Label><Input id="product-inventory" type="number" min="0" value={inventory} onChange={event => setInventory(event.target.value)} required /></div><div><Label htmlFor="product-price">Price BTD (৳)</Label><Input id="product-price" type="number" min="0" step="0.01" value={price} onChange={event => setPrice(event.target.value)} required /></div><div><Label htmlFor="product-price-bdt">Price BDT (৳)</Label><Input id="product-price-bdt" type="number" min="0" step="0.01" placeholder="3200" value={priceBdt} onChange={event => setPriceBdt(event.target.value)} /></div><div><Label htmlFor="product-currency">Primary currency</Label><Input id="product-currency" maxLength={3} value={currency} onChange={event => setCurrency(event.target.value.toUpperCase())} required /></div><div><Label htmlFor="product-discount">Legacy discount amount</Label><Input id="product-discount" type="number" min="0" step="0.01" value={discount} onChange={event => setDiscount(event.target.value)} placeholder="0.00" /></div></section>
      <section className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5"><div className="mb-4"><p className="text-lg font-bold">Per-product sale control</p><p className="text-sm text-muted-foreground">Set, schedule, preview, or remove the discount for this product.</p></div><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="sale-type">Discount type</Label><select id="sale-type" value={saleType} onChange={event => setSaleType(event.target.value)} className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">No discount</option><option value="percent">Percentage</option><option value="amount">Fixed amount</option></select></div><div><Label htmlFor="sale-value">Discount value {saleType === "percent" ? "(%)" : ""}</Label><Input id="sale-value" type="number" min="0" step="0.01" value={saleValue} onChange={event => setSaleValue(event.target.value)} disabled={!saleType} placeholder="10" /></div><div><Label htmlFor="sale-starts">Discount starts (optional)</Label><Input id="sale-starts" type="datetime-local" value={saleStartsAt} onChange={event => setSaleStartsAt(event.target.value)} disabled={!saleType} /></div><div><Label htmlFor="sale-ends">Discount ends (optional)</Label><Input id="sale-ends" type="datetime-local" value={saleEndsAt} onChange={event => setSaleEndsAt(event.target.value)} disabled={!saleType} /></div></div><div className="mt-4 rounded-xl border border-rose-200 bg-background p-4"><p className="font-semibold">Storefront preview</p>{saleType && Number(saleValue) > 0 ? <p className="mt-1 text-sm text-muted-foreground">Reduced price preview: {saleType === "percent" ? `${Math.max(0, Number(price) * (1 - Number(saleValue) / 100)).toFixed(2)} ${currency}` : `${Math.max(0, Number(price) - Number(saleValue)).toFixed(2)} ${currency}`}</p> : <p className="mt-1 text-sm text-muted-foreground">No reduced price is shown until you select a discount type and value.</p>}</div></section>
      <section className="space-y-4 rounded-2xl border bg-card p-5"><div><Label htmlFor="product-description-bn">Description (Bengali)</Label><Textarea id="product-description-bn" value={descriptionBn} onChange={event => setDescriptionBn(event.target.value)} placeholder="পণ্যের বিবরণ..." rows={3} /></div><div><Label htmlFor="product-description-pl">Description (Polish)</Label><Textarea id="product-description-pl" value={descriptionPl} onChange={event => setDescriptionPl(event.target.value)} placeholder="Opis produktu..." rows={3} /></div><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="detail-model">Model / part number</Label><Input id="detail-model" value={details.model ?? ""} onChange={event => setDetail("model", event.target.value)} placeholder="ThinkPad T14 Gen 4" /></div><div><Label htmlFor="detail-processor">Processor / chipset</Label><Input id="detail-processor" value={details.processor ?? ""} onChange={event => setDetail("processor", event.target.value)} placeholder="Intel Core i7" /></div><div><Label htmlFor="detail-memory">RAM / memory</Label><Input id="detail-memory" value={details.memory ?? ""} onChange={event => setDetail("memory", event.target.value)} placeholder="16 GB DDR5" /></div><div><Label htmlFor="detail-storage">Storage</Label><Input id="detail-storage" value={details.storage ?? ""} onChange={event => setDetail("storage", event.target.value)} placeholder="512 GB SSD" /></div><div><Label htmlFor="detail-display">Display / dimensions</Label><Input id="detail-display" value={details.display ?? ""} onChange={event => setDetail("display", event.target.value)} placeholder="14 inch FHD" /></div><div><Label htmlFor="detail-accessories">Included accessories</Label><Input id="detail-accessories" value={details.accessories ?? ""} onChange={event => setDetail("accessories", event.target.value)} placeholder="Charger, manual, warranty card" /></div></div><div><Label htmlFor="detail-care">Care instructions</Label><Textarea id="detail-care" value={details.careInstructions ?? ""} onChange={event => setDetail("careInstructions", event.target.value)} placeholder="One instruction per line, for example: keep away from moisture." rows={3} /></div></section>
      <section className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5"><div><p className="text-lg font-bold">Product SEO</p><p className="text-sm text-muted-foreground">Write the Google title, description, and comma-separated search keywords for this product.</p></div><div><Label htmlFor="product-seo-title">SEO title</Label><Input id="product-seo-title" value={seoTitle} onChange={event => setSeoTitle(event.target.value)} maxLength={180} placeholder="Lenovo ThinkPad laptop repair and genuine parts" /><p className="mt-1 text-xs text-muted-foreground">Recommended: 50–60 characters.</p></div><div><Label htmlFor="product-seo-description">SEO description</Label><Textarea id="product-seo-description" value={seoDescription} onChange={event => setSeoDescription(event.target.value)} maxLength={320} rows={3} placeholder="A clear, useful summary that can appear in Google results." /></div><div><Label htmlFor="product-seo-keywords">Product keywords</Label><Textarea id="product-seo-keywords" value={seoKeywords} onChange={event => setSeoKeywords(event.target.value)} rows={2} placeholder="thinkpad charger, lenovo laptop parts, laptop repair feni" /><p className="mt-1 text-xs text-muted-foreground">Separate phrases with commas. Use real customer searches; avoid repeating the same phrase.</p></div></section>
      <section><div className="mb-2 flex items-center justify-between"><Label htmlFor="product-description">Description (English)</Label><span className="text-xs text-muted-foreground">Formatting is saved with the listing</span></div><div className="overflow-hidden rounded-md border border-input"><div className="flex flex-wrap gap-1 border-b bg-muted/40 p-2"><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Bold" onClick={() => document.execCommand("bold")}><Bold className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Italic" onClick={() => document.execCommand("italic")}><Italic className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Heading" onClick={() => document.execCommand("formatBlock", false, "h3")}><Heading2 className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Bullet list" onClick={() => document.execCommand("insertUnorderedList")}><List className="h-4 w-4" /></Button></div><div id="product-description" contentEditable suppressContentEditableWarning onInput={event => setDescription(event.currentTarget.innerHTML)} dangerouslySetInnerHTML={{ __html: description }} className="min-h-36 p-4 text-sm outline-none [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc" data-placeholder="Describe the product, use cases, included accessories, and condition…" /></div></section>
      <section><div className="mb-3 flex items-center justify-between"><div><Label>Specifications table</Label><p className="text-xs text-muted-foreground">Add searchable facts such as RAM, storage, display, processor, or warranty.</p></div><Button type="button" variant="outline" size="sm" onClick={addSpecification}><Plus className="mr-1 h-4 w-4" />Add row</Button></div><div className="space-y-2">{specifications.map((item, index) => <div key={index} className="grid gap-2 sm:grid-cols-[0.8fr_1.2fr_auto]"><Input aria-label={`Specification name ${index + 1}`} value={item.label} onChange={event => setSpecifications(items => items.map((row, i) => i === index ? { ...row, label: event.target.value } : row))} placeholder="RAM" /><Input aria-label={`Specification value ${index + 1}`} value={item.value} onChange={event => setSpecifications(items => items.map((row, i) => i === index ? { ...row, value: event.target.value } : row))} placeholder="16 GB" /><Button type="button" variant="ghost" size="icon" onClick={() => setSpecifications(items => items.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}</div></section>
      <section className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/30 p-5"><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="product-sizes">Sizes / configurations (comma-separated)</Label><Input id="product-sizes" value={csvValue(sizes)} onChange={event => setSizes(parseCsv(event.target.value))} placeholder="8 GB,16 GB,32 GB" /></div><div><Label htmlFor="product-colors">Colors (comma-separated)</Label><Input id="product-colors" value={csvValue(colors)} onChange={event => setColors(parseCsv(event.target.value))} placeholder="Black,White,Navy" /></div></div><div className="flex items-center justify-between"><div><p className="text-lg font-bold">Variant inventory</p><p className="text-sm text-muted-foreground">Create one row for every size/configuration and color combination.</p></div><Button type="button" variant="outline" size="sm" onClick={() => setVariantInventory(items => [...items, { size: sizes[0] ?? "", color: colors[0] ?? "", inventory: 0 }])}><Plus className="mr-1 h-4 w-4" />Add row</Button></div><div className="space-y-2">{variantInventory.map((row, index) => <div key={index} className="grid gap-2 rounded-xl border bg-background p-3 sm:grid-cols-[1fr_1fr_0.7fr_1fr_auto]"><Input value={row.size} onChange={event => setVariantInventory(items => items.map((item, i) => i === index ? { ...item, size: event.target.value } : item))} placeholder="16 GB" /><Input value={row.color} onChange={event => setVariantInventory(items => items.map((item, i) => i === index ? { ...item, color: event.target.value } : item))} placeholder="Black" /><Input type="number" min="0" value={row.inventory} onChange={event => setVariantInventory(items => items.map((item, i) => i === index ? { ...item, inventory: Number(event.target.value) } : item))} placeholder="Stock" /><Input value={row.sku ?? ""} onChange={event => setVariantInventory(items => items.map((item, i) => i === index ? { ...item, sku: event.target.value } : item))} placeholder="Variant SKU" /><Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => setVariantInventory(items => items.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}{variantInventory.length === 0 && <p className="rounded-xl border border-dashed bg-background p-4 text-sm text-muted-foreground">No combination rows yet. Add rows for each sellable configuration.</p>}</div></section>
      <section><div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><Label>Variants & attributes</Label><p className="text-xs text-muted-foreground">Create combinations for RAM, storage, color, warranty, and other options.</p></div><div className="flex gap-2"><Input value={attributeDraft} onChange={event => setAttributeDraft(event.target.value)} className="w-28" placeholder="RAM" /><Button type="button" variant="outline" size="sm" onClick={addVariant}><Plus className="mr-1 h-4 w-4" />Add variant</Button></div></div><div className="space-y-3">{variants.map((variant, index) => <div key={index} className="rounded-lg border p-3"><div className="grid gap-2 sm:grid-cols-4"><Input value={variant.title} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, title: event.target.value } : row))} placeholder="16 GB / 512 GB" /><Input value={variant.sku ?? ""} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, sku: event.target.value } : row))} placeholder="Variant SKU" /><Input type="number" min="0" value={variant.inventory} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, inventory: Number(event.target.value) } : row))} placeholder="Stock" /><Button type="button" variant="ghost" className="text-destructive" onClick={() => setVariants(items => items.filter((_, i) => i !== index))}><Trash2 className="mr-2 h-4 w-4" />Remove</Button></div><div className="mt-2 flex flex-wrap gap-2">{Object.entries(variant.attributes).map(([key, value]) => <Input key={key} aria-label={`${key} attribute`} value={value} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, attributes: { ...row.attributes, [key]: event.target.value } } : row))} placeholder={`${key} value`} className="w-36" />)}</div></div>)}{variants.length === 0 && <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No variants yet. Add one to offer RAM, storage, color, or warranty choices.</p>}</div></section>
      <section><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><Label>Photos and videos</Label><p className="text-xs text-muted-foreground">Upload multiple photos and videos. For the best storefront card display, use a portrait image sized <strong className="font-semibold text-foreground">1000 × 1450 pixels</strong>.</p></div><label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold hover:bg-muted"><ImagePlus className="h-4 w-4" />Add media<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple className="hidden" onChange={event => { void addFiles(event.target.files); event.currentTarget.value = ""; }} /></label></div>{uploadMedia.isPending && <p className="mb-3 flex items-center gap-2 text-sm text-primary"><Loader2 className="h-4 w-4 animate-spin" />Uploading media…</p>}<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{media.map((item, index) => <div key={`${item.url}-${index}`} className={`relative overflow-hidden rounded-lg border-2 ${index === featuredIndex ? "border-primary" : "border-transparent"}`}><div className="aspect-square bg-muted">{item.type === "video" ? <video src={item.url} className="h-full w-full object-cover" muted /> : <img src={item.url} alt={item.alt ?? title} className="h-full w-full object-cover" />}</div>{item.type === "video" && <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-slate-950/85 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-white"><Video className="h-3 w-3" />Video</div>}<div className="absolute right-2 top-2 flex gap-1"><Button type="button" size="icon" variant="secondary" className="h-7 w-7" onClick={() => setMedia(items => items.filter((_, i) => i !== index))}><Trash2 className="h-3 w-3" /></Button></div><button type="button" onClick={() => setFeaturedIndex(index)} className="w-full bg-background/95 px-2 py-2 text-left text-xs font-semibold">{index === featuredIndex ? "Featured media" : "Set as featured image"}</button></div>)}</div>{media.length === 0 && <div className="rounded-lg border border-dashed p-7 text-center text-sm text-muted-foreground"><ImagePlus className="mx-auto mb-2 h-7 w-7" />No media uploaded yet.</div>}</section>
      <section className="grid gap-4 sm:grid-cols-3"><div><Label htmlFor="product-warranty">Warranty</Label><Input id="product-warranty" value={warranty} onChange={event => setWarranty(event.target.value)} placeholder="24 months" /></div><div><Label htmlFor="product-rating">Rating (only real rating data)</Label><div className="relative"><Star className="absolute left-3 top-3 h-4 w-4 text-amber-500" /><Input id="product-rating" type="number" min="0" max="5" step="0.1" value={rating} onChange={event => setRating(event.target.value)} className="pl-9" placeholder="0.0" /></div></div><label className="flex items-center gap-2 self-end pb-2 text-sm font-medium"><input type="checkbox" checked={available} onChange={event => setAvailable(event.target.checked)} />Visible and available</label></section>
      <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending || uploadMedia.isPending} className="w-full bg-accent text-accent-foreground hover:bg-accent/90"><Save className="mr-2 h-4 w-4" />{isEditing ? "Save product" : "Create product"}</Button>
    </form>
  </Card>;
}
