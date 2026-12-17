import { FREE_TIER_MODEL, getGeminiClient } from "./gemini";

export interface VisualImageItem {
  dataUrl: string;
  mimeType: string;
  title: string;
  caption: string;
  kind: "photo" | "illustration";
  attribution?: string;
}

export interface ImageGenerationResult {
  images: VisualImageItem[];
  summary: string;
  modeUsed: "photo" | "illustration";
}

const WIKI_HEADERS = {
  "User-Agent": "LuminaQAApp/1.0 (https://lumina-qa.local; educational research assistant)",
  Accept: "application/json",
};

const ALLOWED_IMAGE_HOSTS = new Set([
  "upload.wikimedia.org",
  "commons.wikimedia.org",
  "en.wikipedia.org",
]);

interface PlannedImageIntent {
  mode: "photo" | "illustration";
  searchQueries: string[];
  subjectTitle: string;
  detailedCaption: string;
  illustrationBrief: string;
}

async function planImageRequest(
  prompt: string,
  stylePreference: "auto" | "photo" | "illustration"
): Promise<PlannedImageIntent> {
  const ai = getGeminiClient();

  const interaction = await ai.interactions.create({
    model: FREE_TIER_MODEL,
    store: false,
    system_instruction:
      "You plan direct visual image responses for a user prompt (which may be in English, Tamil, or Tanglish). " +
      "Decide whether the user wants a real-world photograph ('photo' — for real people, places, landmarks, animals, nature, food, vehicles, science objects, historical subjects, products) " +
      "or an original illustration/diagram/logo/poster/fantasy artwork ('illustration'). " +
      "Always produce 3 clean, specific English Wikipedia/Wikimedia search queries for the exact subject, a crisp title, a detailed 2-3 sentence description of the subject, and a vivid visual composition brief for a custom illustration if needed.",
    input: `User image request: "${prompt}"\nUser style preference: "${stylePreference}"`,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          mode: {
            type: "string",
            enum: ["photo", "illustration"],
            description: "Whether a real photograph or custom illustration fits best.",
          },
          searchQueries: {
            type: "array",
            items: { type: "string" },
            description: "2 to 3 concise English search terms for Wikimedia/Wikipedia.",
          },
          subjectTitle: {
            type: "string",
            description: "Short clean title for the image.",
          },
          detailedCaption: {
            type: "string",
            description: "Informative 2-3 sentence caption matching the user's request.",
          },
          illustrationBrief: {
            type: "string",
            description: "Rich art direction brief (palette, lighting, layers, focal point, details).",
          },
        },
        required: [
          "mode",
          "searchQueries",
          "subjectTitle",
          "detailedCaption",
          "illustrationBrief",
        ],
      },
    },
  });

  const raw = interaction.output_text?.trim() || "{}";
  const parsed = JSON.parse(raw) as Partial<PlannedImageIntent>;
  const resolvedMode =
    stylePreference === "photo"
      ? "photo"
      : stylePreference === "illustration"
        ? "illustration"
        : parsed.mode === "illustration"
          ? "illustration"
          : "photo";

  return {
    mode: resolvedMode,
    searchQueries:
      Array.isArray(parsed.searchQueries) && parsed.searchQueries.length > 0
        ? parsed.searchQueries.slice(0, 3)
        : [prompt],
    subjectTitle: parsed.subjectTitle?.trim() || prompt.slice(0, 60),
    detailedCaption:
      parsed.detailedCaption?.trim() || `Visual image created for "${prompt}".`,
    illustrationBrief:
      parsed.illustrationBrief?.trim() ||
      `Detailed editorial illustration of ${prompt} with rich lighting and layered depth.`,
  };
}

function isAllowedWikimediaUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      (ALLOWED_IMAGE_HOSTS.has(parsed.hostname) ||
        parsed.hostname.endsWith(".wikimedia.org"))
    );
  } catch {
    return false;
  }
}

async function fetchImageAsDataUrl(
  imageUrl: string
): Promise<{ dataUrl: string; mimeType: string } | null> {
  if (!isAllowedWikimediaUrl(imageUrl)) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(imageUrl, {
      headers: { "User-Agent": WIKI_HEADERS["User-Agent"] },
      signal: controller.signal,
      redirect: "follow",
    });
    if (!res.ok) return null;

    // Verify final URL after any redirect stays on Wikimedia
    if (res.url && !isAllowedWikimediaUrl(res.url)) return null;

    const contentType = (res.headers.get("content-type") || "image/jpeg").split(";")[0].trim();
    if (!contentType.startsWith("image/")) return null;

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > 6 * 1024 * 1024) {
      return null;
    }

    const base64 = Buffer.from(arrayBuf).toString("base64");
    return {
      dataUrl: `data:${contentType};base64,${base64}`,
      mimeType: contentType,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function searchWikipediaImages(
  query: string
): Promise<Array<{ url: string; title: string; attribution: string }>> {
  const results: Array<{ url: string; title: string; attribution: string }> = [];
  const seen = new Set<string>();

  // 1. Wikipedia pageimages API (high precision for real-world topics)
  try {
    const wikiUrl = new URL("https://en.wikipedia.org/w/api.php");
    wikiUrl.searchParams.set("action", "query");
    wikiUrl.searchParams.set("format", "json");
    wikiUrl.searchParams.set("generator", "search");
    wikiUrl.searchParams.set("gsrsearch", query);
    wikiUrl.searchParams.set("gsrlimit", "5");
    wikiUrl.searchParams.set("prop", "pageimages|info");
    wikiUrl.searchParams.set("piprop", "thumbnail");
    wikiUrl.searchParams.set("pithumbsize", "1200");

    const res = await fetch(wikiUrl, { headers: WIKI_HEADERS });
    if (res.ok) {
      const data = (await res.json()) as {
        query?: {
          pages?: Record<
            string,
            { title?: string; index?: number; thumbnail?: { source?: string; width?: number; height?: number } }
          >;
        };
      };
      const pages = Object.values(data.query?.pages ?? []).sort(
        (a, b) => (a.index ?? 99) - (b.index ?? 99)
      );
      for (const page of pages) {
        const src = page.thumbnail?.source;
        const w = page.thumbnail?.width ?? 0;
        if (
          src &&
          w >= 280 &&
          !src.toLowerCase().endsWith(".svg") &&
          !src.toLowerCase().includes("flag_of") &&
          !seen.has(src)
        ) {
          seen.add(src);
          results.push({
            url: src,
            title: page.title || query,
            attribution: "Wikimedia Commons / Wikipedia",
          });
        }
      }
    }
  } catch {
    // Fall through to Wikimedia Commons search
  }

  // 2. Wikimedia Commons file search for additional crisp photographs
  if (results.length < 2) {
    try {
      const commonsUrl = new URL("https://commons.wikimedia.org/w/api.php");
      commonsUrl.searchParams.set("action", "query");
      commonsUrl.searchParams.set("format", "json");
      commonsUrl.searchParams.set("generator", "search");
      commonsUrl.searchParams.set("gsrsearch", `${query} filetype:bitmap`);
      commonsUrl.searchParams.set("gsrnamespace", "6");
      commonsUrl.searchParams.set("gsrlimit", "5");
      commonsUrl.searchParams.set("prop", "imageinfo");
      commonsUrl.searchParams.set("iiprop", "url|mime|size");
      commonsUrl.searchParams.set("iiurlwidth", "1200");

      const res = await fetch(commonsUrl, { headers: WIKI_HEADERS });
      if (res.ok) {
        const data = (await res.json()) as {
          query?: {
            pages?: Record<
              string,
              {
                title?: string;
                index?: number;
                imageinfo?: Array<{
                  thumburl?: string;
                  url?: string;
                  mime?: string;
                  width?: number;
                }>;
              }
            >;
          };
        };
        const pages = Object.values(data.query?.pages ?? []).sort(
          (a, b) => (a.index ?? 99) - (b.index ?? 99)
        );
        for (const page of pages) {
          const info = page.imageinfo?.[0];
          const src = info?.thumburl || info?.url;
          const mime = info?.mime || "";
          if (
            src &&
            (mime === "image/jpeg" || mime === "image/png" || mime === "image/webp") &&
            (info?.width ?? 0) >= 320 &&
            !seen.has(src)
          ) {
            seen.add(src);
            const cleanTitle = (page.title || query)
              .replace(/^File:/i, "")
              .replace(/\.[^.]+$/, "")
              .replace(/_/g, " ");
            results.push({
              url: src,
              title: cleanTitle,
              attribution: "Wikimedia Commons",
            });
          }
        }
      }
    } catch {
      // Ignore network hiccups
    }
  }

  return results;
}

function sanitizeSvgMarkup(raw: string): string | null {
  const match = raw.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;

  let svg = match[0];
  // Remove dangerous elements completely
  svg = svg.replace(/<(script|iframe|object|embed|foreignObject|audio|video)[\s\S]*?<\/\1>/gi, "");
  svg = svg.replace(/<(script|iframe|object|embed|foreignObject)[^>]*\/?>/gi, "");
  // Strip inline event handlers
  svg = svg.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  // Strip javascript: or external http(s): href/src references inside SVG
  svg = svg.replace(/(?:xlink:)?href\s*=\s*(?:"(?:javascript:|https?:)[^"]*"|'(?:javascript:|https?:)[^']*')/gi, "");

  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 1024 768"');
  }

  return svg;
}

async function createBespokeIllustration(
  prompt: string,
  plan: PlannedImageIntent
): Promise<VisualImageItem> {
  const ai = getGeminiClient();

  const interaction = await ai.interactions.create({
    model: FREE_TIER_MODEL,
    store: false,
    system_instruction:
      "You are an award-winning editorial illustrator and visual designer. " +
      "Create a rich, museum-grade standalone SVG illustration for the requested subject. " +
      "Rules:\n" +
      "1. Output ONLY valid <svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1024 768\" width=\"1024\" height=\"768\">...</svg> markup.\n" +
      "2. Use layered <defs> linearGradient and radialGradient lighting, subtle shadows, organic bezier <path> shapes, atmospheric depth, rich foreground/midground/background composition, and crisp visual storytelling.\n" +
      "3. If the user asks for a diagram, architecture, chart, or educational visual, include clear legible typography labels with high contrast.\n" +
      "4. Never use <script>, external URLs, <image> tags, or event handlers.\n" +
      "5. Make the artwork visually stunning, complete, and faithful to the prompt.",
    input: `Create a high-detail visual illustration for: "${prompt}".\nArt direction: ${plan.illustrationBrief}\nTitle: ${plan.subjectTitle}`,
  });

  const sanitized = sanitizeSvgMarkup(interaction.output_text || "");
  const finalSvg =
    sanitized ||
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 768" width="1024" height="768">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e5efe9"/>
          <stop offset="55%" stop-color="#d4e4dc"/>
          <stop offset="100%" stop-color="#c9cde0"/>
        </linearGradient>
      </defs>
      <rect width="1024" height="768" fill="url(#bg)"/>
      <circle cx="512" cy="340" r="150" fill="#587d70" opacity="0.18"/>
      <circle cx="512" cy="340" r="96" fill="#587d70" opacity="0.28"/>
      <text x="512" y="545" text-anchor="middle" font-family="Georgia, serif" font-size="38" fill="#26353d">${plan.subjectTitle.replace(/[<>&"]/g, "")}</text>
    </svg>`;

  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(finalSvg, "utf-8").toString("base64")}`;

  return {
    dataUrl,
    mimeType: "image/svg+xml",
    title: plan.subjectTitle,
    caption: plan.detailedCaption,
    kind: "illustration",
    attribution: "Generated Vector Artwork",
  };
}

export async function generateDirectVisualImages(
  prompt: string,
  stylePreference: "auto" | "photo" | "illustration" = "auto"
): Promise<ImageGenerationResult> {
  const plan = await planImageRequest(prompt, stylePreference);

  if (plan.mode === "photo") {
    const candidates: Array<{ url: string; title: string; attribution: string }> = [];
    const seenUrls = new Set<string>();

    for (const q of plan.searchQueries) {
      const found = await searchWikipediaImages(q);
      for (const item of found) {
        if (!seenUrls.has(item.url)) {
          seenUrls.add(item.url);
          candidates.push(item);
        }
      }
      if (candidates.length >= 3) break;
    }

    const embeddedImages: VisualImageItem[] = [];
    for (const candidate of candidates.slice(0, 2)) {
      const fetched = await fetchImageAsDataUrl(candidate.url);
      if (fetched) {
        embeddedImages.push({
          dataUrl: fetched.dataUrl,
          mimeType: fetched.mimeType,
          title: candidate.title,
          caption: plan.detailedCaption,
          kind: "photo",
          attribution: candidate.attribution,
        });
      }
    }

    if (embeddedImages.length > 0) {
      return {
        images: embeddedImages,
        summary: plan.detailedCaption,
        modeUsed: "photo",
      };
    }
  }

  // Illustration mode or seamless visual fallback when no real photo is found
  const artwork = await createBespokeIllustration(prompt, plan);
  return {
    images: [artwork],
    summary: plan.detailedCaption,
    modeUsed: "illustration",
  };
}

export function looksLikeImageRequest(question: string): boolean {
  const normalized = question.toLowerCase().trim();
  // Do not hijack URL analysis requests
  if (/https?:\/\//i.test(normalized)) return false;

  const patterns = [
    /\b(generate|create|draw|make|show|give|send|paint|design|render|sketch)\b.{0,30}\b(image|images|photo|photos|picture|pictures|pic|pics|wallpaper|illustration|diagram|logo|poster|artwork|drawing)\b/i,
    /\b(image|photo|picture|pic|wallpaper|diagram|logo|poster)\s+(of|for|about|showing)\b/i,
    /\b(image|photo|picture|padam|pic)\s*(ya|a|ah)?\s*(kodu|thaa|tha|venum|kaatu|kaattu|send|show|give)\b/i,
    /\b(kodu|thaa|venum|kaatu)\b.{0,20}\b(image|photo|picture|padam|pic)\b/i,
    /^(image|photo|picture|pic)\s*[:\-]\s*/i,
  ];

  return patterns.some((regex) => regex.test(normalized));
}
