import type { VisualImageItem } from "../types";

function toSafeFilename(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "lumina-image";
}

export async function downloadVisualImageAsPng(item: VisualImageItem): Promise<void> {
  const filename = `${toSafeFilename(item.title)}.png`;

  // Convert SVG or raster data URL cleanly into a crisp PNG download via Canvas
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const width = img.naturalWidth || 1024;
      const height = img.naturalHeight || 768;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Failed to create PNG image"));
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        resolve();
      }, "image/png");
    };
    img.onerror = () => {
      // Fallback: download original data URL directly
      const link = document.createElement("a");
      link.href = item.dataUrl;
      link.download = `${toSafeFilename(item.title)}.${item.mimeType.includes("svg") ? "svg" : "jpg"}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      resolve();
    };
    img.src = item.dataUrl;
  });
}
