import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { ImagePlus, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);
const FALLBACK_LOGO = "/manus-storage/arman-logo_396ef978.png";
const FALLBACK_TITLE = "THESWEETLIE - Laptop Service & Repair in Bangladesh";

type Settings = {
  brandLogoUrl: string | null;
  brandLogoAlt: string | null;
  brandLogoVisible: number;
  siteTitle: string | null;
  faviconUrl: string | null;
  appIcon192Url: string | null;
  appIcon512Url: string | null;
};
type AssetType = "favicon" | "appIcon192" | "appIcon512";

type Props = { settings?: Settings };

function optimizeImage(file: File, maxSize: number) {
  return new Promise<{ dataBase64: string; contentType: "image/png" | "image/svg+xml" }>((resolve, reject) => {
    if (file.type === "image/svg+xml") {
      const reader = new FileReader();
      reader.onload = () => resolve({ dataBase64: String(reader.result ?? "").split(",", 2)[1] ?? "", contentType: "image/svg+xml" });
      reader.onerror = () => reject(new Error("The image could not be read."));
      reader.readAsDataURL(file);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) return reject(new Error("Image processing is unavailable in this browser."));
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve({ dataBase64: canvas.toDataURL("image/png", 0.9).split(",", 2)[1] ?? "", contentType: "image/png" });
      };
      image.onerror = () => reject(new Error("The image could not be decoded."));
      image.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

export default function BrandLogoManager({ settings }: Props) {
  const utils = trpc.useUtils();
  const [alt, setAlt] = useState(settings?.brandLogoAlt ?? "TSL logo");
  const [visible, setVisible] = useState(settings?.brandLogoVisible !== 0);
  const [siteTitle, setSiteTitle] = useState(settings?.siteTitle ?? FALLBACK_TITLE);

  useEffect(() => {
    setAlt(settings?.brandLogoAlt ?? "TSL logo");
    setVisible(settings?.brandLogoVisible !== 0);
    setSiteTitle(settings?.siteTitle ?? FALLBACK_TITLE);
  }, [settings?.brandLogoAlt, settings?.brandLogoVisible, settings?.siteTitle]);

  const refresh = () => utils.personal.settings.get.invalidate();
  const uploadLogo = trpc.personal.settings.brandLogo.upload.useMutation({ onSuccess: () => { refresh(); toast.success("Brand logo uploaded and published."); }, onError: error => toast.error(error.message) });
  const updateLogo = trpc.personal.settings.brandLogo.update.useMutation({ onSuccess: () => { refresh(); toast.success("Brand logo settings saved."); }, onError: error => toast.error(error.message) });
  const removeLogo = trpc.personal.settings.brandLogo.remove.useMutation({ onSuccess: () => { refresh(); setAlt("TSL logo"); setVisible(false); toast.success("Brand logo removed from the storefront."); }, onError: error => toast.error(error.message) });
  const updateBranding = trpc.personal.settings.branding.update.useMutation({ onSuccess: () => { refresh(); toast.success("Site title saved."); }, onError: error => toast.error(error.message) });
  const uploadAsset = trpc.personal.settings.branding.upload.useMutation({ onSuccess: () => { refresh(); toast.success("Branding asset uploaded and optimized."); }, onError: error => toast.error(error.message) });

  const currentLogo = settings?.brandLogoUrl || FALLBACK_LOGO;
  const hasUploadedLogo = Boolean(settings?.brandLogoUrl);

  const handleLogoFile = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.has(file.type)) return toast.error("Choose a JPG, PNG, WEBP, GIF, or SVG logo file.");
    if (file.size > 8 * 1024 * 1024) return toast.error("Logo files must be smaller than 8 MB.");
    const reader = new FileReader();
    reader.onload = () => uploadLogo.mutate({ fileName: file.name, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "image/svg+xml", dataBase64: String(reader.result ?? "").split(",", 2)[1] ?? "", alt: alt.trim() || "TSL logo" });
    reader.onerror = () => toast.error("The logo could not be read. Please try again.");
    reader.readAsDataURL(file);
  };

  const handleAssetFile = async (assetType: AssetType, file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.has(file.type)) return toast.error("Choose a JPG, PNG, WEBP, GIF, or SVG image.");
    if (file.size > 8 * 1024 * 1024) return toast.error("Icon files must be smaller than 8 MB.");
    try {
      const optimized = await optimizeImage(file, assetType === "favicon" ? 64 : assetType === "appIcon192" ? 192 : 512);
      uploadAsset.mutate({ assetType, fileName: `${assetType}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`, ...optimized });
    } catch (error) { toast.error(error instanceof Error ? error.message : "The image could not be processed."); }
  };

  const assetButton = (assetType: AssetType, label: string, currentUrl: string | null) => <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border bg-background/70 p-3 transition hover:border-primary"><span className="min-w-0"><span className="block text-sm font-semibold">{label}</span><span className="block text-xs text-muted-foreground">{currentUrl ? "Custom asset active" : "Using the default asset"}</span></span><span className="shrink-0 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"><Upload className="mr-1 inline h-3.5 w-3.5" />Upload / replace<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" className="sr-only" onChange={event => { handleAssetFile(assetType, event.target.files?.[0]); event.currentTarget.value = ""; }} /></span></label>;

  return <Card id="branding" className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/[0.06] via-background to-accent/[0.06] p-6">
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between"><div><div className="mb-2 flex items-center gap-2 text-primary"><ImagePlus className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[0.18em]">Branding & theme options</span></div><h2 className="text-2xl font-bold">Control your site identity</h2><p className="mt-2 max-w-3xl text-sm text-muted-foreground">Change the title, browser icon, installable app icons, and storefront logo from this dashboard. Uploaded raster images are resized and converted to optimized PNG files automatically.</p></div><div className="rounded-full border bg-background/80 px-3 py-1 text-xs font-semibold text-primary">{hasUploadedLogo ? "Custom logo active" : "Default logo active"}</div></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]"><div className="flex min-h-[150px] items-center justify-center rounded-xl border border-dashed bg-white p-5">{visible ? <img src={currentLogo} alt={settings?.brandLogoAlt || "TSL logo preview"} className="max-h-28 max-w-full object-contain" /> : <span className="text-2xl font-black tracking-[0.18em] text-primary">TSL</span>}</div><div className="space-y-5">
      <div className="space-y-2"><Label htmlFor="site-title">Site title</Label><Input id="site-title" value={siteTitle} onChange={event => setSiteTitle(event.target.value)} maxLength={255} placeholder={FALLBACK_TITLE} /><p className="text-xs text-muted-foreground">Updates the browser tab title, Open Graph site name, and Twitter title.</p></div>
      <div className="flex flex-col gap-3">{assetButton("favicon", "Site favicon (browser tab)", settings?.faviconUrl ?? null)}{assetButton("appIcon192", "App icon 192 × 192", settings?.appIcon192Url ?? null)}{assetButton("appIcon512", "App icon 512 × 512", settings?.appIcon512Url ?? null)}</div>
      <div className="space-y-2"><Label htmlFor="brand-logo-alt">Logo description</Label><Input id="brand-logo-alt" value={alt} onChange={event => setAlt(event.target.value)} maxLength={255} placeholder="TSL logo" /></div>
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border bg-background/70 p-3"><input type="checkbox" checked={visible} onChange={event => setVisible(event.target.checked)} className="mt-1 h-4 w-4 accent-primary" /><span><span className="block text-sm font-semibold">Show logo everywhere</span><span className="block text-xs text-muted-foreground">When hidden, the storefront uses the text brand treatment.</span></span></label>
      <div className="flex flex-wrap gap-2"><label className="inline-flex cursor-pointer items-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"><Upload className="mr-2 h-4 w-4" />{uploadLogo.isPending ? "Uploading…" : hasUploadedLogo ? "Replace logo" : "Upload logo"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" className="sr-only" onChange={event => { handleLogoFile(event.target.files?.[0]); event.currentTarget.value = ""; }} disabled={uploadLogo.isPending} /></label><Button type="button" variant="outline" onClick={() => { updateLogo.mutate({ alt: alt.trim() || "TSL logo", visible }); updateBranding.mutate({ siteTitle: siteTitle.trim() || FALLBACK_TITLE }); }} disabled={updateLogo.isPending || updateBranding.isPending}><Save className="mr-2 h-4 w-4" />Save settings</Button>{hasUploadedLogo && <Button type="button" variant="outline" className="text-destructive hover:text-destructive" onClick={() => { if (window.confirm("Remove the uploaded brand logo? The text brand treatment will be used instead.")) removeLogo.mutate(); }} disabled={removeLogo.isPending}><Trash2 className="mr-2 h-4 w-4" />Remove logo</Button>}<Button type="button" variant="ghost" onClick={() => { setAlt("TSL logo"); setVisible(true); setSiteTitle(FALLBACK_TITLE); }}><RotateCcw className="mr-2 h-4 w-4" />Reset fields</Button></div>
    </div></div>
  </Card>;
}
