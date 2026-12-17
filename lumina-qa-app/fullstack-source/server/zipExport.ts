import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import { buildStandaloneHtml } from "./standaloneHtml";

const ALLOWED_ROOT_FILES = [
  "package.json",
  "tsconfig.json",
  "vite.config.ts",
  "index.html",
  "server.ts",
  "metadata.json",
  "README.md",
  ".env.example",
  ".gitignore",
];

const ALLOWED_ROOT_DIRS = ["src", "server"];

const BLOCKED_NAMES = new Set([
  ".env",
  ".env.local",
  ".env.production",
  "node_modules",
  "dist",
  ".git",
]);

function isInsideRoot(rootDir: string, targetPath: string): boolean {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(targetPath);
  return (
    resolvedTarget === resolvedRoot ||
    resolvedTarget.startsWith(resolvedRoot + path.sep)
  );
}

function addDirectoryToZip(
  zip: JSZip,
  rootDir: string,
  dirRelative: string
): void {
  const fullDir = path.resolve(rootDir, dirRelative);
  if (!isInsideRoot(rootDir, fullDir) || !fs.existsSync(fullDir)) return;

  const entries = fs.readdirSync(fullDir, { withFileTypes: true });
  for (const entry of entries) {
    if (BLOCKED_NAMES.has(entry.name)) continue;
    if (entry.name.startsWith(".") && entry.name !== ".env.example") continue;

    const relPath = path.join(dirRelative, entry.name);
    const absPath = path.resolve(rootDir, relPath);
    if (!isInsideRoot(rootDir, absPath)) continue;

    if (entry.isDirectory()) {
      addDirectoryToZip(zip, rootDir, relPath);
    } else if (entry.isFile()) {
      const content = fs.readFileSync(absPath);
      zip.file(relPath.split(path.sep).join("/"), content);
    }
  }
}

export async function buildAppSourceZip(rootDir: string): Promise<Buffer> {
  const zip = new JSZip();
  const folder = zip.folder("lumina-qa-app");
  if (!folder) {
    throw new Error("Could not initialize ZIP archive.");
  }

  // 1. Root index.html is 100% self-contained so double-clicking it in Brave, Chrome, or Edge works immediately!
  folder.file("index.html", buildStandaloneHtml());

  // 2. Plain-language quick start guide
  folder.file(
    "HOW-TO-OPEN.txt",
    [
      "Lumina Q&A — Ready to Open in Brave / Chrome / Edge",
      "====================================================",
      "",
      "1. Double-click index.html to open Lumina Q&A directly in Brave (no server or install needed).",
      "2. Features ready immediately inside Brave:",
      "   - Live Q&A (real-time web knowledge, weather, dictionary, deep follow-up details)",
      "   - URL Inspector (paste any https:// URL for complete site details & visual preview)",
      "   - Image Studio (renders actual visual photos & artwork directly — never raw links)",
      "   - Document Q&A (upload PDF, DOCX, TXT, or MD files)",
      "",
      "Optional Full-Stack Source:",
      "The /fullstack-source folder contains the complete React + Express + Gemini Node.js codebase",
      "if you want to run it with `npm install && npm run dev`.",
      "",
    ].join("\n")
  );

  // 3. Also include the full React + Express source code neatly inside fullstack-source/
  const sourceFolder = folder.folder("fullstack-source");
  if (sourceFolder) {
    for (const fileName of ALLOWED_ROOT_FILES) {
      const absPath = path.resolve(rootDir, fileName);
      if (isInsideRoot(rootDir, absPath) && fs.existsSync(absPath)) {
        const stat = fs.statSync(absPath);
        if (stat.isFile()) {
          sourceFolder.file(fileName, fs.readFileSync(absPath));
        }
      }
    }

    for (const dirName of ALLOWED_ROOT_DIRS) {
      addDirectoryToZip(sourceFolder, rootDir, dirName);
    }
  }

  return zip.generateAsync({
    type: "nodebuffer",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
}
