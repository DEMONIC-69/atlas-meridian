import type { GroupId } from "@/lib/market/types";

export type FrankMode = "direct" | "invert";

export type Instrument = {
  id: string;
  symbol: string;
  label: string;
  pair: string;
  group: GroupId;
  frank?: FrankMode;
  frankKey?: string;
};

export const UNIVERSE: Instrument[] = [
  { id: "eur", symbol: "EURUSD=X", label: "Euro", pair: "EUR/USD", group: "forex", frank: "invert", frankKey: "EUR" },
  { id: "gbp", symbol: "GBPUSD=X", label: "Sterling", pair: "GBP/USD", group: "forex", frank: "invert", frankKey: "GBP" },
  { id: "jpy", symbol: "USDJPY=X", label: "Yen", pair: "USD/JPY", group: "forex", frank: "direct", frankKey: "JPY" },
  { id: "aud", symbol: "AUDUSD=X", label: "Aussie", pair: "AUD/USD", group: "forex", frank: "invert", frankKey: "AUD" },
  { id: "cad", symbol: "USDCAD=X", label: "Loonie", pair: "USD/CAD", group: "forex", frank: "direct", frankKey: "CAD" },
  { id: "dxy", symbol: "DX-Y.NYB", label: "Dollar index", pair: "DXY", group: "forex" },
  { id: "gold", symbol: "GC=F", label: "Gold", pair: "XAU", group: "gold" },
  { id: "silver", symbol: "SI=F", label: "Silver", pair: "XAG", group: "commodities" },
  { id: "oil", symbol: "CL=F", label: "WTI", pair: "CL", group: "commodities" },
  { id: "brent", symbol: "BZ=F", label: "Brent", pair: "BZ", group: "commodities" },
  { id: "copper", symbol: "HG=F", label: "Copper", pair: "HG", group: "commodities" },
  { id: "natgas", symbol: "NG=F", label: "Nat gas", pair: "NG", group: "commodities" },
  { id: "nasdaq", symbol: "^IXIC", label: "Nasdaq", pair: "IXIC", group: "nasdaq" },
  { id: "nq", symbol: "NQ=F", label: "Nasdaq fut.", pair: "NQ", group: "nasdaq" },
  { id: "us10y", symbol: "^TNX", label: "US 10-year", pair: "US10Y", group: "rates" },
];

export const GROUP_ORDER: GroupId[] = ["forex", "gold", "commodities", "nasdaq", "rates"];

export const GROUP_LABEL: Record<GroupId, string> = {
  forex: "Forex",
  gold: "Gold",
  commodities: "Commodities",
  nasdaq: "Nasdaq",
  rates: "Rates",
};

export const CORE_IDS = ["nasdaq", "gold", "eur", "oil"] as const;

export function instrumentById(id: string) {
  return UNIVERSE.find((row) => row.id === id) ?? null;
}
