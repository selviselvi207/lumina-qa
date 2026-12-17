import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
} from "lucide-react";
import { useState } from "react";
import type { ChatMessage, VisualImageItem } from "../types";
import { downloadVisualImageAsPng } from "../utils/imageExport";
import { MarkdownContent } from "./MarkdownContent";

interface MessageBubbleProps {
  message: ChatMessage;
  onInspectImage: (image: VisualImageItem) => void;
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function VisualImageCard({
  item,
  onInspect,
}: {
  item: VisualImageItem;
  onInspect: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadVisualImageAsPng(item);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="relative bg-[#edf3ef] aspect-[4/3] w-full overflow-hidden">
        {!failed ? (
          <img
            src={item.dataUrl}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-contain bg-[#f4f7f5]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-muted">
            <ImageIcon className="h-8 w-8 text-sage" />
            <span className="text-sm font-medium text-ink">{item.title}</span>
          </div>
        )}
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-3.5 py-2.5 bg-[#fafcfb]">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-ink truncate">
            {item.title}
          </div>
          <div className="text-xs text-muted mt-0.5">
            {item.kind === "photo" ? "Photograph" : "Custom Visual"}
            {item.attribution ? ` · ${item.attribution}` : ""}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onInspect}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-sage hover:text-sage-deep transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sage"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Expand</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-3 py-1.5 text-xs font-semibold text-white hover:bg-sage-deep disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sage"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{downloading ? "Saving..." : "Download PNG"}</span>
          </button>
        </div>
      </figcaption>
    </figure>
  );
}

export function MessageBubble({ message, onInspectImage }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore restricted clipboard
    }
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] md:max-w-[74%] rounded-2xl border border-line bg-[#e4eee8] px-4 py-3 text-[15px] leading-relaxed text-ink">
          <div className="whitespace-pre-wrap break-words">{message.text}</div>
          <div className="mt-1.5 text-right text-[11.5px] text-muted tabular-nums">
            {formatTime(message.timestamp)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <article
      className={`rounded-2xl border px-5 py-4 ${
        message.error
          ? "border-[#dcaaaa] bg-[#fff5f5]"
          : "border-line bg-white/90"
      }`}
    >
      {/* Quiet unboxed metadata line */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line/65 pb-2.5 text-xs text-muted">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-sage-deep">Lumina Q&amp;A</span>
          {message.modeLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{message.modeLabel}</span>
            </>
          )}
          {message.sources && message.sources.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {message.sources.length}{" "}
                {message.sources.length === 1 ? "source" : "sources"}
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatTime(message.timestamp)}</span>
        </div>

        {!message.error && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-sage-deep transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sage"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-sage-deep" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        )}
      </div>

      {/* Analyzed URL line if present */}
      {message.analyzedUrl && (
        <div className="mb-3 text-xs text-muted font-mono break-all">
          Inspected URL: {message.analyzedUrl}
        </div>
      )}

      {/* Direct Visual Image Responses — rendered right inside the answer, never just a link */}
      {message.images && message.images.length > 0 && (
        <div
          className={`mb-4 grid gap-3 ${
            message.images.length > 1 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 max-w-2xl"
          }`}
        >
          {message.images.map((img, idx) => (
            <VisualImageCard
              key={`${message.id}-img-${idx}`}
              item={img}
              onInspect={() => onInspectImage(img)}
            />
          ))}
        </div>
      )}

      {/* Detailed Markdown Response */}
      {message.text && <MarkdownContent content={message.text} />}

      {/* Verified Live Web Sources */}
      {message.sources && message.sources.length > 0 && (
        <div className="mt-4 border-t border-line/70 pt-3">
          <div className="mb-2 text-xs font-semibold text-sage-deep">
            Verified Sources
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {message.sources.slice(0, 6).map((source, idx) => (
              <a
                key={`${source.url}-${idx}`}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-lg border border-line/80 bg-[#f6f9f7] px-3 py-2 text-xs text-ink hover:border-sage hover:bg-white transition-colors"
              >
                <span className="truncate font-medium">{source.title}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted" />
              </a>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
