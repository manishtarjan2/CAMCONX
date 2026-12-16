"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";

export function StudentIdScanner({
  onScan,
  onClose,
  title,
  description,
  formatMode = "qr",
}: {
  onScan: (value: string) => void;
  onClose: () => void;
  title?: string;
  description?: string;
  formatMode?: "qr" | "barcode";
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    let cancelled = false;
    let handled = false;
    let stopScanner: (() => void) | undefined;

    const startScanner = async () => {
      try {
        const zxing = await import("@zxing/browser");
        if (cancelled || !videoRef.current) return;

        const reader =
          formatMode === "barcode"
            ? new zxing.BrowserMultiFormatReader()
            : new zxing.BrowserQRCodeReader();
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current,
          (result) => {
            if (!result || handled || cancelled) return;
            handled = true;
            onScanRef.current(result.getText());
          }
        );
        stopScanner = () => controls.stop();
        if (cancelled || handled) stopScanner();
      } catch (error) {
        if (!cancelled) {
          const reason = error instanceof Error ? ` ${error.message}` : "";
          setError(
            formatMode === "barcode"
              ? `Camera could not start.${reason} Allow camera access and use localhost or HTTPS, or type the book barcode manually.`
              : `Camera could not start.${reason} Allow camera access and use localhost or HTTPS, or enter the student ID manually.`
          );
        }
      }
    };

    void startScanner();
    return () => {
      cancelled = true;
      stopScanner?.();
    };
  }, [formatMode]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-emerald-400" />
            <h2 className="font-bold">
              {title || (formatMode === "barcode" ? "Scan Book Barcode" : "Scan Student QR ID")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close scanner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="aspect-video w-full rounded-xl bg-black object-cover"
        />
        {error ? (
          <p role="alert" className="text-sm text-rose-300">{error}</p>
        ) : (
          <p className="text-xs text-slate-400">
            {description ||
              (formatMode === "barcode"
                ? "Point the camera at the book's back-cover ISBN barcode or library sticker."
                : "Point the camera at the student's QR ID. The code contains only their CAM student ID.")}
          </p>
        )}
      </div>
    </div>
  );
}
