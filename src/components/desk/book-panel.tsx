import { useState } from "react";
import { Eyebrow, Panel } from "@/components/desk/bits";
import { cn } from "@/lib/cn";
import { markBook, unrealized, useBook } from "@/lib/market/book-store";
import {
  ago,
  formatPx,
  formatSignedUsd,
  formatUsd,
  localDay,
  toneClass,
} from "@/lib/market/format";
import type { Quote, SourceHealth } from "@/lib/market/types";

export function BookPanel({
  quotes,
  sources,
  now,
}: {
  quotes: Quote[];
  sources: SourceHealth[];
  now: number | null;
}) {
  const cash = useBook((state) => state.cash);
  const positions = useBook((state) => state.positions);
  const audit = useBook((state) => state.audit);
  const maxGross = useBook((state) => state.maxGross);
  const maxName = useBook((state) => state.maxName);
  const breakerPct = useBook((state) => state.breakerPct);
  const slipBps = useBook((state) => state.slipBps);
  const equityOpen = useBook((state) => state.equityOpen);
  const setRisk = useBook((state) => state.setRisk);
  const flatten = useBook((state) => state.flatten);
  const resetBook = useBook((state) => state.resetBook);
  const [confirm, setConfirm] = useState(false);

  const marks: Record<string, number> = {};
  for (const quote of quotes) if (quote.price) marks[quote.id] = quote.price;
  const book = markBook(cash, positions, marks);
  const day = book.equity - equityOpen;
  const grossPct = book.equity > 0 ? (book.gross / book.equity) * 100 : 0;

  return (
    <div className="flex flex-col gap-4">
      <Panel>
        <Eyebrow>Paper book</Eyebrow>
        <div className="mt-2 flex items-end justify-between gap-3">
          <p className="font-display text-3xl text-paper tabular-nums">{formatUsd(book.equity)}</p>
          <p className={cn("text-sm tabular-nums", toneClass(day, 1))}>{formatSignedUsd(day)} today</p>
        </div>
        <p className="mt-1 text-sm text-mist">
          Open {formatSignedUsd(book.openPnl)} · gross {formatUsd(book.gross)}
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-raise">
          <div
            className="h-full rounded-full bg-gold"
            style={{ width: `${Math.max(0, Math.min(100, grossPct))}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-mist">
          Gross {grossPct.toFixed(0)}% of NAV · cap {Math.round(maxGross * 100)}% · name cap{" "}
          {Math.round(maxName * 100)}% · breaker {Math.round(breakerPct * 1000) / 10}%
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {positions.length === 0 ? (
            <li className="text-sm text-mist">Flat. Nothing is on the book.</li>
          ) : (
            positions.map((position) => {
              const last = marks[position.id] ?? position.entry;
              const pnl = unrealized(position, last);
              return (
                <li key={position.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-sm text-paper">
                      {position.pair}
                      <span className="ml-2 text-mist">{position.notional > 0 ? "long" : "short"}</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-mist tabular-nums">
                      {formatUsd(Math.abs(position.notional))} @ {formatPx(position.id, position.entry)} · last{" "}
                      {formatPx(position.id, last)}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className={cn("text-sm tabular-nums", toneClass(pnl, 1))}>{formatSignedUsd(pnl)}</span>
                    <button
                      type="button"
                      onClick={() => flatten(position.id, last)}
                      className="h-11 rounded-lg border border-line px-3 text-sm text-paper"
                    >
                      Flatten
                    </button>
                  </span>
                </li>
              );
            })
          )}
        </ul>
      </Panel>

      <Panel>
        <Eyebrow>Risk limits</Eyebrow>
        <label className="mt-3 flex h-11 items-center gap-3 text-sm">
          <span className="w-24 text-mist">Gross</span>
          <input
            type="range"
            min={20}
            max={200}
            value={Math.round(maxGross * 100)}
            onChange={(event) => setRisk({ maxGross: Number(event.target.value) / 100 })}
            className="h-11 flex-1"
            style={{ accentColor: "var(--color-gold)" }}
          />
          <span className="w-12 text-right tabular-nums">{Math.round(maxGross * 100)}%</span>
        </label>
        <label className="flex h-11 items-center gap-3 text-sm">
          <span className="w-24 text-mist">Per name</span>
          <input
            type="range"
            min={5}
            max={100}
            value={Math.round(maxName * 100)}
            onChange={(event) => setRisk({ maxName: Number(event.target.value) / 100 })}
            className="h-11 flex-1"
            style={{ accentColor: "var(--color-gold)" }}
          />
          <span className="w-12 text-right tabular-nums">{Math.round(maxName * 100)}%</span>
        </label>
        <label className="flex h-11 items-center gap-3 text-sm">
          <span className="w-24 text-mist">Breaker</span>
          <input
            type="range"
            min={5}
            max={50}
            value={Math.round(breakerPct * 1000)}
            onChange={(event) => setRisk({ breakerPct: Number(event.target.value) / 1000 })}
            className="h-11 flex-1"
            style={{ accentColor: "var(--color-gold)" }}
          />
          <span className="w-12 text-right tabular-nums">{(breakerPct * 100).toFixed(1)}%</span>
        </label>
        <label className="flex h-11 items-center gap-3 text-sm">
          <span className="w-24 text-mist">Slip</span>
          <input
            type="range"
            min={0}
            max={20}
            value={slipBps}
            onChange={(event) => setRisk({ slipBps: Number(event.target.value) })}
            className="h-11 flex-1"
            style={{ accentColor: "var(--color-gold)" }}
          />
          <span className="w-12 text-right tabular-nums">{slipBps}bp</span>
        </label>
        <p className="mt-2 text-xs leading-relaxed text-mist">
          A fail on the quality gate blocks new risk. The breaker blocks new risk after the day’s loss.
          Flattens always work. This book stays in this browser.
        </p>
        {confirm ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                resetBook(localDay());
                setConfirm(false);
              }}
              className="h-11 rounded-lg bg-clay px-4 font-semibold text-ink"
            >
              Reset book
            </button>
            <button
              type="button"
              onClick={() => setConfirm(false)}
              className="h-11 rounded-lg border border-line px-4 text-paper"
            >
              Keep it
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirm(true)}
            className="mt-3 h-11 rounded-lg border border-line px-4 text-sm text-mist"
          >
            Reset paper book
          </button>
        )}
      </Panel>

      <Panel>
        <Eyebrow>Audit</Eyebrow>
        <p className="mt-2 text-sm text-mist">Latest 200 entries stay on this device. Nothing here is editable.</p>
        <ul className="mt-3 flex max-h-80 flex-col gap-3 overflow-auto">
          {audit.length === 0 ? (
            <li className="text-sm text-mist">Fills, rejects, and model notes land here.</li>
          ) : (
            [...audit].reverse().map((entry) => (
              <li key={entry.id}>
                <p className="text-xs text-mist">{now ? ago(entry.ts, now) : "logged"}</p>
                <p className="text-sm leading-relaxed text-paper">{entry.message}</p>
              </li>
            ))
          )}
        </ul>
      </Panel>

      <Panel>
        <details>
          <summary className="text-sm font-medium text-paper">How this desk is built</summary>
          <ol className="mt-3 flex list-decimal flex-col gap-2 pl-4 text-sm leading-relaxed text-mist">
            <li>Ingest pulls Yahoo daily bars, the ECB FX reference, public wires, and the week’s calendar.</li>
            <li>The quality gate fails closed names and blocks new risk when a core tape is stale.</li>
            <li>Signals are RSI, moving averages, and 5- and 20-day returns. No black box.</li>
            <li>The model seat writes one note on request. It is not called when you open the desk.</li>
            <li>The ensemble blends trend, reversion, the wire, and cross-asset votes with your weights.</li>
            <li>Risk is a gross cap, a per-name cap, slippage, and a daily circuit breaker.</li>
            <li>Execution is a paper adapter. No broker is connected.</li>
            <li>The audit is append-only in this browser.</li>
          </ol>
          <ul className="mt-4 flex flex-col gap-1 text-sm text-mist">
            {sources.map((source) => (
              <li key={source.id} className={source.ok ? "text-paper" : "text-clay"}>
                {source.label} — {source.detail}
              </li>
            ))}
          </ul>
        </details>
      </Panel>
    </div>
  );
}
