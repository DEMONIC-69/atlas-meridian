import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Weights } from "@/lib/market/compute";
import { formatPx, formatSignedUsd, formatUsd } from "@/lib/market/format";
import type { ResearchNote } from "@/lib/market/research";

export type Side = "buy" | "sell";

export type Position = {
  id: string;
  label: string;
  pair: string;
  notional: number;
  entry: number;
};

export type AuditKind = "fill" | "flatten" | "reject" | "reset" | "research";

export type AuditEntry = {
  id: string;
  ts: number;
  kind: AuditKind;
  message: string;
};

type RiskInput = {
  maxGross: number;
  maxName: number;
  breakerPct: number;
  slipBps: number;
};

export type PlaceInput = {
  id: string;
  label: string;
  pair: string;
  side: Side;
  notional: number;
  price: number;
  gate: "pass" | "watch" | "fail";
  marks: Record<string, number>;
  net: number;
  sideWord: string;
};

type BookState = RiskInput & {
  cash: number;
  positions: Position[];
  audit: AuditEntry[];
  weights: Weights;
  note: ResearchNote | null;
  openDay: string;
  equityOpen: number;
  setWeights: (weights: Weights) => void;
  setRisk: (risk: Partial<RiskInput>) => void;
  place: (input: PlaceInput) => { ok: boolean; message: string };
  flatten: (id: string, price: number) => { ok: boolean; message: string };
  resetBook: (day: string) => void;
  rememberNote: (note: ResearchNote) => void;
  rollDay: (day: string, equity: number) => void;
};

const START = 1_000_000;

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function pushAudit(audit: AuditEntry[], kind: AuditKind, message: string): AuditEntry[] {
  return [...audit, { id: uid(), ts: Date.now(), kind, message }].slice(-200);
}

export function unrealized(position: Position, last: number): number {
  if (!position.entry) return 0;
  return position.notional * (last / position.entry - 1);
}

export function markBook(cash: number, positions: Position[], marks: Record<string, number>) {
  let openPnl = 0;
  let gross = 0;
  const name: Record<string, number> = {};
  for (const position of positions) {
    const last = marks[position.id] ?? position.entry;
    openPnl += unrealized(position, last);
    const exposure = Math.abs(position.notional) * (last / position.entry);
    gross += exposure;
    name[position.id] = exposure;
  }
  return { equity: cash + openPnl, gross, openPnl, name };
}

function applyFill(
  position: Position | undefined,
  side: Side,
  notional: number,
  fill: number,
  meta: { id: string; label: string; pair: string },
): { position: Position | null; realized: number } {
  const delta = side === "buy" ? notional : -notional;
  if (!position) return { position: { ...meta, notional: delta, entry: fill }, realized: 0 };
  const same = Math.sign(delta) === Math.sign(position.notional);
  if (same) {
    const next = position.notional + delta;
    const entry = (Math.abs(position.notional) * position.entry + Math.abs(delta) * fill) / Math.abs(next);
    return { position: { ...position, notional: next, entry }, realized: 0 };
  }
  const closeAmt = Math.min(Math.abs(delta), Math.abs(position.notional));
  const closeSigned = Math.sign(position.notional) * closeAmt;
  const realized = closeSigned * (fill / position.entry - 1);
  const next = position.notional + delta;
  if (Math.abs(next) < 1) return { position: null, realized };
  if (Math.sign(next) === Math.sign(position.notional)) {
    return { position: { ...position, notional: next }, realized };
  }
  return { position: { ...position, notional: next, entry: fill }, realized };
}

export const useBook = create<BookState>()(
  persist(
    (set, get) => ({
      cash: START,
      positions: [],
      audit: [],
      weights: { trend: 40, revert: 15, news: 25, cross: 20 },
      note: null,
      openDay: "",
      equityOpen: START,
      maxGross: 1,
      maxName: 0.25,
      breakerPct: 0.015,
      slipBps: 2,
      setWeights: (weights) => set({ weights }),
      setRisk: (risk) => set(risk),
      rollDay: (day, equity) => {
        if (get().openDay === day) return;
        set({ openDay: day, equityOpen: equity });
      },
      rememberNote: (note) => {
        const label = note.bias === "long" ? "Long" : note.bias === "short" ? "Short" : "Flat";
        set((state) => ({
          note,
          audit: pushAudit(
            state.audit,
            "research",
            `Model note · ${note.label} · ${label}. ${note.headline}`,
          ),
        }));
      },
      resetBook: (day) =>
        set((state) => ({
          cash: START,
          positions: [],
          openDay: day,
          equityOpen: START,
          audit: pushAudit(state.audit, "reset", "Paper book reset to $1,000,000. The audit was kept."),
        })),
      flatten: (id, price) => {
        const state = get();
        const position = state.positions.find((row) => row.id === id);
        if (!position || !Number.isFinite(price) || price <= 0) {
          return { ok: false, message: "Nothing to flatten." };
        }
        const side: Side = position.notional > 0 ? "sell" : "buy";
        const fill =
          side === "sell" ? price * (1 - state.slipBps / 10_000) : price * (1 + state.slipBps / 10_000);
        const realized = position.notional * (fill / position.entry - 1);
        const message = `Flattened ${position.pair} · realized ${formatSignedUsd(realized)} @ ${formatPx(id, fill)}.`;
        set({
          cash: state.cash + realized,
          positions: state.positions.filter((row) => row.id !== id),
          audit: pushAudit(state.audit, "flatten", message),
        });
        return { ok: true, message };
      },
      place: (input) => {
        const state = get();
        const reject = (message: string) => {
          set({ audit: pushAudit(state.audit, "reject", message) });
          return { ok: false, message };
        };
        if (!Number.isFinite(input.price) || input.price <= 0) {
          return reject("No price. The gate will not fill.");
        }
        if (!Number.isFinite(input.notional) || input.notional < 1000 || input.notional > 1_000_000) {
          return reject("Notional has to sit between $1,000 and $1,000,000.");
        }
        const current = state.positions.find((row) => row.id === input.id);
        const fill =
          input.side === "buy"
            ? input.price * (1 + state.slipBps / 10_000)
            : input.price * (1 - state.slipBps / 10_000);
        const preview = applyFill(current, input.side, input.notional, fill, input);
        const increasing = Math.abs(preview.position?.notional ?? 0) > Math.abs(current?.notional ?? 0) + 1;
        const marked = markBook(state.cash, state.positions, input.marks);
        if (increasing && input.gate === "fail") {
          return reject(`Rejected ${input.side} ${input.pair}. Quality gate is fail — new risk is blocked.`);
        }
        const dayPnl = marked.equity - state.equityOpen;
        if (increasing && state.equityOpen > 0 && dayPnl / state.equityOpen <= -state.breakerPct) {
          return reject(
            `Rejected ${input.side} ${input.pair}. Circuit breaker: day ${formatSignedUsd(dayPnl)}. Flattens still work.`,
          );
        }
        const projectedPositions = state.positions.filter((row) => row.id !== input.id);
        if (preview.position) projectedPositions.push(preview.position);
        const projected = markBook(state.cash + preview.realized, projectedPositions, {
          ...input.marks,
          [input.id]: input.price,
        });
        if (increasing && projected.gross > marked.equity * state.maxGross + 1) {
          return reject(
            `Rejected ${input.side} ${input.pair}. Gross would be ${formatUsd(projected.gross)} against a ${Math.round(state.maxGross * 100)}% cap.`,
          );
        }
        const nameExp = projected.name[input.id] ?? 0;
        if (increasing && nameExp > marked.equity * state.maxName + 1) {
          return reject(
            `Rejected ${input.side} ${input.pair}. Name exposure would pass the ${Math.round(state.maxName * 100)}% cap.`,
          );
        }
        const watch = input.gate === "watch" ? "Watch · " : "";
        const message = `${watch}${input.side === "buy" ? "Buy" : "Sell"} ${formatUsd(input.notional)} ${input.pair} @ ${formatPx(input.id, fill)} · ensemble ${input.net.toFixed(2)} ${input.sideWord} · slip ${state.slipBps}bp.`;
        set({
          cash: state.cash + preview.realized,
          positions: projectedPositions,
          audit: pushAudit(state.audit, "fill", message),
        });
        return { ok: true, message };
      },
    }),
    {
      name: "meridian-book-v1",
      partialize: (state) => ({
        cash: state.cash,
        positions: state.positions,
        audit: state.audit,
        weights: state.weights,
        note: state.note,
        openDay: state.openDay,
        equityOpen: state.equityOpen,
        maxGross: state.maxGross,
        maxName: state.maxName,
        breakerPct: state.breakerPct,
        slipBps: state.slipBps,
      }),
    },
  ),
);

export function useBookReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const finish = () => setReady(true);
    if (useBook.persist.hasHydrated()) finish();
    return useBook.persist.onFinishHydration(finish);
  }, []);
  return ready;
}
