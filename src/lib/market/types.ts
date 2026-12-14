export type GroupId = "forex" | "gold" | "commodities" | "nasdaq" | "rates";

export type DeskId = "bloomberg" | "whales" | "juice" | "delta" | "cnbc" | "yahoo";

export type Vote = -1 | 0 | 1;

export type Quality = "live" | "close" | "stale" | "missing";

export type Bar = { t: number; c: number };

export type Quote = {
  id: string;
  symbol: string;
  label: string;
  pair: string;
  group: GroupId;
  price: number | null;
  changePct: number | null;
  time: number | null;
  currency: string;
  bars: Bar[];
  rsi: number | null;
  sma20: number | null;
  sma50: number | null;
  ret5: number | null;
  ret20: number | null;
  hi52: number | null;
  lo52: number | null;
  dayHigh: number | null;
  dayLow: number | null;
  frank: number | null;
  frankGapPct: number | null;
  news: number;
  sentiment: number;
  trend: Vote;
  revert: Vote;
  cross: Vote;
  quality: Quality;
};

export type GroupCard = {
  id: Exclude<GroupId, "rates">;
  label: string;
  caption: string;
  score: number;
  bias: "Bid" | "Offered" | "Two-way";
  leadId: string;
  drivers: string[];
};

export type Headline = {
  id: string;
  title: string;
  source: string;
  url: string;
  time: number;
  desks: DeskId[];
  groups: GroupId[];
  tone: number;
};

export type CalEvent = {
  id: string;
  title: string;
  country: string;
  impact: "High" | "Medium";
  time: number;
  forecast: string;
  previous: string;
};

export type SourceHealth = {
  id: string;
  label: string;
  ok: boolean;
  detail: string;
};

export type GateStatus = "pass" | "watch" | "fail";

export type Gate = {
  status: GateStatus;
  notes: string[];
};

export type Snapshot = {
  fetchedAt: number;
  quotes: Quote[];
  groups: GroupCard[];
  headlines: Headline[];
  calendar: CalEvent[];
  sources: SourceHealth[];
  gate: Gate;
};
