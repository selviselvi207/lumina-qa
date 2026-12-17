import {
  ArrowRight,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  Loader2,
  Menu,
  Search,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImageLightbox } from "./components/ImageLightbox";
import { MessageBubble } from "./components/MessageBubble";
import { Sidebar } from "./components/Sidebar";
import type {
  ChatMessage,
  ConversationThread,
  ImageStylePreference,
  UploadedDocument,
  VisualImageItem,
  WorkspaceMode,
} from "./types";
import {
  chunkDocumentText,
  extractDocumentText,
  retrieveRelevantPassages,
} from "./utils/documents";

const STORAGE_KEY = "lumina_qa_threads_v1";

function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyThread(): ConversationThread {
  return {
    id: createId("thread"),
    title: "New conversation",
    updatedAt: Date.now(),
    messages: [],
  };
}

function loadThreads(): ConversationThread[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createEmptyThread()];
    const parsed = JSON.parse(raw) as ConversationThread[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore corrupted storage
  }
  return [createEmptyThread()];
}

const MODE_META: Record<
  WorkspaceMode,
  {
    breadcrumb: string;
    heading: string;
    subtitle: string;
    placeholder: string;
    examples: Array<{ label: string; prompt: string; url?: string }>;
  }
> = {
  smart: {
    breadcrumb: "Live Q&A",
    heading: "Ask anything, live & detailed",
    subtitle:
      "Real-time web answers, deep URL breakdowns, direct visual images, and uploaded document insights in one workspace.",
    placeholder:
      "Ask any question, paste a URL, or ask for an image (English / Tamil / Tanglish)...",
    examples: [
      {
        label: "Latest global tech & AI developments today",
        prompt: "What are the biggest technology and AI news updates today? Give detailed points.",
      },
      {
        label: "Show an actual image of Taj Mahal at sunrise",
        prompt: "Give me an image of Taj Mahal",
      },
      {
        label: "Full breakdown of wikipedia.org",
        prompt: "Give me complete details about https://www.wikipedia.org",
      },
      {
        label: "How quantum computers work step by step",
        prompt: "Explain how quantum computers work in clear, structured detail with real-world examples.",
      },
    ],
  },
  url: {
    breadcrumb: "URL Inspector",
    heading: "Complete URL intelligence",
    subtitle:
      "Paste any public website link to inspect its purpose, key details, offerings, background, and takeaways.",
    placeholder: "Optional: What specific details do you want from this URL?",
    examples: [
      {
        label: "Inspect developer.mozilla.org",
        url: "https://developer.mozilla.org",
        prompt: "Explain everything this site offers and who it is best for.",
      },
      {
        label: "Inspect nasa.gov",
        url: "https://www.nasa.gov",
        prompt: "Give full details about current missions and sections on this website.",
      },
      {
        label: "Inspect github.com",
        url: "https://github.com",
        prompt: "Summarize key capabilities, pricing tiers, and developer features.",
      },
    ],
  },
  image: {
    breadcrumb: "Image Studio",
    heading: "Direct visual image studio",
    subtitle:
      "Ask for any real-world photo or custom visual illustration and receive the actual image directly here — never a link.",
    placeholder: "Describe the exact photo, subject, diagram, or artwork you want to see...",
    examples: [
      {
        label: "Marina Beach, Chennai photograph",
        prompt: "Marina Beach Chennai coastline photograph",
      },
      {
        label: "Bengal tiger in the wild",
        prompt: "Royal Bengal tiger wildlife photograph",
      },
      {
        label: "Solar system labeled diagram",
        prompt: "Create a detailed labeled visual diagram of the Solar System",
      },
      {
        label: "Modern botanical cafe logo artwork",
        prompt: "Design a minimalist botanical coffee shop emblem illustration",
      },
    ],
  },
  documents: {
    breadcrumb: "Document Q&A",
    heading: "Document Q&A",
    subtitle:
      "Upload PDF, DOCX, TXT, or Markdown files from the sidebar and ask detailed questions grounded in their contents.",
    placeholder: "Ask a detailed question about your uploaded documents...",
    examples: [
      {
        label: "Executive summary of uploaded files",
        prompt: "Give a complete, structured summary of all key points in my uploaded documents.",
      },
      {
        label: "Extract dates, figures & action items",
        prompt: "List all important numbers, dates, names, and action items mentioned in the documents.",
      },
      {
        label: "Compare key sections in detail",
        prompt: "Break down the main themes and explain every important section clearly.",
      },
    ],
  },
};

export default function App() {
  const [mode, setMode] = useState<WorkspaceMode>("smart");
  const [imageStyle, setImageStyle] = useState<ImageStylePreference>("auto");
  const [threads, setThreads] = useState<ConversationThread[]>(() => loadThreads());
  const [activeThreadId, setActiveThreadId] = useState<string>(() => loadThreads()[0].id);

  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  const [questionInput, setQuestionInput] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);
  const [zipNotice, setZipNotice] = useState<string | null>(null);

  const [lightboxImage, setLightboxImage] = useState<VisualImageItem | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? threads[0],
    [threads, activeThreadId]
  );

  const totalPassages = useMemo(
    () => documents.reduce((sum, doc) => sum + doc.chunks.length, 0),
    [documents]
  );

  // Persist threads gracefully to localStorage (without failing if large base64 images exceed quota)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch {
      try {
        const lightweight = threads.map((t) => ({
          ...t,
          messages: t.messages.map((m) => ({
            ...m,
            images: m.images?.map((img) => ({
              ...img,
              dataUrl: img.dataUrl.length > 220_000 ? "" : img.dataUrl,
            })),
          })),
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight));
      } catch {
        // Storage unavailable
      }
    }
  }, [threads]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length, isSubmitting]);

  const appendMessages = (
    targetThreadId: string,
    newMessages: ChatMessage[],
    candidateTitle?: string
  ) => {
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== targetThreadId) return thread;
        const shouldSetTitle =
          thread.messages.length === 0 && Boolean(candidateTitle?.trim());
        return {
          ...thread,
          title: shouldSetTitle
            ? candidateTitle!.trim().slice(0, 48)
            : thread.title,
          updatedAt: Date.now(),
          messages: [...thread.messages, ...newMessages],
        };
      })
    );
  };

  const handleFilesSelected = async (files: File[]) => {
    if (files.length === 0) return;
    setIsReadingFiles(true);
    setUploadMessage({ text: "Reading and indexing documents..." });

    const errors: string[] = [];
    const added: UploadedDocument[] = [];

    for (const file of files) {
      const duplicate = documents.some(
        (d) => d.name === file.name && d.size === file.size
      );
      if (duplicate) continue;

      try {
        const text = await extractDocumentText(file);
        if (!text.trim()) {
          throw new Error("No readable text found.");
        }
        const chunks = chunkDocumentText(text);
        added.push({
          id: createId("doc"),
          name: file.name,
          size: file.size,
          chunks,
          addedAt: Date.now(),
        });
      } catch (err) {
        errors.push(
          `${file.name}: ${err instanceof Error ? err.message : "Could not read file."}`
        );
      }
    }

    if (added.length > 0) {
      setDocuments((prev) => [...prev, ...added]);
    }

    setIsReadingFiles(false);
    if (errors.length > 0) {
      setUploadMessage({ text: errors.join(" "), isError: true });
    } else if (added.length > 0) {
      setUploadMessage({
        text: `${added.length} ${added.length === 1 ? "document" : "documents"} indexed and ready.`,
      });
    } else {
      setUploadMessage(null);
    }
  };

  const handleRemoveDocument = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
  };

  const handleClearDocuments = () => {
    setDocuments([]);
    setUploadMessage(null);
  };

  const handleNewThread = () => {
    const fresh = createEmptyThread();
    setThreads((prev) => [fresh, ...prev].slice(0, 20));
    setActiveThreadId(fresh.id);
  };

  const handleDeleteThread = (id: string) => {
    setThreads((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (remaining.length === 0) {
        const fallback = createEmptyThread();
        setActiveThreadId(fallback.id);
        return [fallback];
      }
      if (id === activeThreadId) {
        setActiveThreadId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleClearCurrentChat = () => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? { ...t, title: "New conversation", messages: [], updatedAt: Date.now() }
          : t
      )
    );
  };

  const submitQuery = async (opts?: {
    overrideQuestion?: string;
    overrideUrl?: string;
    overrideMode?: WorkspaceMode;
  }) => {
    const effectiveMode = opts?.overrideMode ?? mode;
    const rawQuestion = (opts?.overrideQuestion ?? questionInput).trim();
    const rawUrl = (opts?.overrideUrl ?? urlInput).trim();

    if (isSubmitting) return;

    if (effectiveMode === "url") {
      if (!rawUrl) return;
      const targetId = activeThread.id;
      const displayPrompt = rawQuestion
        ? `${rawUrl}\nFocus: ${rawQuestion}`
        : `Analyze URL: ${rawUrl}`;

      const userMsg: ChatMessage = {
        id: createId("msg"),
        role: "user",
        text: displayPrompt,
        timestamp: Date.now(),
      };
      appendMessages(targetId, [userMsg], rawUrl);
      setUrlInput("");
      setQuestionInput("");
      setIsSubmitting(true);

      try {
        const response = await fetch("/api/analyze-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: rawUrl,
            focusQuestion: rawQuestion,
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Could not inspect this URL.");
        }

        appendMessages(targetId, [
          {
            id: createId("msg"),
            role: "assistant",
            text: data.answer,
            sources: data.sources ?? [],
            analyzedUrl: data.url,
            modeLabel: data.modeLabel || "Full URL Analysis",
            timestamp: Date.now(),
          },
        ]);
      } catch (err) {
        appendMessages(targetId, [
          {
            id: createId("msg"),
            role: "assistant",
            text:
              err instanceof Error
                ? err.message
                : "Something went wrong while analyzing the URL.",
            modeLabel: "URL Inspector",
            error: true,
            timestamp: Date.now(),
          },
        ]);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!rawQuestion) return;

    if (effectiveMode === "documents" && documents.length === 0) {
      setUploadMessage({
        text: "Please upload at least one PDF, DOCX, TXT, or MD file first.",
        isError: true,
      });
      return;
    }

    const targetId = activeThread.id;
    const userMsg: ChatMessage = {
      id: createId("msg"),
      role: "user",
      text: rawQuestion,
      timestamp: Date.now(),
    };

    const priorHistory = activeThread.messages
      .filter((m) => !m.error)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    appendMessages(targetId, [userMsg], rawQuestion);
    setQuestionInput("");
    setIsSubmitting(true);

    try {
      if (effectiveMode === "image") {
        const response = await fetch("/api/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: rawQuestion,
            stylePreference: imageStyle,
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Could not prepare the visual image.");
        }

        appendMessages(targetId, [
          {
            id: createId("msg"),
            role: "assistant",
            text: data.answer || "",
            images: data.images ?? [],
            modeLabel: data.modeLabel || "Direct Visual Image",
            timestamp: Date.now(),
          },
        ]);
      } else {
        const docPassages =
          documents.length > 0
            ? retrieveRelevantPassages(rawQuestion, documents, 6)
            : [];

        const response = await fetch("/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: rawQuestion,
            mode: effectiveMode,
            imageStyle,
            history: priorHistory,
            docPassages,
            documentNames: documents.map((d) => d.name),
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Could not answer your question.");
        }

        appendMessages(targetId, [
          {
            id: createId("msg"),
            role: "assistant",
            text: data.answer || "",
            images: data.images ?? [],
            sources: data.sources ?? [],
            analyzedUrl: data.analyzedUrls?.[0],
            modeLabel: data.modeLabel || "Live Web Search",
            timestamp: Date.now(),
          },
        ]);
      }
    } catch (err) {
      appendMessages(targetId, [
        {
          id: createId("msg"),
          role: "assistant",
          text:
            err instanceof Error
              ? err.message
              : "Unexpected error while generating your answer.",
          modeLabel: "Error",
          error: true,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadZip = async () => {
    setIsDownloadingZip(true);
    setZipError(null);
    setZipNotice(null);
    try {
      const response = await fetch("/api/download-zip");
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Could not build ZIP package.");
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = "lumina-qa-app.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
      setZipNotice(
        "Downloaded lumina-qa-app.zip — double-click index.html inside it to open directly in Brave, Chrome, or Edge."
      );
    } catch (err) {
      setZipError(
        err instanceof Error ? err.message : "Failed to download ZIP archive."
      );
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const currentMeta = MODE_META[mode];

  return (
    <div className="flex min-h-screen w-full text-ink">
      {/* Left Navigation & Document Sidebar */}
      <Sidebar
        mode={mode}
        onModeChange={setMode}
        documents={documents}
        onFilesSelected={handleFilesSelected}
        onRemoveDocument={handleRemoveDocument}
        onClearDocuments={handleClearDocuments}
        uploadMessage={uploadMessage}
        isReadingFiles={isReadingFiles}
        threads={threads}
        activeThreadId={activeThread.id}
        onSelectThread={setActiveThreadId}
        onNewThread={handleNewThread}
        onDeleteThread={handleDeleteThread}
        isOpenMobile={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Workspace Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Single-Row Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-6 border-b border-line bg-[#f5f8f6]/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open workspace navigation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-white/80 text-ink hover:border-sage lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="font-serif text-lg text-ink shrink-0">
                Lumina Q&amp;A
              </span>
              <span className="text-muted" aria-hidden="true">
                /
              </span>
              <span className="text-muted font-medium truncate">
                {currentMeta.breadcrumb}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            className="inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-sage-deep disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sage focus-visible:outline-offset-2"
          >
            {isDownloadingZip ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>{isDownloadingZip ? "Packaging ZIP..." : "Download App ZIP"}</span>
          </button>
        </header>

        {zipError && (
          <div className="mx-auto mt-3 w-full max-w-[920px] px-4 sm:px-8">
            <div className="rounded-xl border border-[#dcaaaa] bg-[#fff4f4] px-4 py-2.5 text-xs text-[#823636]">
              {zipError}
            </div>
          </div>
        )}

        {zipNotice && (
          <div className="mx-auto mt-3 w-full max-w-[920px] px-4 sm:px-8">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white/90 px-4 py-2.5 text-xs text-sage-deep">
              <span>{zipNotice}</span>
              <button
                type="button"
                onClick={() => setZipNotice(null)}
                className="font-semibold text-muted hover:text-ink whitespace-nowrap shrink-0"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Scrollable Workspace Content */}
        <main className="mx-auto flex w-full max-w-[920px] flex-1 flex-col px-4 pt-6 pb-8 sm:px-8">
          {/* Mode Title & Compact Numeric Overview Strip */}
          <section className="mb-6">
            <h1 className="font-serif text-[32px] sm:text-[42px] leading-[1.08] tracking-tight text-ink [text-wrap:balance]">
              {currentMeta.heading}
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-muted">
              {currentMeta.subtitle}
            </p>

            {/* Clean 3-column summary row inspired by the user's original Document Q&A */}
            <div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-white/75 px-2 py-3 text-center text-xs sm:text-sm">
              <div className="px-2">
                <span className="font-semibold text-sage-deep tabular-nums">
                  {documents.length}
                </span>{" "}
                <span className="text-muted">documents</span>
              </div>
              <div className="px-2">
                <span className="font-semibold text-sage-deep tabular-nums">
                  {totalPassages}
                </span>{" "}
                <span className="text-muted">passages indexed</span>
              </div>
              <div className="px-2">
                <span className="font-semibold text-sage-deep">Live Web</span>{" "}
                <span className="text-muted hidden sm:inline">+ Direct Images</span>
              </div>
            </div>
          </section>

          {/* Conversation Stream or Empty State */}
          <section className="flex-1 space-y-4">
            {activeThread.messages.length === 0 ? (
              <div className="rounded-2xl border border-line bg-white/75 p-6 sm:p-8">
                <div className="flex items-center gap-2.5 text-sage-deep mb-2">
                  {mode === "smart" && <Search className="h-5 w-5" />}
                  {mode === "url" && <Globe className="h-5 w-5" />}
                  {mode === "image" && <ImageIcon className="h-5 w-5" />}
                  {mode === "documents" && <FileText className="h-5 w-5" />}
                  <h2 className="font-serif text-xl text-ink">
                    {mode === "documents" && documents.length === 0
                      ? "Upload a document to begin"
                      : "Quick starters"}
                  </h2>
                </div>
                <p className="text-sm text-muted mb-5">
                  {mode === "documents" && documents.length === 0
                    ? "Use the Documents uploader on the left to add PDF, DOCX, TXT, or Markdown files, or switch to Live Q&A for instant web-grounded answers."
                    : "Choose an example below or type your own question, URL, or image request."}
                </p>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {currentMeta.examples.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (mode === "url" && item.url) {
                          setUrlInput(item.url);
                          setQuestionInput(item.prompt);
                          submitQuery({
                            overrideMode: "url",
                            overrideUrl: item.url,
                            overrideQuestion: item.prompt,
                          });
                        } else {
                          submitQuery({ overrideQuestion: item.prompt });
                        }
                      }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-[#f7faf8] px-4 py-3 text-left text-sm font-medium text-ink hover:border-sage hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-sage"
                    >
                      <span className="line-clamp-2">{item.label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-sage" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {activeThread.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    onInspectImage={setLightboxImage}
                  />
                ))}

                {isSubmitting && (
                  <div className="rounded-2xl border border-line bg-white/85 px-5 py-4">
                    <div className="flex items-center gap-3 text-sm text-sage-deep font-medium">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>
                        {mode === "url"
                          ? "Inspecting URL and gathering complete details..."
                          : mode === "image"
                            ? "Preparing your visual image directly..."
                            : mode === "documents"
                              ? "Reading indexed document passages..."
                              : "Searching live sources and writing a detailed answer..."}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={chatEndRef} />
          </section>

          {/* Bottom Composer Area */}
          <section className="sticky bottom-0 mt-6 pt-3 pb-1 bg-gradient-to-t from-[#eef4f0] via-[#eef4f0]/95 to-transparent">
            {/* Image Studio Style Switcher (Functional Segmented Control) */}
            {mode === "image" && (
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted">
                  Visual style preference
                </span>
                <div className="inline-flex items-center gap-1 rounded-lg border border-line bg-white/85 p-1">
                  {(
                    [
                      { id: "auto", label: "Auto Match" },
                      { id: "photo", label: "Real Photo" },
                      { id: "illustration", label: "Custom Artwork" },
                    ] as const
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setImageStyle(option.id)}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        imageStyle === option.id
                          ? "bg-sage text-white"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuery();
              }}
              className="rounded-2xl border border-line bg-white/95 p-2.5 shadow-[0_8px_28px_rgba(55,83,72,0.08)]"
            >
              {mode === "url" && (
                <div className="mb-2 flex items-center gap-2 border-b border-line/70 pb-2 px-1">
                  <Globe className="h-4 w-4 shrink-0 text-sage-deep" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/article"
                    aria-label="Website URL to analyze"
                    className="w-full bg-transparent text-sm font-mono text-ink placeholder:text-muted/80 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-end gap-2">
                <textarea
                  rows={1}
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      submitQuery();
                    }
                  }}
                  placeholder={currentMeta.placeholder}
                  aria-label="Ask a question"
                  className="max-h-36 min-h-[42px] flex-1 resize-none bg-transparent px-2.5 py-2 text-[14.5px] leading-relaxed text-ink placeholder:text-muted/80 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    (mode === "url" ? !urlInput.trim() : !questionInput.trim())
                  }
                  aria-label="Send request"
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-sage px-4 text-sm font-semibold text-white hover:bg-sage-deep disabled:cursor-not-allowed disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sage focus-visible:outline-offset-2"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <span>{mode === "url" ? "Analyze" : mode === "image" ? "Show Image" : "Ask"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Clean Footer Actions Row */}
            <div className="mt-2 flex items-center justify-between px-1 text-xs text-muted">
              <span>
                {mode === "smart"
                  ? "Auto-detects URLs, direct image requests, and uploaded documents."
                  : mode === "url"
                    ? "Enter any public https:// link for a full structured breakdown."
                    : mode === "image"
                      ? "Images render directly inside chat with one-click PNG download."
                      : "Answers cite exact passages from your uploaded files."}
              </span>
              {activeThread.messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearCurrentChat}
                  className="inline-flex items-center gap-1 font-medium text-muted hover:text-[#a83e3e] transition-colors whitespace-nowrap shrink-0 ml-3"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear chat</span>
                </button>
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Fullscreen Image Lightbox */}
      <ImageLightbox
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}
