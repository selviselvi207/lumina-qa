import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { createServer as createViteServer } from "vite";
import {
  extractCitations,
  formatGeminiError,
  FREE_TIER_MODEL,
  getGeminiClient,
} from "./server/gemini";
import {
  generateDirectVisualImages,
  looksLikeImageRequest,
} from "./server/imageEngine";
import {
  extractPublicUrlsFromText,
  validatePublicUrl,
} from "./server/urlSafety";
import { buildAppSourceZip } from "./server/zipExport";

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();

interface IncomingHistoryItem {
  role: "user" | "assistant";
  text: string;
}

interface IncomingDocPassage {
  documentName: string;
  passageLabel: string;
  text: string;
}

function sanitizeHistory(raw: unknown): IncomingHistoryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is IncomingHistoryItem =>
        typeof item === "object" &&
        item !== null &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.text === "string" &&
        item.text.trim().length > 0
    )
    .slice(-8)
    .map((item) => ({
      role: item.role,
      text: item.text.slice(0, 3500),
    }));
}

function sanitizePassages(raw: unknown): IncomingDocPassage[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is IncomingDocPassage =>
        typeof item === "object" &&
        item !== null &&
        typeof item.documentName === "string" &&
        typeof item.text === "string"
    )
    .slice(0, 12)
    .map((item) => ({
      documentName: item.documentName.slice(0, 160),
      passageLabel:
        typeof item.passageLabel === "string"
          ? item.passageLabel.slice(0, 60)
          : "Excerpt",
      text: item.text.slice(0, 2200),
    }));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "8mb" }));

  // 1. Live Q&A + Smart Router (Live Web Search, Auto URL Deep-Dive, Auto Direct Image, Document Q&A)
  app.post("/api/ask", async (req, res) => {
    try {
      const question =
        typeof req.body?.question === "string" ? req.body.question.trim() : "";
      const mode =
        req.body?.mode === "documents" ||
        req.body?.mode === "url" ||
        req.body?.mode === "image"
          ? req.body.mode
          : "smart";
      const imageStyle =
        req.body?.imageStyle === "photo" || req.body?.imageStyle === "illustration"
          ? req.body.imageStyle
          : "auto";

      if (!question || question.length > 6000) {
        return res
          .status(400)
          .json({ error: "Please enter a question (up to 6,000 characters)." });
      }

      // Direct image routing: return actual embedded visual images, never links
      if (mode === "image" || (mode === "smart" && looksLikeImageRequest(question))) {
        const result = await generateDirectVisualImages(question, imageStyle);
        return res.json({
          kind: "image",
          answer: result.summary,
          images: result.images,
          sources: [],
          modeLabel:
            result.modeUsed === "photo"
              ? "Direct Visual Photo"
              : "Direct Visual Illustration",
        });
      }

      const ai = getGeminiClient();
      const history = sanitizeHistory(req.body?.history);
      const passages = sanitizePassages(req.body?.docPassages);
      const uploadedFileNames = Array.isArray(req.body?.documentNames)
        ? req.body.documentNames
            .filter((n: unknown): n is string => typeof n === "string")
            .slice(0, 20)
        : [];

      const detectedUrls = extractPublicUrlsFromText(question);

      // Build conversation context cleanly
      const conversationContext =
        history.length > 0
          ? `Recent conversation:\n${history
              .map((h) => `${h.role === "user" ? "User" : "Assistant"}: ${h.text}`)
              .join("\n\n")}\n\n`
          : "";

      // Document-only Q&A mode
      if (mode === "documents") {
        if (passages.length === 0) {
          return res.status(400).json({
            error:
              "Upload at least one document (PDF, DOCX, TXT, or MD) to ask document-grounded questions.",
          });
        }

        const docBlock = passages
          .map(
            (p, idx) =>
              `[Source ${idx + 1}: ${p.documentName} — ${p.passageLabel}]\n${p.text}`
          )
          .join("\n\n");

        const interaction = await ai.interactions.create({
          model: FREE_TIER_MODEL,
          store: false,
          system_instruction:
            "You are Lumina Q&A, an expert document research assistant. " +
            "Answer the user's question in thorough, structured, crystal-clear detail grounded strictly in the provided document excerpts. " +
            "Use clean Markdown headings, bullet points, and cite the exact document name and passage label inline (e.g., [Report.pdf — Passage 3]). " +
            "If the documents do not contain the answer, clearly state what is missing rather than guessing. " +
            "Match the user's language (English, Tamil, or Tanglish).",
          input: `${conversationContext}Uploaded Documents (${uploadedFileNames.join(", ")}):\n\n${docBlock}\n\nUser Question: ${question}`,
        });

        return res.json({
          kind: "text",
          answer:
            interaction.output_text?.trim() ||
            "No matching details were found in the uploaded documents.",
          images: [],
          sources: [],
          modeLabel: "Document Q&A",
        });
      }

      // Smart Live Q&A (with optional URL context + optional uploaded document context + live Google Search)
      const tools: Array<{ type: "google_search" } | { type: "url_context" }> = [
        { type: "google_search" },
      ];
      if (detectedUrls.length > 0) {
        tools.push({ type: "url_context" });
      }

      const docHint =
        passages.length > 0
          ? `\n\nRelevant excerpts from the user's uploaded documents:\n${passages
              .map(
                (p, idx) =>
                  `[Doc ${idx + 1}: ${p.documentName} — ${p.passageLabel}]\n${p.text}`
              )
              .join("\n\n")}\n`
          : "";

      const urlInstruction =
        detectedUrls.length > 0
          ? "The user included URL(s). Read the URL content thoroughly using url_context and google_search and deliver a complete, well-structured report covering: 1) Overview & Purpose, 2) Complete Key Details & Features/Facts, 3) Structure & Important Information, 4) Key Takeaways & Practical Insights. "
          : "";

      const interaction = await ai.interactions.create({
        model: FREE_TIER_MODEL,
        store: false,
        tools,
        system_instruction:
          "You are Lumina Q&A, a live real-time knowledge and research assistant. " +
          "Always use live Google Search grounding to verify facts, current dates, prices, news, technical specifications, and real-world details so your answer is accurate and up to date. " +
          "Give comprehensive, well-organized, deeply detailed answers with clear Markdown headings, bullet points, concrete numbers/examples, and practical takeaways — never give thin one-line replies. " +
          urlInstruction +
          "If the user writes in Tamil or Tanglish (Tamil written in English letters), reply naturally and clearly in their preferred style while keeping technical terms crisp and readable. " +
          "Never invent facts or fake links.",
        input: `${conversationContext}${docHint}Current Date: ${new Date().toISOString().slice(0, 10)}\nUser Question: ${question}`,
      });

      const sources = extractCitations(interaction);

      return res.json({
        kind: "text",
        answer:
          interaction.output_text?.trim() ||
          "I could not produce a response for that query. Please try rephrasing.",
        images: [],
        sources,
        analyzedUrls: detectedUrls,
        modeLabel:
          detectedUrls.length > 0
            ? "Live URL Deep-Dive"
            : passages.length > 0
              ? "Live Web + Documents"
              : "Live Web Search",
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Dedicated Full URL Intelligence Inspector
  app.post("/api/analyze-url", async (req, res) => {
    try {
      const rawUrl = typeof req.body?.url === "string" ? req.body.url : "";
      const focusQuestion =
        typeof req.body?.focusQuestion === "string"
          ? req.body.focusQuestion.trim().slice(0, 1000)
          : "";

      const check = validatePublicUrl(rawUrl);
      if (!check.ok) {
        return res.status(400).json({ error: check.reason });
      }

      const ai = getGeminiClient();
      const prompt = focusQuestion
        ? `Analyze this URL completely: ${check.url}\n\nSpecific user focus: ${focusQuestion}`
        : `Analyze this URL completely and explain everything about it in full detail: ${check.url}`;

      const interaction = await ai.interactions.create({
        model: FREE_TIER_MODEL,
        store: false,
        tools: [{ type: "url_context" }, { type: "google_search" }],
        system_instruction:
          "You are Lumina URL Inspector. Inspect the provided public URL thoroughly using url_context and google_search and deliver a comprehensive, accurate breakdown in clean Markdown with these sections:\n" +
          "## Overview & Core Purpose\n" +
          "## Complete Key Details & Facts\n" +
          "## Main Sections, Features, or Offerings\n" +
          "## Audience, Credibility & Background\n" +
          "## Key Takeaways & Practical Summary\n" +
          "If the user asked a specific focus question, answer it thoroughly first. Match the user's language if they wrote in Tamil or Tanglish.",
        input: prompt,
      });

      const sources = extractCitations(interaction);

      return res.json({
        kind: "url-report",
        url: check.url,
        answer:
          interaction.output_text?.trim() ||
          "Unable to extract details from this URL. Make sure the page is publicly accessible.",
        sources,
        modeLabel: "Full URL Analysis",
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Dedicated Direct Image Endpoint (always returns embedded image data, never raw links)
  app.post("/api/image", async (req, res) => {
    try {
      const prompt =
        typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
      const stylePreference =
        req.body?.stylePreference === "photo" ||
        req.body?.stylePreference === "illustration"
          ? req.body.stylePreference
          : "auto";

      if (!prompt || prompt.length > 2000) {
        return res
          .status(400)
          .json({ error: "Please describe the image you want to see." });
      }

      const result = await generateDirectVisualImages(prompt, stylePreference);
      return res.json({
        kind: "image",
        answer: result.summary,
        images: result.images,
        sources: [],
        modeLabel:
          result.modeUsed === "photo"
            ? "Direct Visual Photo"
            : "Direct Visual Illustration",
      });
    } catch (error) {
      const formatted = formatGeminiError(error);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. Download Full App as ZIP Archive
  app.get("/api/download-zip", async (_req, res) => {
    try {
      const zipBuffer = await buildAppSourceZip(ROOT_DIR);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="lumina-qa-app.zip"'
      );
      res.setHeader("Content-Length", String(zipBuffer.length));
      return res.send(zipBuffer);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to package ZIP archive.";
      return res.status(500).json({ error: message });
    }
  });

  // Mount Vite middleware in development or serve built dist/ in production
  const isProd = process.env.NODE_ENV === "production";
  const distPath = path.resolve(ROOT_DIR, "dist");

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lumina Q&A server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
