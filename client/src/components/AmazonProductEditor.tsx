import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { generateBarcodeValue, generateCatalogCode, isValidCatalogCode, normalizeCode } from "@/lib/barcode";
import BarcodeTools from "@/components/BarcodeTools";
import { Bold, Heading2, ImagePlus, Italic, List, Loader2, Plus, Save, Star, Trash2, Video, X } from "lucide-react";

export type CatalogMedia = { type: "image" | "video"; url: string; key?: string; alt?: string };
type Specification = { label: string; value: string };
type Variant = { sku?: string; title: string; attributes: Record<string, string>; priceCents: number; inventory: number; imageUrl?: string };
type Category = { id: number; name: string; parentId: number | null };
type Product = {
  id: number; title: string; handle: string; description: string | null; brand: string | null; sku: string | null; barcode: string | null;
  priceCents: number; discountCents: number; currency: string; imageUrl: string | null; galleryJson: string | null;
  categoryId: number | null; specificationsJson: string | null; variantsJson: string | null; ratingBps: number;
  inventory: number; available: number; warranty: string | null;
};

type Props = { categories: Category[]; product?: Product | null; onSaved: () => void; onCancel: () => void };

const parseJson = <T,>(value: string | null, fallback: T): T => { try { return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } };
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AmazonProductEditor({ categories, product, onSaved, onCancel }: Props) {
  const isEditing = Boolean(product);
  const [title, setTitle] = useState(product?.title ?? "");
  const [handle, setHandle] = useState(product?.handle ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [sku, setSku] = useState(product?.sku ?? "");
  const [barcode, setBarcode] = useState(product?.barcode ?? "");
  const [skuManuallyEdited, setSkuManuallyEdited] = useState(Boolean(product?.sku));
  const [barcodeManuallyEdited, setBarcodeManuallyEdited] = useState(Boolean(product?.barcode));
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? (product.priceCents / 100).toFixed(2) : "");
  const [discount, setDiscount] = useState(product ? (product.discountCents / 100).toFixed(2) : "");
  const [currency, setCurrency] = useState(product?.currency ?? "PLN");
  const [inventory, setInventory] = useState(String(product?.inventory ?? 0));
  const [categoryId, setCategoryId] = useState(product?.categoryId ? String(product.categoryId) : "");
  const [warranty, setWarranty] = useState(product?.warranty ?? "");
  const [available, setAvailable] = useState(Boolean(product?.available ?? 1));
  const [rating, setRating] = useState(product ? String(product.ratingBps / 100) : "");
  const [media, setMedia] = useState<CatalogMedia[]>(() => parseJson<CatalogMedia[]>(product?.galleryJson ?? null, product?.imageUrl ? [{ type: "image", url: product.imageUrl, alt: product.title }] : []));
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [specifications, setSpecifications] = useState<Specification[]>(() => parseJson(product?.specificationsJson ?? null, []));
  const [variants, setVariants] = useState<Variant[]>(() => parseJson(product?.variantsJson ?? null, []));
  const [attributeDraft, setAttributeDraft] = useState("Color");

  useEffect(() => {
    if (media.length && !media[featuredIndex]) setFeaturedIndex(0);
  }, [media, featuredIndex]);

  useEffect(() => {
    if (isEditing || skuManuallyEdited || barcodeManuallyEdited) return;
    const selectedCategory = categories.find(category => String(category.id) === categoryId);
    setSku(generateCatalogCode(selectedCategory?.name));
    setBarcode(generateBarcodeValue(selectedCategory?.name));
  }, [categoryId, categories, isEditing, skuManuallyEdited, barcodeManuallyEdited]);

  const categoryOptions = useMemo(() => {
    const byParent = new Map<number | null, Category[]>();
    categories.forEach(category => byParent.set(category.parentId, [...(byParent.get(category.parentId) ?? []), category]));
    const flatten = (parent: number | null, depth = 0): Array<Category & { depth: number }> => (byParent.get(parent) ?? []).flatMap(category => [{ ...category, depth }, ...flatten(category.id, depth + 1)]);
    return flatten(null);
  }, [categories]);

  const uploadMedia = trpc.personal.media.upload.useMutation();
  const createProduct = trpc.personal.products.create.useMutation({ onSuccess: onSaved, onError: error => toast.error(error.message) });
  const updateProduct = trpc.personal.products.update.useMutation({ onSuccess: onSaved, onError: error => toast.error(error.message) });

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
    const normalizedBarcode = barcode ? normalizeCode(barcode) : "";
    if ((normalizedSku && !isValidCatalogCode(normalizedSku)) || (normalizedBarcode && !isValidCatalogCode(normalizedBarcode))) { toast.error("SKU and barcode may use only letters, numbers, dots, underscores, and hyphens."); return; }
    const gallery = media.filter(Boolean);
    const featured = gallery[featuredIndex] ?? gallery[0];
    const data = {
      title, handle: handle || slugify(title), brand: brand || undefined, sku: normalizedSku || undefined, barcode: normalizedBarcode || undefined, autoGenerateCodes: !isEditing && !skuManuallyEdited && !barcodeManuallyEdited, description: description || undefined,
      priceCents: Math.round(Number(price || 0) * 100), discountCents: Math.round(Number(discount || 0) * 100), currency,
      imageUrl: featured?.type === "image" ? featured.url : (gallery.find(item => item.type === "image")?.url ?? ""), gallery,
      categoryId: categoryId ? Number(categoryId) : null, inventory: Math.max(0, Number(inventory || 0)), available,
      warranty: warranty || undefined, specifications: specifications.filter(item => item.label.trim() && item.value.trim()), variants,
      ratingBps: Math.round(Math.max(0, Math.min(5, Number(rating || 0))) * 100),
    };
    if (isEditing && product) updateProduct.mutate({ id: product.id, data }); else createProduct.mutate(data);
  };

  const addSpecification = () => setSpecifications(items => [...items, { label: "", value: "" }]);
  const addVariant = () => setVariants(items => [...items, { title: "New variant", attributes: { [attributeDraft || "Option"]: "" }, priceCents: Math.round(Number(price || 0) * 100), inventory: 0 }]);

  return <Card className="p-6">
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Catalog builder</p><h2 className="mt-1 text-2xl font-bold">{isEditing ? "Edit personal product" : "Add personal product"}</h2><p className="mt-1 text-sm text-muted-foreground">Amazon-style listing controls for the separate Personal catalog.</p></div>{isEditing && <Button type="button" variant="ghost" onClick={onCancel}><X className="mr-2 h-4 w-4" />Cancel</Button>}</div>
    <form onSubmit={submit} className="space-y-7">
      <section className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><Label htmlFor="product-title">Product title</Label><Input id="product-title" value={title} onChange={event => { setTitle(event.target.value); if (!handle) setHandle(slugify(event.target.value)); }} required /></div><div><Label htmlFor="product-brand">Brand</Label><Input id="product-brand" value={brand} onChange={event => setBrand(event.target.value)} placeholder="Lenovo" /></div><div><Label htmlFor="product-sku">SKU</Label><Input id="product-sku" value={sku} onChange={event => { setSkuManuallyEdited(true); setSku(event.target.value); }} placeholder="TSL-LAPTOP-1234-2026" /><p className="mt-1 text-xs text-muted-foreground">Auto-generated by category; editable.</p></div><div><Label htmlFor="product-barcode">Barcode value</Label><Input id="product-barcode" value={barcode} onChange={event => { setBarcodeManuallyEdited(true); setBarcode(event.target.value); }} placeholder="TSL-LAPTOP-1234-2026" /><p className="mt-1 text-xs text-muted-foreground">Code 128 value; editable before save.</p></div><div><Label htmlFor="product-handle">URL handle</Label><Input id="product-handle" value={handle} onChange={event => setHandle(slugify(event.target.value))} required /></div><div><Label htmlFor="product-category">Category / sub-category</Label><select id="product-category" value={categoryId} onChange={event => setCategoryId(event.target.value)} className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"><option value="">Uncategorized</option>{categoryOptions.map(category => <option key={category.id} value={category.id}>{"— ".repeat(category.depth)}{category.name}</option>)}</select></div></section>
      <BarcodeTools value={barcode ? normalizeCode(barcode) : ""} title={title || "Personal product"} sku={sku ? normalizeCode(sku) : null} />
      <section className="grid gap-4 sm:grid-cols-4"><div><Label htmlFor="product-price">Price</Label><Input id="product-price" type="number" min="0" step="0.01" value={price} onChange={event => setPrice(event.target.value)} required /></div><div><Label htmlFor="product-discount">Discount</Label><Input id="product-discount" type="number" min="0" step="0.01" value={discount} onChange={event => setDiscount(event.target.value)} placeholder="0.00" /></div><div><Label htmlFor="product-currency">Currency</Label><Input id="product-currency" maxLength={3} value={currency} onChange={event => setCurrency(event.target.value.toUpperCase())} required /></div><div><Label htmlFor="product-inventory">Inventory</Label><Input id="product-inventory" type="number" min="0" value={inventory} onChange={event => setInventory(event.target.value)} required /></div></section>
      <section><div className="mb-2 flex items-center justify-between"><Label htmlFor="product-description">Rich product description</Label><span className="text-xs text-muted-foreground">Formatting is saved with the listing</span></div><div className="overflow-hidden rounded-md border border-input"><div className="flex flex-wrap gap-1 border-b bg-muted/40 p-2"><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Bold" onClick={() => document.execCommand("bold")}><Bold className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Italic" onClick={() => document.execCommand("italic")}><Italic className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Heading" onClick={() => document.execCommand("formatBlock", false, "h3")}><Heading2 className="h-4 w-4" /></Button><Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label="Bullet list" onClick={() => document.execCommand("insertUnorderedList")}><List className="h-4 w-4" /></Button></div><div id="product-description" contentEditable suppressContentEditableWarning onInput={event => setDescription(event.currentTarget.innerHTML)} dangerouslySetInnerHTML={{ __html: description }} className="min-h-36 p-4 text-sm outline-none [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_li]:ml-5 [&_li]:list-disc" data-placeholder="Describe the product, use cases, included accessories, and condition…" /></div></section>
      <section><div className="mb-3 flex items-center justify-between"><div><Label>Specifications table</Label><p className="text-xs text-muted-foreground">Add searchable facts such as RAM, storage, display, processor, or warranty.</p></div><Button type="button" variant="outline" size="sm" onClick={addSpecification}><Plus className="mr-1 h-4 w-4" />Add row</Button></div><div className="space-y-2">{specifications.map((item, index) => <div key={index} className="grid gap-2 sm:grid-cols-[0.8fr_1.2fr_auto]"><Input aria-label={`Specification name ${index + 1}`} value={item.label} onChange={event => setSpecifications(items => items.map((row, i) => i === index ? { ...row, label: event.target.value } : row))} placeholder="RAM" /><Input aria-label={`Specification value ${index + 1}`} value={item.value} onChange={event => setSpecifications(items => items.map((row, i) => i === index ? { ...row, value: event.target.value } : row))} placeholder="16 GB" /><Button type="button" variant="ghost" size="icon" onClick={() => setSpecifications(items => items.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}</div></section>
      <section><div className="mb-3 flex flex-wrap items-end justify-between gap-3"><div><Label>Variants & attributes</Label><p className="text-xs text-muted-foreground">Create combinations for RAM, storage, color, warranty, and other options.</p></div><div className="flex gap-2"><Input value={attributeDraft} onChange={event => setAttributeDraft(event.target.value)} className="w-28" placeholder="RAM" /><Button type="button" variant="outline" size="sm" onClick={addVariant}><Plus className="mr-1 h-4 w-4" />Add variant</Button></div></div><div className="space-y-3">{variants.map((variant, index) => <div key={index} className="rounded-lg border p-3"><div className="grid gap-2 sm:grid-cols-4"><Input value={variant.title} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, title: event.target.value } : row))} placeholder="16 GB / 512 GB" /><Input value={variant.sku ?? ""} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, sku: event.target.value } : row))} placeholder="Variant SKU" /><Input type="number" min="0" value={variant.inventory} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, inventory: Number(event.target.value) } : row))} placeholder="Stock" /><Button type="button" variant="ghost" className="text-destructive" onClick={() => setVariants(items => items.filter((_, i) => i !== index))}><Trash2 className="mr-2 h-4 w-4" />Remove</Button></div><div className="mt-2 flex flex-wrap gap-2">{Object.entries(variant.attributes).map(([key, value]) => <Input key={key} aria-label={`${key} attribute`} value={value} onChange={event => setVariants(items => items.map((row, i) => i === index ? { ...row, attributes: { ...row.attributes, [key]: event.target.value } } : row))} placeholder={`${key} value`} className="w-36" />)}</div></div>)}{variants.length === 0 && <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No variants yet. Add one to offer RAM, storage, color, or warranty choices.</p>}</div></section>
      <section><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><Label>Photos and videos</Label><p className="text-xs text-muted-foreground">Upload multiple photos and videos. Select a featured image for the listing.</p></div><label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold hover:bg-muted"><ImagePlus className="h-4 w-4" />Add media<input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple className="hidden" onChange={event => { void addFiles(event.target.files); event.currentTarget.value = ""; }} /></label></div>{uploadMedia.isPending && <p className="mb-3 flex items-center gap-2 text-sm text-primary"><Loader2 className="h-4 w-4 animate-spin" />Uploading media…</p>}<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{media.map((item, index) => <div key={`${item.url}-${index}`} className={`relative overflow-hidden rounded-lg border-2 ${index === featuredIndex ? "border-primary" : "border-transparent"}`}><div className="aspect-square bg-muted">{item.type === "video" ? <video src={item.url} className="h-full w-full object-cover" muted /> : <img src={item.url} alt={item.alt ?? title} className="h-full w-full object-cover" />}</div>{item.type === "video" && <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-slate-950/85 px-2 py-1 text-[10px] font-black uppercase tracking-wider text-white"><Video className="h-3 w-3" />Video</div>}<div className="absolute right-2 top-2 flex gap-1"><Button type="button" size="icon" variant="secondary" className="h-7 w-7" onClick={() => setMedia(items => items.filter((_, i) => i !== index))}><Trash2 className="h-3 w-3" /></Button></div><button type="button" onClick={() => setFeaturedIndex(index)} className="w-full bg-background/95 px-2 py-2 text-left text-xs font-semibold">{index === featuredIndex ? "Featured media" : "Set as featured image"}</button></div>)}</div>{media.length === 0 && <div className="rounded-lg border border-dashed p-7 text-center text-sm text-muted-foreground"><ImagePlus className="mx-auto mb-2 h-7 w-7" />No media uploaded yet.</div>}</section>
      <section className="grid gap-4 sm:grid-cols-3"><div><Label htmlFor="product-warranty">Warranty</Label><Input id="product-warranty" value={warranty} onChange={event => setWarranty(event.target.value)} placeholder="24 months" /></div><div><Label htmlFor="product-rating">Rating (only real rating data)</Label><div className="relative"><Star className="absolute left-3 top-3 h-4 w-4 text-amber-500" /><Input id="product-rating" type="number" min="0" max="5" step="0.1" value={rating} onChange={event => setRating(event.target.value)} className="pl-9" placeholder="0.0" /></div></div><label className="flex items-center gap-2 self-end pb-2 text-sm font-medium"><input type="checkbox" checked={available} onChange={event => setAvailable(event.target.checked)} />Visible and available</label></section>
      <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending || uploadMedia.isPending} className="w-full bg-accent text-accent-foreground hover:bg-accent/90"><Save className="mr-2 h-4 w-4" />{isEditing ? "Save product" : "Create product"}</Button>
    </form>
  </Card>;
}
