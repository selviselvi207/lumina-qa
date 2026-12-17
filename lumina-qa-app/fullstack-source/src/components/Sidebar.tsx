import {
  FileText,
  Globe,
  Image as ImageIcon,
  MessageSquarePlus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import type { ConversationThread, UploadedDocument, WorkspaceMode } from "../types";
import { formatFileSize } from "../utils/documents";

interface SidebarProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  documents: UploadedDocument[];
  onFilesSelected: (files: File[]) => void;
  onRemoveDocument: (id: string) => void;
  onClearDocuments: () => void;
  uploadMessage: { text: string; isError?: boolean } | null;
  isReadingFiles: boolean;
  threads: ConversationThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onDeleteThread: (id: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const MODE_ITEMS: Array<{
  id: WorkspaceMode;
  label: string;
  caption: string;
  Icon: typeof Search;
}> = [
  {
    id: "smart",
    label: "Live Q&A",
    caption: "Real-time web answers",
    Icon: Search,
  },
  {
    id: "url",
    label: "URL Inspector",
    caption: "Full webpage details",
    Icon: Globe,
  },
  {
    id: "image",
    label: "Image Studio",
    caption: "Direct visual images",
    Icon: ImageIcon,
  },
  {
    id: "documents",
    label: "Document Q&A",
    caption: "Ask uploaded files",
    Icon: FileText,
  },
];

export function Sidebar({
  mode,
  onModeChange,
  documents,
  onFilesSelected,
  onRemoveDocument,
  onClearDocuments,
  uploadMessage,
  isReadingFiles,
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  isOpenMobile,
  onCloseMobile,
}: SidebarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) onFilesSelected(files);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#e7efe9]/95 border-r border-line backdrop-blur-md">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sage to-lavender text-white font-serif text-xl shadow-xs">
            L
          </div>
          <span className="font-serif text-[21px] leading-none text-ink whitespace-nowrap truncate">
            Lumina Q&amp;A
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-white/60 hover:text-ink lg:hidden focus-visible:outline-2 focus-visible:outline-sage"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-6">
        {/* New Conversation Button */}
        <div>
          <button
            type="button"
            onClick={() => {
              onNewThread();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white/85 px-4 py-2.5 text-sm font-semibold text-ink hover:border-sage hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sage"
          >
            <MessageSquarePlus className="h-4 w-4 text-sage-deep" />
            <span>New Conversation</span>
          </button>
        </div>

        {/* Modes */}
        <div>
          <p className="mb-2 px-1 text-xs font-semibold text-sage-deep">
            Workspace Tools
          </p>
          <div className="grid gap-1">
            {MODE_ITEMS.map(({ id, label, caption, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onModeChange(id);
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sage ${
                    active
                      ? "bg-white text-ink border border-line shadow-[0_2px_10px_rgba(55,83,72,0.06)]"
                      : "text-ink/80 border border-transparent hover:bg-white/55 hover:text-ink"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-sage-deep" : "text-muted"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-semibold leading-tight whitespace-nowrap truncate">
                      {label}
                    </div>
                    <div className="text-[11.5px] text-muted truncate mt-0.5">
                      {caption}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Documents Upload & Indexed List */}
        <div>
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-xs font-semibold text-sage-deep">
              Documents ({documents.length})
            </p>
            {documents.length > 0 && (
              <button
                type="button"
                onClick={onClearDocuments}
                className="text-xs font-medium text-muted hover:text-[#a83e3e] transition-colors whitespace-nowrap shrink-0"
              >
                Clear all
              </button>
            )}
          </div>

          <div
            role="button"
            tabIndex={0}
            aria-label="Upload PDF, DOCX, TXT, or Markdown documents"
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`cursor-pointer rounded-xl border border-dashed px-3.5 py-4 text-center transition-colors focus-visible:outline-2 focus-visible:outline-sage ${
              dragActive
                ? "border-lavender bg-white"
                : "border-sage-soft bg-white/75 hover:border-sage hover:bg-white"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt,.md,.csv,.json"
              multiple
              className="hidden"
              onChange={(e) => {
                const selected = Array.from(e.target.files ?? []);
                if (selected.length > 0) onFilesSelected(selected);
                e.target.value = "";
              }}
            />
            <Upload className="mx-auto h-4 w-4 text-sage-deep mb-1.5" />
            <div className="text-[13px] font-semibold text-ink">
              {isReadingFiles ? "Indexing files..." : "Upload documents"}
            </div>
            <p className="mt-0.5 text-[11.5px] text-muted">
              PDF, DOCX, TXT or MD
            </p>
          </div>

          {uploadMessage && (
            <p
              aria-live="polite"
              className={`mt-2 rounded-lg border px-2.5 py-2 text-xs ${
                uploadMessage.isError
                  ? "border-[#dcaaaa] bg-[#fff3f3] text-[#823636]"
                  : "border-line bg-white/80 text-sage-deep"
              }`}
            >
              {uploadMessage.text}
            </p>
          )}

          {documents.length > 0 && (
            <div className="mt-2.5 space-y-1.5">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-white/75 px-2.5 py-2 text-xs"
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-ink" title={doc.name}>
                    {doc.name}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted tabular-nums">
                    {formatFileSize(doc.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveDocument(doc.id)}
                    aria-label={`Remove ${doc.name}`}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted hover:bg-[#f8e7e7] hover:text-[#a83e3e] transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Conversations */}
        {threads.length > 0 && (
          <div>
            <p className="mb-2 px-1 text-xs font-semibold text-sage-deep">
              Recent History
            </p>
            <div className="space-y-1">
              {threads.map((thread) => {
                const isActive = thread.id === activeThreadId;
                return (
                  <div
                    key={thread.id}
                    className={`group flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                      isActive
                        ? "border-line bg-white text-ink font-semibold"
                        : "border-transparent text-muted hover:bg-white/55 hover:text-ink"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectThread(thread.id);
                        onCloseMobile();
                      }}
                      className="min-w-0 flex-1 truncate text-left"
                    >
                      {thread.title}
                    </button>
                    {threads.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteThread(thread.id)}
                        aria-label={`Delete ${thread.title}`}
                        className="opacity-70 hover:opacity-100 p-1 text-muted hover:text-[#a83e3e]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-[276px] lg:shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-[286px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
