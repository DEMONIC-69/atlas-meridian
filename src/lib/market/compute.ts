import type { GroupId, Headline, Vote } from "@/lib/market/types";

export function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function rsi(closes: number[], period = 14): number | null {
  if (closes.length < period + 1) return null;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gain += diff;
    else loss -= diff;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    avgGain = (avgGain * (period - 1) + Math.max(diff, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-diff, 0)) / period;
  }
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export function sma(closes: number[], period: number): number | null {
  if (closes.length < period) return null;
  let sum = 0;
  for (let i = closes.length - period; i < closes.length; i++) sum += closes[i];
  return sum / period;
}

export function lookbackReturn(closes: number[], days: number): number | null {
  if (closes.length <= days) return null;
  const then = closes[closes.length - 1 - days];
  const now = closes[closes.length - 1];
  if (!then) return null;
  return ((now - then) / then) * 100;
}

const POS =
  /\b(rally|rallies|surge|surges|soar|soars|rebound|rebounds|record|beats|easing|risk-on|upgrade|jumps|climbs|advances)\b/gi;
const NEG =
  /\b(slump|slumps|tumble|tumbles|plunge|plunges|selloff|sell-off|crash|hawkish|recession|sanction|sanctions|risk-off|misses|glut|downgrade|sinks|fears|falls)\b/gi;

export function toneOf(title: string): number {
  const pos = title.match(new RegExp(POS.source, "gi"))?.length ?? 0;
  const neg = title.match(new RegExp(NEG.source, "gi"))?.length ?? 0;
  if (pos + neg === 0) return 0;
  return clamp((pos - neg) / (pos + neg), -1, 1);
}

const GROUP_WORDS: Record<GroupId, RegExp> = {
  forex: /\b(forex|dollar|euro|yen|sterling|dxy|currency|currencies|fx)\b/i,
  gold: /\b(gold|bullion|xau|precious)\b/i,
  commodities: /\b(oil|crude|brent|wti|copper|silver|natural gas|commodity|commodities|opec|glut)\b/i,
  nasdaq: /\b(nasdaq|stocks|equities|equity|s&p|semiconductor|megacap|futures)\b/i,
  rates: /\b(yield|treasury|treasuries|fed\b|fomc|inflation|bond|bonds|rate hike|rate cut)\b/i,
};

export function groupsFor(title: string): GroupId[] {
  const groups: GroupId[] = [];
  (Object.keys(GROUP_WORDS) as GroupId[]).forEach((group) => {
    if (GROUP_WORDS[group].test(title)) groups.push(group);
  });
  return groups;
}

export function sentimentScore(input: {
  ret5: number | null;
  ret20: number | null;
  rsi: number | null;
  news: number;
}): number {
  const mom = input.ret5 == null ? 0 : clamp(input.ret5 / 4, -1, 1);
  const trend = input.ret20 == null ? 0 : clamp(input.ret20 / 8, -1, 1);
  const rsiPart = input.rsi == null ? 0 : clamp((input.rsi - 50) / 25, -1, 1);
  const score = (mom * 0.4 + trend * 0.25 + rsiPart * 0.2 + input.news * 0.15) * 100;
  return Math.round(clamp(score, -100, 100));
}

export function trendVote(
  ret20: number | null,
  ret5: number | null,
  price: number | null,
  sma50: number | null,
): Vote {
  if (price != null && ret20 != null && sma50 != null) {
    if (ret20 > 1.2 && price > sma50) return 1;
    if (ret20 < -1.2 && price < sma50) return -1;
  }
  if (ret5 != null) {
    if (ret5 > 2.2) return 1;
    if (ret5 < -2.2) return -1;
  }
  return 0;
}

export function revertVote(value: number | null): Vote {
  if (value == null) return 0;
  if (value >= 72) return -1;
  if (value <= 28) return 1;
  return 0;
}

export function newsVote(news: number): Vote {
  if (news > 0.2) return 1;
  if (news < -0.2) return -1;
  return 0;
}

export function crossVote(id: string, sentiment: Record<string, number>): Vote {
  const g = (key: string) => sentiment[key] ?? 0;
  let score = 0;
  switch (id) {
    case "gold":
      score = -g("dxy") * 0.45 - g("us10y") * 0.4 - g("nasdaq") * 0.15;
      break;
    case "silver":
      score = g("gold") * 0.55 - g("dxy") * 0.25 - g("us10y") * 0.2;
      break;
    case "nasdaq":
    case "nq":
      score = -g("us10y") * 0.65 - g("dxy") * 0.35;
      break;
    case "oil":
    case "brent":
      score = g("nasdaq") * 0.35 - g("dxy") * 0.25 + g("copper") * 0.15;
      break;
    case "copper":
      score = g("nasdaq") * 0.5 - g("dxy") * 0.3;
      break;
    case "eur":
    case "gbp":
    case "aud":
      score = -g("dxy");
      break;
    case "jpy":
      score = g("dxy") * 0.55 + g("us10y") * 0.45;
      break;
    case "cad":
      score = -g("oil") * 0.45 + g("dxy") * 0.35;
      break;
    case "dxy":
      score = g("us10y") * 0.8;
      break;
    default:
      score = 0;
  }
  if (score > 18) return 1;
  if (score < -18) return -1;
  return 0;
}

export function biasLabel(score: number): "Bid" | "Offered" | "Two-way" {
  if (score >= 15) return "Bid";
  if (score <= -15) return "Offered";
  return "Two-way";
}

export function mean(values: number[]): number {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

export type Weights = { trend: number; revert: number; news: number; cross: number };

export function ensembleNet(
  votes: { trend: Vote; revert: Vote; news: Vote; cross: Vote },
  weights: Weights,
): number {
  const denom = weights.trend + weights.revert + weights.news + weights.cross;
  if (denom <= 0) return 0;
  return (
    (votes.trend * weights.trend +
      votes.revert * weights.revert +
      votes.news * weights.news +
      votes.cross * weights.cross) /
    denom
  );
}

export function sideFromNet(net: number): "long" | "short" | "flat" {
  if (net > 0.2) return "long";
  if (net < -0.2) return "short";
  return "flat";
}

export function newsAverage(group: GroupId, headlines: Headline[]): number {
  const toned = headlines.filter((item) => item.groups.includes(group) && item.tone !== 0);
  if (!toned.length) return 0;
  return toned.reduce((sum, item) => sum + item.tone, 0) / toned.length;
}

export function votesOf(quote: { trend: Vote; revert: Vote; news: number; cross: Vote }) {
  return {
    trend: quote.trend,
    revert: quote.revert,
    news: newsVote(quote.news),
    cross: quote.cross,
  };
}
