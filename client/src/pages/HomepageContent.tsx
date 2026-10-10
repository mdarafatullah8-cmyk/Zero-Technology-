import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImagePlus, LayoutTemplate, Loader2, Save, Sparkles, Trash2, Upload, Video } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

function readAsBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = typeof reader.result === "string" ? reader.result.split(",")[1] : "";
      value ? resolve(value) : reject(new Error("Could not read this file."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read this file."));
    reader.readAsDataURL(file);
  });
}

function HeroMediaPreview({ url, type, name }: { url?: string | null; type?: string | null; name?: string | null }) {
  if (!url) return <div className="flex h-full min-h-56 items-center justify-center rounded-2xl bg-[#102044] text-6xl">💻</div>;
  if (type === "video") return <video src={url} className="h-full min-h-56 w-full rounded-2xl object-cover" autoPlay muted loop playsInline controls aria-label={name ?? "Homepage hero video"} />;
  return <img src={url} alt={name ?? "Homepage hero media"} className="h-full min-h-56 w-full rounded-2xl object-cover" />;
}

export default function HomepageContent() {
  const utils = trpc.useUtils();
  const settingsQuery = trpc.personal.settings.get.useQuery();
  const uploadMedia = trpc.personal.media.upload.useMutation();
  const setHeroMedia = trpc.personal.settings.setHeroMedia.useMutation({
    onSuccess: () => { void utils.personal.settings.get.invalidate(); toast.success("Homepage hero media saved."); },
    onError: error => toast.error(error.message),
  });
  const removeHeroMedia = trpc.personal.settings.removeHeroMedia.useMutation({
    onSuccess: () => { void utils.personal.settings.get.invalidate(); toast.success("Homepage hero media removed."); },
    onError: error => toast.error(error.message),
  });
  const [headline, setHeadline] = useState("Expert laptop repair & genuine accessories");
  const [subheadline, setSubheadline] = useState("Fast, reliable service with certified technicians and same-day support.");
  const [selectedFileName, setSelectedFileName] = useState("");

  useEffect(() => {
    if (settingsQuery.data?.brandName) setHeadline(`Expert ${settingsQuery.data.brandName} repair & genuine accessories`);
  }, [settingsQuery.data?.brandName]);

  const handleHeroFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) { toast.error("Choose an image, GIF, or video file."); return; }
    if (file.size > 20 * 1024 * 1024) { toast.error("Hero media must be smaller than 20 MB."); return; }
    setSelectedFileName(file.name);
    try {
      const dataBase64 = await readAsBase64(file);
      const uploaded = await uploadMedia.mutateAsync({ fileName: file.name, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "image/svg+xml" | "video/mp4" | "video/webm" | "video/quicktime", dataBase64 });
      await setHeroMedia.mutateAsync({ url: uploaded.url, key: uploaded.key, type: uploaded.type, name: file.name });
      setSelectedFileName("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Hero media upload failed.");
    }
  };

  const settings = settingsQuery.data;
  const mediaBusy = uploadMedia.isPending || setHeroMedia.isPending;
  return <DashboardLayout><div className="mx-auto max-w-[1200px] space-y-8"><header><p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-700">Content workspace</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Homepage content</h1><p className="mt-3 max-w-3xl text-muted-foreground">Edit the hero copy and control the large visual shown beside it on the storefront. Upload a replacement anytime, including animated GIFs and videos.</p></header><div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]"><Card className="rounded-3xl p-6"><div className="flex items-center gap-2"><LayoutTemplate className="h-5 w-5 text-sky-700" /><h2 className="text-xl font-bold">Hero section</h2></div><p className="mt-2 text-sm text-muted-foreground">Update the message shoppers see when they arrive.</p><div className="mt-6 space-y-4"><div><Label htmlFor="homepage-headline">Headline</Label><Input id="homepage-headline" value={headline} onChange={event => setHeadline(event.target.value)} /></div><div><Label htmlFor="homepage-subheadline">Supporting copy</Label><textarea id="homepage-subheadline" value={subheadline} onChange={event => setSubheadline(event.target.value)} rows={4} className="mt-2 flex w-full rounded-xl border border-input bg-background px-3 py-3 text-sm" /></div><Button type="button" onClick={() => toast.success("Hero copy is ready for the next content update.")}><Save className="mr-2 h-4 w-4" />Save content</Button></div></Card><Card className="overflow-hidden rounded-3xl"><div className="bg-gradient-to-br from-[#e9edff] to-[#fff1e5] p-6"><div className="flex items-center gap-2 text-violet-700"><Sparkles className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[0.18em]">Live preview</span></div><h2 className="mt-8 text-3xl font-bold leading-tight">{headline}</h2><p className="mt-4 text-sm leading-6 text-muted-foreground">{subheadline}</p><div className="mt-8"><HeroMediaPreview url={settings?.homepageHeroMediaUrl} type={settings?.homepageHeroMediaType} name={settings?.homepageHeroMediaName} /></div></div></Card></div><Card className="rounded-3xl p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex items-center gap-2"><ImagePlus className="h-5 w-5 text-primary" /><h2 className="text-xl font-bold">Hero visual media</h2></div><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Upload a new picture, animated GIF, SVG, MP4, WebM, or QuickTime video. The new file replaces the current hero visual immediately after saving.</p></div><div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Video className="h-4 w-4" />Image + video supported</div></div><div className="mt-6 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center"><div className="overflow-hidden rounded-2xl border bg-[#102044] p-2"><HeroMediaPreview url={settings?.homepageHeroMediaUrl} type={settings?.homepageHeroMediaType} name={settings?.homepageHeroMediaName} /></div><div className="space-y-4"><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Upload className="h-4 w-4" />{mediaBusy ? "Uploading…" : "Upload new hero media"}<input type="file" className="hidden" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,video/mp4,video/webm,video/quicktime" onChange={event => { void handleHeroFile(event.target.files?.[0]); event.currentTarget.value = ""; }} disabled={mediaBusy} /></label>{selectedFileName && <p className="text-sm text-muted-foreground">Uploading: {selectedFileName}</p>}{settings?.homepageHeroMediaUrl ? <div className="rounded-xl border bg-muted/40 p-4"><p className="truncate text-sm font-semibold">{settings.homepageHeroMediaName ?? "Current hero media"}</p><p className="mt-1 text-xs uppercase text-muted-foreground">{settings.homepageHeroMediaType === "video" ? "Video" : "Image / GIF"}</p><Button type="button" variant="outline" className="mt-3 text-destructive" onClick={() => removeHeroMedia.mutate()} disabled={removeHeroMedia.isPending}><Trash2 className="mr-2 h-4 w-4" />{removeHeroMedia.isPending ? "Deleting…" : "Delete current media"}</Button></div> : <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No custom hero media is selected. The built-in laptop illustration is currently shown.</p>}<p className="text-xs text-muted-foreground">Maximum 20 MB. Stored in the shared <code>media-library/</code> folder so it remains available across storefront updates.</p></div></div></Card></div></DashboardLayout>;
}
