import React from "react";
import JsBarcode from "jsbarcode";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, Printer } from "lucide-react";
import { barcodeRenderOptions, stickerPdfSizeMm, renderBarcodePreview } from "./BarcodeTools";

export type BulkBarcodeItem = { id: number; title: string; sku: string; barcode: string };

const safeLabel = (value: string) => value.replace(/[<>]/g, "").slice(0, 60);

export function buildBulkStickerMarkup(items: BulkBarcodeItem[], logo?: { url: string; alt: string }) {
  const safeLogo = logo ? `<img class="logo" src="${logo.url.replace(/\"/g, "&quot;")}" alt="${logo.alt.replace(/[<>\"]/g, "")}" />` : "";
  return items.map(item => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    renderBarcodePreview(svg, item.barcode);
    return `<div class="sticker">${safeLogo}<div class="title">${safeLabel(item.title)}</div>${svg.outerHTML}<div class="sku">SKU: ${safeLabel(item.sku)}</div></div>`;
  }).join("");
}

export function buildBulkStickerPdf(items: BulkBarcodeItem[]) {
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [stickerPdfSizeMm.width, stickerPdfSizeMm.height] });
  items.forEach((item, index) => {
    if (index > 0) pdf.addPage([stickerPdfSizeMm.width, stickerPdfSizeMm.height], "landscape");
    const canvas = document.createElement("canvas");
    JsBarcode(canvas, item.barcode, barcodeRenderOptions);
    pdf.setFontSize(8);
    pdf.text(safeLabel(item.title), 4, 4);
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 4, 6, 50, 17);
    pdf.setFontSize(7);
    pdf.text(`SKU: ${safeLabel(item.sku)}`, 4, 29);
  });
  return pdf;
}

export default function BulkBarcodeTools({ items, logo }: { items: BulkBarcodeItem[]; logo?: { url: string; alt: string } }) {
  if (!items.length) return null;

  const downloadPdf = () => buildBulkStickerPdf(items).save(`TSL-barcodes-${items.length}-labels.pdf`);
  const printLabels = () => {
    const printWindow = window.open("", "_blank", "noopener,noreferrer,width=720,height=720");
    if (!printWindow) return;
    const labels = buildBulkStickerMarkup(items, logo);
    printWindow.document.write(`<!doctype html><html><head><title>TSL barcode labels</title><style>@page{size:58mm 32mm;margin:0}body{margin:0;display:grid;grid-template-columns:58mm;gap:0}.sticker{box-sizing:border-box;width:58mm;height:32mm;padding:2mm 4mm;text-align:center;page-break-after:always;font-family:Arial,sans-serif}.logo{display:block;max-width:22mm;max-height:6mm;margin:0 auto 1mm}.title{font-size:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sku{font-size:7px;margin-top:1mm}svg{width:50mm;height:19mm}</style></head><body>${labels}<script>window.onload=()=>{window.print();window.close()}</script></body></html>`);
    printWindow.document.close();
  };

  return <Card className="border-primary/20 bg-primary/5 p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-bold text-primary">Bulk barcode labels</p><p className="text-xs text-muted-foreground">{items.length} selected product{items.length === 1 ? "" : "s"} with printable identifiers.</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" size="sm" onClick={downloadPdf}><FileText className="mr-2 h-4 w-4" />Sticker PDF</Button><Button type="button" size="sm" onClick={printLabels}><Printer className="mr-2 h-4 w-4" />Print labels</Button></div></div></Card>;
}
