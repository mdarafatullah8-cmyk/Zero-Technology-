import React, { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, FileImage, FileText, Printer } from "lucide-react";

type Props = { value: string; title?: string; sku?: string | null; logo?: { url: string; alt: string } };

export const barcodeRenderOptions = { format: "CODE128" as const, displayValue: true, fontSize: 14, height: 72, width: 2, margin: 10, background: "#ffffff", lineColor: "#111827" };
export const stickerPdfSizeMm = { width: 58, height: 32 };
export const barcodeFileName = (value: string, extension: "png" | "svg" | "pdf") => `${value}-barcode${extension === "pdf" ? "-sticker" : ""}.${extension}`;
export const barcodeArtifactPlan = (value: string) => ({ value, format: barcodeRenderOptions.format, svg: barcodeFileName(value, "svg"), png: barcodeFileName(value, "png"), pdf: barcodeFileName(value, "pdf"), printSizeMm: stickerPdfSizeMm });
export function buildStickerPrintMarkup(value: string, title: string, sku: string | null | undefined, svgMarkup: string, logo?: { url: string; alt: string }) {
  const safeTitle = title.replace(/[<>]/g, "");
  const safeSku = (sku || value).replace(/[<>]/g, "");
  const safeLogo = logo ? `<img class="logo" src="${logo.url.replace(/\"/g, "&quot;")}" alt="${logo.alt.replace(/[<>\"]/g, "")}" />` : "";
  return `<div class="sticker">${safeLogo}<div class="title">${safeTitle}</div>${svgMarkup}<div class="sku">SKU: ${safeSku}</div></div>`;
}

export function renderBarcodePreview(target: SVGElement, value: string) {
  JsBarcode(target, value, barcodeRenderOptions);
  return target;
}

function renderBarcodeCanvas(value: string) {
  const canvas = document.createElement("canvas");
  JsBarcode(canvas, value, barcodeRenderOptions);
  return canvas;
}

export default function BarcodeTools({ value, title = "Product", sku, logo }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const artifactPlan = barcodeArtifactPlan(value);

  useEffect(() => {
    if (!svgRef.current || !value) return;
    renderBarcodePreview(svgRef.current, value);
  }, [value]);

  const downloadSvg = () => {
    if (!svgRef.current) return;
    const source = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = artifactPlan.svg;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadPng = () => {
    const canvas = renderBarcodeCanvas(value);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = artifactPlan.png;
    link.click();
  };

  const downloadPdf = () => {
    const canvas = renderBarcodeCanvas(value);
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [stickerPdfSizeMm.width, stickerPdfSizeMm.height] });
    pdf.setFontSize(8);
    pdf.text(title.slice(0, 44), 4, 4);
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 4, 6, 50, 17);
    pdf.setFontSize(7);
    pdf.text(`SKU: ${sku || value}`, 4, 29);
    pdf.save(artifactPlan.pdf);
  };

  const printSticker = () => {
    if (!svgRef.current) return;
    const printWindow = window.open("", "_blank", "noopener,noreferrer,width=520,height=360");
    if (!printWindow) return;
    const markup = buildStickerPrintMarkup(value, title, sku, svgRef.current.outerHTML, logo);
    printWindow.document.write(`<!doctype html><html><head><title>${artifactPlan.value} barcode</title><style>@page{size:${artifactPlan.printSizeMm.width}mm ${artifactPlan.printSizeMm.height}mm;margin:0}body{width:${artifactPlan.printSizeMm.width}mm;height:${artifactPlan.printSizeMm.height}mm;margin:0;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif}.sticker{width:50mm;text-align:center}.logo{display:block;max-width:22mm;max-height:6mm;margin:0 auto 1mm}.title{font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sku{font-size:7px;margin-top:1mm}svg{width:50mm;height:19mm}</style></head><body>${markup}<script>window.onload=()=>{window.print();window.close()}</script></body></html>`);
    printWindow.document.close();
  };

  if (!value) return null;

  return <Card className="border-primary/20 bg-primary/5 p-4"><div className="mb-3 flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Barcode label</p><p className="mt-1 text-sm text-muted-foreground">Code 128 preview for {title}</p></div><span className="rounded bg-background px-2 py-1 font-mono text-xs">{value}</span></div><div className="overflow-x-auto rounded-md bg-white p-3"><svg ref={svgRef} aria-label={`Barcode ${value}`} /></div><div className="mt-3 flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={downloadPng}><FileImage className="mr-2 h-4 w-4" />PNG</Button><Button type="button" variant="outline" size="sm" onClick={downloadSvg}><Download className="mr-2 h-4 w-4" />SVG</Button><Button type="button" variant="outline" size="sm" onClick={downloadPdf}><FileText className="mr-2 h-4 w-4" />Sticker PDF</Button><Button type="button" size="sm" onClick={printSticker}><Printer className="mr-2 h-4 w-4" />Print sticker</Button></div></Card>;
}
