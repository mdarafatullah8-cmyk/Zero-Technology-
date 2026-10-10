import { useEffect } from "react";
import { trpc } from "@/lib/trpc";

const DEFAULT_TITLE = "THESWEETLIE - Laptop Service & Repair in Bangladesh";
const DEFAULT_DESCRIPTION = "Expert laptop repair, genuine accessories, and upgrade services in Feni, Bangladesh.";
const DEFAULT_LOGO = "/manus-storage/arman-logo_396ef978.png";

function setMeta(name: string, content: string, attribute: "name" | "property" = "name") {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }
  element.content = content;
}

export default function SiteMetadata() {
  const { data: settings } = trpc.personal.settings.get.useQuery();
  useEffect(() => {
    const title = settings?.siteTitle?.trim() || DEFAULT_TITLE;
    const logo = settings?.brandLogoVisible !== 0 && settings?.brandLogoUrl ? settings.brandLogoUrl : DEFAULT_LOGO;
    document.title = title;
    setMeta("description", DEFAULT_DESCRIPTION);
    setMeta("og:site_name", title, "property");
    setMeta("og:title", title, "property");
    setMeta("og:description", DEFAULT_DESCRIPTION, "property");
    setMeta("og:image", logo, "property");
    setMeta("twitter:title", title);
    setMeta("twitter:description", DEFAULT_DESCRIPTION);
    setMeta("twitter:image", logo);

    let icon = document.head.querySelector<HTMLLinkElement>("link[rel='icon']");
    if (!icon) { icon = document.createElement("link"); icon.rel = "icon"; document.head.appendChild(icon); }
    icon.href = settings?.faviconUrl || "/favicon.ico";
    icon.type = settings?.faviconUrl?.endsWith(".svg") ? "image/svg+xml" : "image/png";

    let manifestLink = document.head.querySelector<HTMLLinkElement>("link[rel='manifest']");
    if (!manifestLink) { manifestLink = document.createElement("link"); manifestLink.rel = "manifest"; document.head.appendChild(manifestLink); }
    const manifest = { name: title, short_name: title.slice(0, 40), start_url: "/", display: "standalone", background_color: "#ffffff", theme_color: "#1e40af", icons: [{ src: settings?.appIcon192Url || logo, sizes: "192x192", type: "image/png" }, { src: settings?.appIcon512Url || logo, sizes: "512x512", type: "image/png" }] };
    const manifestUrl = URL.createObjectURL(new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" }));
    const previous = manifestLink.href;
    manifestLink.href = manifestUrl;
    if (previous.startsWith("blob:")) URL.revokeObjectURL(previous);
    return () => URL.revokeObjectURL(manifestUrl);
  }, [settings]);
  return null;
}
