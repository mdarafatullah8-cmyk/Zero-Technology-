import React, { useEffect, useRef, useState } from "react";
import JsBarcode from "jsbarcode";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, FileImage, FileText, Printer } from "lucide-react";

type Props = { value: string; title?: string; sku?: string | null };
type LabelSize = "small" | "medium" | "large";
type LabelTemplate = "classic" | "compact" | "retail";

export const barcodeRenderOptions = { format: "CODE128" as const, displayValue: true, fontSize: 14, height: 72, width: 2, margin: 10, background: "#ffffff", lineColor: "#111827" };
export const stickerPdfSizeMm = { width: 58, height: 32 };
const labelSizes: Record<LabelSize, { label: string; width: number; height: number; barcodeWidth: number; barcodeHeight: number }> = {
  small: { label: "Small · 58 × 32 mm", width: 58, height: 32, barcodeWidth: 50, barcodeHeight: 17 },
  medium: { label: "Medium · 80 × 40 mm", width: 80, height: 40, barcodeWidth: 70, barcodeHeight: 23 },
  large: { label: "Large · 100 × 50 mm", width: 100, height: 50, barcodeWidth: 88, barcodeHeight: 30 },
};
const templateNames: Record<LabelTemplate, string> = { classic: "Classic sticker", compact: "Compact SKU", retail: "Retail product label" };

export const barcodeFileName = (value: string, extension: "png" | "svg" | "pdf") => `${value}-barcode${extension === "pdf" ? "-sticker" : ""}.${extension}`;
export const barcodeArtifactPlan = (value: string) => ({ value, format: barcodeRenderOptions.format, svg: barcodeFileName(value, "svg"), png: barcodeFileName(value, "png"), pdf: barcodeFileName(value, "pdf"), printSizeMm: stickerPdfSizeMm });
export function buildStickerPrintMarkup(value: string, title: string, sku: string | null | undefined, svgMarkup: string) {
  const safeTitle = title.replace(/[<>]/g, "");
  const safeSku = (sku || value).replace(/[<>]/g, "");
  return `<div class="sticker"><div class="title">${safeTitle}</div>${svgMarkup}<div class="sku">SKU: ${safeSku}</div></div>`;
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

export default function BarcodeTools({ value, title = "Product", sku }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<LabelSize>("small");
  const [template, setTemplate] = useState<LabelTemplate>("classic");
  const artifactPlan = barcodeArtifactPlan(value);
  const selectedSize = labelSizes[size];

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
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [selectedSize.width, selectedSize.height] });
    pdf.setFontSize(template === "compact" ? 7 : 8);
    if (template !== "compact") pdf.text(title.slice(0, 44), 4, 4);
    const top = template === "compact" ? 4 : 6;
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 4, top, selectedSize.barcodeWidth, selectedSize.barcodeHeight);
    pdf.setFontSize(7);
    pdf.text(`SKU: ${sku || value}`, 4, selectedSize.height - 3);
    pdf.save(artifactPlan.pdf);
  };

  const printSticker = () => {
    if (!svgRef.current) return;
    const printWindow = window.open("", "_blank", "noopener,noreferrer,width=520,height=360");
    if (!printWindow) return;
    const markup = buildStickerPrintMarkup(value, title, sku, svgRef.current.outerHTML);
    const titleStyle = template === "compact" ? "display:none" : template === "retail" ? "font-size:11px;font-weight:700" : "font-size:8px";
    printWindow.document.write(`<!doctype html><html><head><title>${artifactPlan.value} barcode</title><style>@page{size:${selectedSize.width}mm ${selectedSize.height}mm;margin:0}body{width:${selectedSize.width}mm;height:${selectedSize.height}mm;margin:0;display:flex;align-items:center;justify-content:center;font-family:Arial,sans-serif}.sticker{width:${selectedSize.width - 8}mm;text-align:center}.title{${titleStyle};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sku{font-size:7px;margin-top:1mm}svg{width:${selectedSize.barcodeWidth}mm;height:${selectedSize.barcodeHeight}mm}</style></head><body>${markup}<script>window.onload=()=>{window.print();window.close()}</script></body></html>`);
    printWindow.document.close();
  };

  if (!value) return null;

  return <Card className="border-primary/20 bg-primary/5 p-4"><div className="mb-3 flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Barcode label</p><p className="mt-1 text-sm text-muted-foreground">Code 128 preview for {title}</p></div><span className="rounded bg-background px-2 py-1 font-mono text-xs">{value}</span></div><div className="mb-3 grid gap-3 sm:grid-cols-2"><label className="text-xs font-semibold text-muted-foreground">Label size<select value={size} onChange={event => setSize(event.target.value as LabelSize)} className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground">{Object.entries(labelSizes).map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}</select></label><label className="text-xs font-semibold text-muted-foreground">Print template<select value={template} onChange={event => setTemplate(event.target.value as LabelTemplate)} className="mt-1 h-9 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground">{Object.entries(templateNames).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label></div><div className="overflow-x-auto rounded-md bg-white p-3"><svg ref={svgRef} aria-label={`Barcode ${value}`} /></div><div className="mt-3 flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={downloadPng}><FileImage className="mr-2 h-4 w-4" />PNG</Button><Button type="button" variant="outline" size="sm" onClick={downloadSvg}><Download className="mr-2 h-4 w-4" />SVG</Button><Button type="button" variant="outline" size="sm" onClick={downloadPdf}><FileText className="mr-2 h-4 w-4" />Sticker PDF</Button><Button type="button" size="sm" onClick={printSticker}><Printer className="mr-2 h-4 w-4" />Print sticker</Button></div></Card>;
}
