import { useQuery } from "@tanstack/react-query";
import { Activity, Compass, Newspaper, RefreshCw, ScrollText } from "lucide-react";
import { useEffect, useState } from "react";
import { BookPanel } from "@/components/desk/book-panel";
import { Eyebrow, Meter, Panel } from "@/components/desk/bits";
import { FocusPanel } from "@/components/desk/focus";
import { Tape } from "@/components/desk/tape";
import { Wire } from "@/components/desk/wire";
import { cn } from "@/lib/cn";
import { ensembleNet, sideFromNet, votesOf } from "@/lib/market/compute";
import { markBook, useBook, useBookReady } from "@/lib/market/book-store";
import {
  formatScore,
  localDay,
  nyCashOpen,
  toneClass,
  zoneClock,
} from "@/lib/market/format";
import { getSnapshot } from "@/lib/market/snapshot";
import type { Quote, Snapshot } from "@/lib/market/types";

type Tab = "tape" | "desk" | "wire" | "book";

const TABS: { id: Tab; label: string; icon: typeof Activity }[] = [
  { id: "tape", label: "Tape", icon: Activity },
  { id: "desk", label: "Desk", icon: Compass },
  { id: "wire", label: "Wire", icon: Newspaper },
  { id: "book", label: "Book", icon: ScrollText },
];

function show(tab: Tab, current: Tab) {
  return current === tab ? "" : "max-md:hidden";
}

export function DeskApp({ initial }: { initial: Snapshot }) {
  const ready = useBookReady();
  const [tab, setTab] = useState<Tab>("tape");
  const [selected, setSelected] = useState("gold");
  const [now, setNow] = useState<number | null>(null);

  const query = useQuery({
    queryKey: ["meridian-desk"],
    queryFn: () => getSnapshot(),
    initialData: initial,
    initialDataUpdatedAt: initial.fetchedAt,
    staleTime: 30_000,
    refetchInterval: 90_000,
  });

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const snap = query.data;
  const quote = snap.quotes.find((row) => row.id === selected) ?? snap.quotes[0] ?? null;

  useEffect(() => {
    if (!ready || !snap.quotes.length) return;
    const marks: Record<string, number> = {};
    for (const row of snap.quotes) if (row.price) marks[row.id] = row.price;
    const state = useBook.getState();
    const equity = markBook(state.cash, state.positions, marks).equity;
    state.rollDay(localDay(), equity);
  }, [ready, snap.fetchedAt, snap.quotes]);

  const pick = (id: string) => {
    setSelected(id);
    if (window.matchMedia("(max-width: 767px)").matches) setTab("desk");
  };

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-ink">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-2xl text-gold italic">Meridian</span>
              <span className="rounded-full border border-gold px-2 py-0.5 text-xs text-gold">Paper</span>
            </div>
            <p className="truncate text-xs tracking-wide text-mist uppercase">
              Forex · Gold · Commodities · Nasdaq
            </p>
          </div>
          <div className="flex items-center gap-2">
            <GatePill status={snap.gate.status} />
            <button
              type="button"
              onClick={() => void query.refetch()}
              aria-label="Refresh the tape"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-paper"
            >
              <RefreshCw className={cn("size-4", query.isFetching && "animate-spin")} />
            </button>
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-6xl flex-wrap gap-x-4 gap-y-1 px-4 pb-3 text-xs text-mist tabular-nums">
          {now ? (
            <>
              <span>LDN {zoneClock("Europe/London", now)}</span>
              <span className={nyCashOpen(now) ? "text-pine" : undefined}>
                NY {zoneClock("America/New_York", now)}
                {nyCashOpen(now) ? " cash" : ""}
              </span>
              <span>TYO {zoneClock("Asia/Tokyo", now)}</span>
            </>
          ) : (
            <span>Clocks settle on the desk</span>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 pb-28 md:pb-10">
        <Pipeline snap={snap} quote={quote} ready={ready} />
        <p className="text-sm leading-relaxed text-mist">{snap.gate.notes[0]}</p>

        <section
          className={cn(
            "grid grid-cols-2 gap-3 md:grid-cols-4",
            tab === "tape" || tab === "desk" ? "" : "max-md:hidden",
          )}
        >
          {snap.groups.map((group) => {
            const active = quote?.group === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => pick(group.leadId)}
                className={cn(
                  "rounded-xl border bg-panel p-3 text-left",
                  active ? "border-gold" : "border-line",
                )}
              >
                <Eyebrow>{group.label}</Eyebrow>
                <p className={cn("mt-1 font-display text-3xl tabular-nums", toneClass(group.score))}>
                  {formatScore(group.score)}
                </p>
                <p className="text-sm text-paper">{group.bias}</p>
                <p className="mt-1 truncate text-xs text-mist">{group.caption}</p>
                <Meter value={group.score} />
                {group.drivers[0] ? (
                  <p className="mt-2 truncate text-xs text-mist">{group.drivers[0]}</p>
                ) : null}
              </button>
            );
          })}
        </section>

        <div className="grid gap-4 md:grid-cols-5">
          <div className={cn("md:col-span-3", show("desk", tab))}>
            {quote ? (
              <FocusPanel quote={quote} quotes={snap.quotes} gate={snap.gate} />
            ) : (
              <Panel>
                <p className="text-sm text-mist">The tape did not clear a single name.</p>
              </Panel>
            )}
          </div>
          <div className={cn("md:col-span-2", show("wire", tab))}>
            <Wire headlines={snap.headlines} calendar={snap.calendar} now={now} />
          </div>
        </div>

        <section className={show("tape", tab)}>
          <Tape quotes={snap.quotes} selected={quote?.id ?? selected} onSelect={pick} />
        </section>

        <section className={show("book", tab)}>
          {ready ? (
            <BookPanel quotes={snap.quotes} sources={snap.sources} now={now} />
          ) : (
            <Panel>
              <p className="text-sm text-mist">Opening the paper book…</p>
            </Panel>
          )}
        </section>

        <footer className="border-t border-line pt-4 text-xs leading-relaxed text-mist">
          Paper only. Meridian is not a broker and not advice. Bars are Yahoo daily, FX is checked
          against the ECB, and the wires are public. Handles such as @deltaone show up only when those
          wires name them.
        </footer>
      </main>

      <nav className="nav-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink md:hidden">
        <ul className="grid grid-cols-4">
          {TABS.map((item) => {
            const Icon = item.icon;
            const on = tab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex h-14 w-full flex-col items-center justify-center gap-1 text-xs",
                    on ? "text-gold" : "text-mist",
                  )}
                >
                  <Icon className="size-4" strokeWidth={1.75} />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function GatePill({ status }: { status: Snapshot["gate"]["status"] }) {
  const label = status === "pass" ? "Gate pass" : status === "watch" ? "Gate watch" : "Gate fail";
  const color =
    status === "pass" ? "border-pine text-pine" : status === "watch" ? "border-gold text-gold" : "border-clay text-clay";
  return <span className={cn("rounded-full border px-2 py-1 text-xs", color)}>{label}</span>;
}

function Pipeline({ snap, quote, ready }: { snap: Snapshot; quote: Quote | null; ready: boolean }) {
  const weights = useBook((state) => state.weights);
  const audit = useBook((state) => state.audit);
  const positions = useBook((state) => state.positions);
  const cash = useBook((state) => state.cash);
  const equityOpen = useBook((state) => state.equityOpen);
  const breakerPct = useBook((state) => state.breakerPct);
  const note = useBook((state) => state.note);
  const ok = snap.sources.filter((source) => source.ok).length;
  const signals = snap.quotes.filter((row) => row.trend !== 0).length;
  const marks: Record<string, number> = {};
  for (const row of snap.quotes) if (row.price) marks[row.id] = row.price;
  const equity = markBook(cash, positions, marks).equity;
  const broken = ready && equityOpen > 0 && (equity - equityOpen) / equityOpen <= -breakerPct;
  const net = quote ? ensembleNet(votesOf(quote), weights) : 0;
  const side = sideFromNet(net);
  const chips = [
    `Ingest ${ok}/${snap.sources.length}`,
    snap.gate.status === "pass" ? "Quality pass" : snap.gate.status === "watch" ? "Quality watch" : "Quality fail",
    `${signals} signals`,
    note ? "Research note" : "Research idle",
    quote ? `Ensemble ${side}` : "Ensemble —",
    broken ? "Risk breaker" : "Risk inside",
    "Paper",
    ready ? `${audit.length} logs` : "Audit",
  ];
  return (
    <ul className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip} className="rounded-full border border-line px-2 py-1 text-xs text-mist">
          {chip}
        </li>
      ))}
    </ul>
  );
}
