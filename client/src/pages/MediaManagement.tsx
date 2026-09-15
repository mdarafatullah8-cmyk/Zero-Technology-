import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ImagePlus, Library, Loader2, Upload, Video } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type LibraryItem = { url: string; key?: string; type: "image" | "video"; name: string; source: string };
const RECENT_KEY = "arman-media-library-recent";
type ProductMedia = { url: string; key?: string; alt?: string; type?: "image" | "video" };

function readAsBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file."));
    reader.readAsDataURL(file);
  });
}

export default function MediaManagement() {
  const [recent, setRecent] = useState<LibraryItem[]>(() => {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as LibraryItem[]; } catch { return []; }
  });
  const productsQuery = trpc.personal.products.list.useQuery(undefined, { staleTime: 30_000 });
  const settingsQuery = trpc.personal.settings.get.useQuery(undefined, { staleTime: 30_000 });
  const uploadMedia = trpc.personal.media.upload.useMutation({
    onSuccess: uploaded => {
      const item: LibraryItem = { url: uploaded.url, key: uploaded.key, type: uploaded.type, name: uploaded.alt ?? "uploaded-media", source: "Media library" };
      setRecent(current => [item, ...current].slice(0, 100));
      toast.success(`${item.name} uploaded to the shared media library.`);
    },
    onError: error => toast.error(error.message),
  });

  useEffect(() => { localStorage.setItem(RECENT_KEY, JSON.stringify(recent)); }, [recent]);

  const productItems = useMemo<LibraryItem[]>(() => (productsQuery.data ?? []).flatMap(product => {
    let gallery: ProductMedia[] = [];
    try { gallery = JSON.parse(product.galleryJson ?? "[]") as ProductMedia[]; } catch { gallery = []; }
    if (!gallery.length && product.imageUrl) gallery = [{ url: product.imageUrl, type: "image", alt: product.title }];
    return gallery.filter(image => image.url).map(image => ({ url: image.url, key: image.key, type: image.type === "video" ? "video" as const : "image" as const, name: image.alt || product.title, source: product.title }));
  }), [productsQuery.data]);
  const brandItems = useMemo<LibraryItem[]>(() => settingsQuery.data?.brandLogoUrl ? [{ url: settingsQuery.data.brandLogoUrl, key: settingsQuery.data.brandLogoKey ?? undefined, type: "image", name: "Brand logo", source: "Brand settings" }] : [], [settingsQuery.data]);
  const items = useMemo(() => [...recent, ...brandItems, ...productItems].filter((item, index, all) => all.findIndex(candidate => candidate.url === item.url) === index), [recent, brandItems, productItems]);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) { toast.error(`${file.name} is not a supported image or video.`); continue; }
      if (file.size > 20 * 1024 * 1024) { toast.error(`${file.name} is larger than the 20 MB limit.`); continue; }
      try { await uploadMedia.mutateAsync({ fileName: file.name, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "video/mp4" | "video/webm" | "video/quicktime", dataBase64: await readAsBase64(file) }); } catch { /* mutation displays the error */ }
    }
  };

  const images = items.filter(item => item.type === "image");
  const videos = items.filter(item => item.type === "video");

  return <DashboardLayout><div className="mx-auto max-w-[1200px] space-y-8"><header><p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-700">Content workspace</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Media management</h1><p className="mt-3 max-w-3xl text-muted-foreground">All brand, product, homepage, and video uploads use one managed storage folder: <code className="rounded bg-muted px-1.5 py-0.5 text-xs">media-library/</code>. Product images uploaded from the product editor appear here automatically.</p></header><Card className="rounded-3xl border-dashed p-8 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-700"><Upload className="h-7 w-7" /></div><h2 className="mt-5 text-2xl font-bold">Upload to shared library</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Upload reusable images or short videos here, then use the product editor or content workspaces to connect them to listings.</p><label className="mt-6 inline-flex cursor-pointer items-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Upload className="mr-2 h-4 w-4" />Choose files<input type="file" multiple accept="image/*,video/*" className="hidden" onChange={event => { void handleFiles(event.target.files); event.currentTarget.value = ""; }} /></label>{uploadMedia.isPending && <p className="mt-4 flex items-center justify-center gap-2 text-sm text-primary"><Loader2 className="h-4 w-4 animate-spin" />Uploading to media-library…</p>}</Card><section className="grid gap-4 sm:grid-cols-3"><Card className="rounded-3xl p-5"><Library className="h-5 w-5 text-sky-700" /><p className="mt-5 text-sm text-muted-foreground">Library items</p><p className="mt-1 text-3xl font-bold">{items.length}</p></Card><Card className="rounded-3xl p-5"><ImagePlus className="h-5 w-5 text-emerald-700" /><p className="mt-5 text-sm text-muted-foreground">Images</p><p className="mt-1 text-3xl font-bold">{images.length}</p></Card><Card className="rounded-3xl p-5"><Video className="h-5 w-5 text-violet-700" /><p className="mt-5 text-sm text-muted-foreground">Videos</p><p className="mt-1 text-3xl font-bold">{videos.length}</p></Card></section><Card className="rounded-3xl p-6"><div className="flex items-center justify-between gap-4"><div><h2 className="text-xl font-bold">Shared media library</h2><p className="mt-1 text-sm text-muted-foreground">Includes recent uploads, the active brand logo, and media already attached to products.</p></div><Button type="button" variant="outline" onClick={() => { void productsQuery.refetch(); void settingsQuery.refetch(); }}>Refresh</Button></div><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{items.length === 0 ? <div className="col-span-full rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Your uploaded media will appear here.</div> : items.map(item => <div key={item.url} className="overflow-hidden rounded-2xl border"><div className="flex aspect-square items-center justify-center bg-[#f8f6f1]">{item.type === "video" ? <video src={item.url} className="h-full w-full object-cover" muted controls /> : <img src={item.url} alt={item.name} className="h-full w-full object-cover" />}</div><div className="p-3"><p className="truncate text-sm font-semibold">{item.name}</p><p className="mt-1 truncate text-xs text-muted-foreground">{item.source}</p><p className="mt-1 truncate text-[10px] text-muted-foreground">{item.key ?? "managed media"}</p></div></div>)}</div></Card></div></DashboardLayout>;
}
