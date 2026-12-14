import type { Quality, Vote } from "@/lib/market/types";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const signedUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
  signDisplay: "exceptZero",
});

export function formatPx(id: string, value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "—";
  if (id === "us10y") return value.toFixed(3);
  if (id === "jpy" || id === "natgas" || id === "silver" || id === "copper") {
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
  }
  if (value >= 1000) {
    return value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
  if (value >= 20) {
    return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  return value.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
}

export function formatPct(value: number | null, digits = 2): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(digits)}%`;
}

export function formatScore(value: number): string {
  if (value > 0) return `+${value}`;
  return String(value);
}

export function formatUsd(value: number): string {
  return usd.format(value);
}

export function formatSignedUsd(value: number): string {
  return signedUsd.format(value);
}

export function toneClass(value: number, dead = 8): string {
  if (value > dead) return "text-pine";
  if (value < -dead) return "text-clay";
  return "text-mist";
}

export function voteWord(vote: Vote): string {
  if (vote > 0) return "Long";
  if (vote < 0) return "Short";
  return "Flat";
}

export function qualityWord(quality: Quality): string {
  if (quality === "live") return "Live";
  if (quality === "close") return "Last close";
  if (quality === "stale") return "Stale";
  return "Missing";
}

export function ago(ts: number, now: number): string {
  if (!ts) return "";
  const minutes = Math.round((now - ts) / 60000);
  if (Math.abs(minutes) < 1) return "just now";
  if (minutes < 60 && minutes > 0) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 48 && hours > 0) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days > 0) return `${days}d`;
  return "ahead";
}

export function localDay(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function zoneClock(timeZone: string, now: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(new Date(now));
}

export function nyCashOpen(now: number): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(now));
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = pick("weekday");
  if (weekday === "Sat" || weekday === "Sun") return false;
  const minutes = Number(pick("hour")) * 60 + Number(pick("minute"));
  return minutes >= 9 * 60 + 30 && minutes < 16 * 60;
}

export function eventWhen(ts: number): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(ts));
}
