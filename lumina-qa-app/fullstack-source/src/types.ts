export type WorkspaceMode = "smart" | "url" | "image" | "documents";

export type ImageStylePreference = "auto" | "photo" | "illustration";

export interface SourceCitation {
  url: string;
  title: string;
}

export interface VisualImageItem {
  dataUrl: string;
  mimeType: string;
  title: string;
  caption: string;
  kind: "photo" | "illustration";
  attribution?: string;
}

export interface UploadedDocument {
  id: string;
  name: string;
  size: number;
  chunks: string[];
  addedAt: number;
}

export interface RetrievedPassage {
  documentName: string;
  passageLabel: string;
  text: string;
  score: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
  modeLabel?: string;
  images?: VisualImageItem[];
  sources?: SourceCitation[];
  analyzedUrl?: string;
  error?: boolean;
}

export interface ConversationThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}
