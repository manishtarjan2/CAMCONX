"use client";

import React, { useMemo } from "react";
import { Barcode, Download } from "lucide-react";

interface BarSegment {
  x: number;
  width: number;
}

/**
 * Generates deterministic Code-128-style visual bar segments from a barcode string
 * so all physical copies of the same book share an identical printable barcode label.
 */
function buildBarcodeBars(code: string): { bars: BarSegment[]; totalWidth: number } {
  const safeCode = code.trim() || "CAMCONX";
  const bars: BarSegment[] = [];
  let x = 4;

  // Quiet start guard bars
  bars.push({ x, width: 2 }, { x: x + 4, width: 1 }, { x: x + 7, width: 2 });
  x += 12;

  for (let i = 0; i < safeCode.length; i += 1) {
    const charCode = safeCode.charCodeAt(i);
    const pattern = [
      ((charCode >> 0) & 1) + 1,
      ((charCode >> 1) & 1) + 1,
      ((charCode >> 2) & 1) + 1,
      ((charCode >> 3) & 1) + 1,
      ((charCode >> 4) & 1) + 1,
      ((charCode >> 5) & 1) + 1,
    ];
    for (let j = 0; j < pattern.length; j += 2) {
      const barWidth = pattern[j];
      const spaceWidth = pattern[j + 1] || 1;
      bars.push({ x, width: barWidth });
      x += barWidth + spaceWidth;
    }
  }

  // Stop guard bars
  bars.push({ x, width: 2 }, { x: x + 4, width: 1 }, { x: x + 7, width: 2 });
  return { bars, totalWidth: x + 13 };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function BookBarcodeBadge({
  barcode,
  title,
  shelfLocation,
  totalCopies,
  compact = false,
  allowDownload = false,
}: {
  barcode: string;
  title?: string;
  shelfLocation?: string;
  totalCopies?: number;
  compact?: boolean;
  allowDownload?: boolean;
}) {
  const normalized = barcode.trim().toUpperCase() || "PENDING";
  const { bars, totalWidth } = useMemo(() => buildBarcodeBars(normalized), [normalized]);

  const handleDownloadSticker = () => {
    const headerTitle = escapeXml((title || "Library Book").slice(0, 42));
    const shelfText = escapeXml(shelfLocation ? `Shelf: ${shelfLocation}` : "Shared Book Barcode");
    const safeCode = escapeXml(normalized);
    const barRects = bars
      .map((bar) => `<rect x="${bar.x + 12}" y="38" width="${bar.width}" height="44" fill="#0f172a" />`)
      .join("");
    const svgWidth = Math.max(260, totalWidth + 24);
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="118" viewBox="0 0 ${svgWidth} 118">
  <rect width="100%" height="100%" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="14" y="20" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#0f172a">${headerTitle}</text>
  <text x="14" y="32" font-family="system-ui, sans-serif" font-size="9" fill="#475569">${shelfText}</text>
  ${barRects}
  <text x="${Math.round(svgWidth / 2)}" y="100" text-anchor="middle" font-family="monospace" font-size="12" font-weight="700" letter-spacing="2" fill="#0f172a">${safeCode}</text>
</svg>`;

    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `barcode-${normalized.toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[10px]">
        <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
          <Barcode className="w-3.5 h-3.5 text-emerald-400" />
          Shared Book Barcode
        </span>
        <div className="flex items-center gap-2">
          {typeof totalCopies === "number" && (
            <span className="text-slate-400">
              All {totalCopies} {totalCopies === 1 ? "copy" : "copies"}
            </span>
          )}
          {allowDownload && (
            <button
              type="button"
              onClick={handleDownloadSticker}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] font-semibold text-emerald-400 hover:text-emerald-300"
              title="Download printable SVG barcode label"
            >
              <Download className="w-3 h-3" /> Sticker
            </button>
          )}
        </div>
      </div>

      {/* White sticker contrast background so barcode bars remain crisp in both themes */}
      <div className="rounded-lg bg-white px-2.5 py-1.5 border border-slate-200 flex flex-col items-center">
        <svg
          viewBox={`0 0 ${totalWidth} ${compact ? 24 : 32}`}
          className={`w-full max-w-[210px] ${compact ? "h-6" : "h-8"}`}
          aria-label={`Barcode ${normalized}`}
        >
          {bars.map((bar, index) => (
            <rect
              key={`${index}-${bar.x}`}
              x={bar.x}
              y={1}
              width={bar.width}
              height={compact ? 22 : 30}
              fill="#0f172a"
            />
          ))}
        </svg>
        <div className="font-mono text-[10px] font-bold tracking-widest text-slate-900 mt-0.5">
          {normalized}
        </div>
      </div>
    </div>
  );
}
