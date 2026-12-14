import type { DeskId, Headline } from "@/lib/market/types";
import { groupsFor, toneOf } from "@/lib/market/compute";

export type FeedName = "yahoo" | "cnbc" | "bloomberg" | "desks";

function decode(value: string): string {
  return value
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, '"')
    .replace(/&#39;|'/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function tag(xml: string, name: string): string | null {
  const match = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return match ? match[1].trim() : null;
}

function hash(text: string): string {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function splitSource(title: string, fallback: string): { title: string; source: string } {
  const cleaned = title.replace(/\s+-\s+Google News$/, "").trim();
  const idx = cleaned.lastIndexOf(" - ");
  if (idx > 20) {
    return { title: cleaned.slice(0, idx).trim(), source: cleaned.slice(idx + 3).trim() };
  }
  return { title: cleaned, source: fallback };
}

export function tagDesks(title: string, source: string, feed: FeedName): DeskId[] {
  const hay = `${title} ${source}`.toLowerCase();
  const desks: DeskId[] = [];
  if (feed === "bloomberg" || hay.includes("bloomberg")) desks.push("bloomberg");
  if (hay.includes("unusual whale")) desks.push("whales");
  if (hay.includes("financial juice") || hay.includes("financialjuice")) desks.push("juice");
  if (hay.includes("walter bloomberg") || hay.includes("deltaone") || hay.includes("@deltaone")) {
    desks.push("delta");
  }
  if (feed === "cnbc" || source.toLowerCase().includes("cnbc")) desks.push("cnbc");
  if (feed === "yahoo") desks.push("yahoo");
  return [...new Set(desks)];
}

export function parseRss(xml: string, feed: FeedName, fallbackSource: string): Headline[] {
  const chunks = xml.split(/<item[\s>]/i).slice(1);
  const items: Headline[] = [];
  for (const chunk of chunks) {
    const body = chunk.split(/<\/item>/i)[0] ?? chunk;
    const rawTitle = tag(body, "title");
    if (!rawTitle) continue;
    const decoded = decode(rawTitle);
    if (!decoded || decoded === "Google News") continue;
    const { title, source } = splitSource(decoded, fallbackSource);
    const link = decode(tag(body, "link") ?? "");
    const stamp = Date.parse(decode(tag(body, "pubDate") ?? tag(body, "dc:date") ?? ""));
    items.push({
      id: hash(title.toLowerCase()),
      title,
      source,
      url: link.startsWith("http") ? link : "",
      time: Number.isFinite(stamp) ? stamp : 0,
      desks: tagDesks(title, source, feed),
      groups: groupsFor(`${title} ${source}`),
      tone: toneOf(title),
    });
  }
  return items;
}

const DESK_PRIORITY: DeskId[] = ["bloomberg", "whales", "juice", "delta"];

export function selectHeadlines(items: Headline[]): Headline[] {
  const sorted = [...items].sort((a, b) => b.time - a.time);
  const picked: Headline[] = [];
  const seen = new Set<string>();
  const push = (item: Headline) => {
    if (seen.has(item.id)) return;
    seen.add(item.id);
    picked.push(item);
  };
  for (const desk of DESK_PRIORITY) {
    const hit = sorted.find((item) => item.desks.includes(desk));
    if (hit) push(hit);
  }
  for (const item of sorted) {
    if (picked.length >= 18) break;
    push(item);
  }
  return picked.sort((a, b) => b.time - a.time).slice(0, 18);
}
