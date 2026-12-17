import { Download, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { VisualImageItem } from "../types";
import { downloadVisualImageAsPng } from "../utils/imageExport";

interface ImageLightboxProps {
  image: VisualImageItem | null;
  onClose: () => void;
}

export function ImageLightbox({ image, onClose }: ImageLightboxProps) {
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!image) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadVisualImageAsPng(image);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="font-serif text-lg text-ink truncate">{image.title}</h3>
            <p className="text-xs text-muted truncate">
              {image.kind === "photo" ? "Photograph" : "Custom Visual"}
              {image.attribution ? ` · ${image.attribution}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-3.5 py-2 text-xs font-semibold text-white hover:bg-sage-deep disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloading ? "Saving..." : "Download PNG"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#f1f5f2] p-4 flex items-center justify-center">
          <img
            src={image.dataUrl}
            alt={image.title}
            referrerPolicy="no-referrer"
            className="max-h-[70vh] w-auto rounded-lg object-contain"
          />
        </div>

        {image.caption && (
          <div className="border-t border-line bg-white px-5 py-3 text-xs leading-relaxed text-muted">
            {image.caption}
          </div>
        )}
      </div>
    </div>
  );
}
