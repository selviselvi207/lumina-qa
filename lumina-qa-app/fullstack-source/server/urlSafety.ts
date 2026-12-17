import net from "node:net";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata",
  "instance-data",
  "0.0.0.0",
]);

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((segment) => Number(segment));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized === "::") return true;
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
  if (normalized.startsWith("fe80")) return true;
  if (normalized.startsWith("::ffff:")) {
    return isPrivateIpv4(normalized.slice(7));
  }
  return false;
}

export function validatePublicUrl(rawInput: string): { ok: true; url: string } | { ok: false; reason: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, reason: "Please enter a valid website URL." };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, reason: "The URL format is not valid. Example: https://example.com" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: "Only http:// and https:// URLs are supported." };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/\.$/, "");
  if (!hostname || hostname.length > 253) {
    return { ok: false, reason: "Invalid hostname." };
  }

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".localhost")
  ) {
    return { ok: false, reason: "Private or local network URLs cannot be analyzed." };
  }

  const ipVersion = net.isIP(hostname.replace(/^\[|\]$/g, ""));
  if (ipVersion === 4 && isPrivateIpv4(hostname)) {
    return { ok: false, reason: "Private IPv4 addresses cannot be analyzed." };
  }
  if (ipVersion === 6 && isPrivateIpv6(hostname.replace(/^\[|\]$/g, ""))) {
    return { ok: false, reason: "Private IPv6 addresses cannot be analyzed." };
  }

  if (!hostname.includes(".")) {
    return { ok: false, reason: "Please enter a full public domain name (e.g., wikipedia.org)." };
  }

  return { ok: true, url: parsed.toString() };
}

export function extractPublicUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>()[\]"']+/gi) ?? [];
  const valid: string[] = [];
  const seen = new Set<string>();

  for (const raw of matches) {
    const cleaned = raw.replace(/[.,;!?]+$/, "");
    const check = validatePublicUrl(cleaned);
    if (check.ok && !seen.has(check.url)) {
      seen.add(check.url);
      valid.push(check.url);
    }
  }
  return valid;
}
