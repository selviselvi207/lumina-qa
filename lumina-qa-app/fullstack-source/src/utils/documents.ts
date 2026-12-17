import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist";
import type { RetrievedPassage, UploadedDocument } from "../types";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how",
  "in", "is", "it", "of", "on", "or", "that", "the", "this", "to", "was",
  "what", "when", "where", "which", "who", "why", "with", "about", "explain",
  "tell", "me", "give", "details", "please",
]);

export async function extractDocumentText(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "";

  if (ext === "txt" || ext === "md" || ext === "csv" || ext === "json") {
    return file.text();
  }

  if (ext === "pdf") {
    const buffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
    const pages: string[] = [];
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (pageText) {
        pages.push(`[Page ${pageNum}] ${pageText}`);
      }
    }
    return pages.join("\n\n");
  }

  if (ext === "docx") {
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value;
  }

  throw new Error("Unsupported file type. Upload PDF, DOCX, TXT, or MD.");
}

export function chunkDocumentText(text: string): string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(" ");
    if (words.length <= 180) {
      chunks.push(para);
      continue;
    }
    for (let i = 0; i < words.length; i += 140) {
      const slice = words.slice(i, i + 180).join(" ").trim();
      if (slice) chunks.push(slice);
    }
  }
  return chunks;
}

function tokenize(value: string): string[] {
  return value.toLowerCase().match(/[a-z0-9]+(?:'[a-z]+)?/g) ?? [];
}

export function retrieveRelevantPassages(
  question: string,
  documents: UploadedDocument[],
  limit = 6
): RetrievedPassage[] {
  if (documents.length === 0) return [];

  const queryTerms = tokenize(question).filter((t) => !STOP_WORDS.has(t));
  const lowerQuestion = question.toLowerCase();
  const scored: RetrievedPassage[] = [];

  for (const doc of documents) {
    doc.chunks.forEach((chunk, index) => {
      const lowerChunk = chunk.toLowerCase();
      const chunkTerms = new Set(tokenize(chunk));
      let score = 0;

      for (const term of queryTerms) {
        if (chunkTerms.has(term)) score += 1.5;
        if (lowerChunk.includes(term)) score += 0.35;
      }
      if (lowerQuestion.length >= 6 && lowerChunk.includes(lowerQuestion)) {
        score += 3;
      }

      if (score > 0) {
        scored.push({
          documentName: doc.name,
          passageLabel: `Passage ${index + 1}`,
          text: chunk,
          score,
        });
      }
    });
  }

  if (scored.length > 0) {
    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  // Fallback: provide opening passages from each uploaded document so broad questions ("summarize this") always succeed
  const opening: RetrievedPassage[] = [];
  for (const doc of documents) {
    doc.chunks.slice(0, 3).forEach((chunk, idx) => {
      opening.push({
        documentName: doc.name,
        passageLabel: `Passage ${idx + 1}`,
        text: chunk,
        score: 0.1,
      });
    });
  }
  return opening.slice(0, limit);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
