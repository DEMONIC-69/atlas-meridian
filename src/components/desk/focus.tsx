import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Eyebrow, Panel } from "@/components/desk/bits";
import { cn } from "@/lib/cn";
import { ensembleNet, sideFromNet, votesOf, type Weights } from "@/lib/market/compute";
import { markBook, useBook } from "@/lib/market/book-store";
import {
  formatPct,
  formatPx,
  formatScore,
  formatUsd,
  qualityWord,
  toneClass,
  voteWord,
} from "@/lib/market/format";
import { askResearch, type ResearchNote } from "@/lib/market/research";
import type { Gate, Quote } from "@/lib/market/types";

function Chart({ quote }: { quote: Quote }) {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  const data = quote.bars.map((bar) => ({
    t: new Date(bar.t).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    v: Number(bar.c.toFixed(4)),
  }));
  if (!on || data.length < 2) {
    return <div className="h-52 rounded-lg bg-raise md:h-64" />;
  }
  return (
    <div className="h-52 md:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="meridianFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-gold)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--color-gold)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="t" hide />
          <YAxis hide domain={["auto", "auto"]} />
          <Tooltip
            contentStyle={{
              background: "var(--color-panel)",
              border: "1px solid var(--color-line)",
              borderRadius: 12,
            }}
            labelStyle={{ color: "var(--color-mist)" }}
            itemStyle={{ color: "var(--color-paper)" }}
            formatter={(value) => [formatPx(quote.id, Number(value)), quote.pair]}
          />
          <Area
            type="monotone"
            dataKey="v"
            stroke="var(--color-gold)"
            fill="url(#meridianFill)"
            strokeWidth={1.75}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function Weight({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex h-11 items-center gap-3 text-sm">
      <span className="w-24 text-mist">{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 flex-1"
        style={{ accentColor: "var(--color-gold)" }}
      />
      <span className="w-8 text-right text-paper tabular-nums">{value}</span>
    </label>
  );
}

export function FocusPanel({ quote, quotes, gate }: { quote: Quote; quotes: Quote[]; gate: Gate }) {
  const weights = useBook((state) => state.weights);
  const setWeights = useBook((state) => state.setWeights);
  const place = useBook((state) => state.place);
  const cash = useBook((state) => state.cash);
  const positions = useBook((state) => state.positions);
  const maxName = useBook((state) => state.maxName);
  const stored = useBook((state) => state.note);
  const remember = useBook((state) => state.rememberNote);
  const [notional, setNotional] = useState("50000");
  const [ticket, setTicket] = useState<{ ok: boolean; message: string } | null>(null);
  const [fresh, setFresh] = useState<ResearchNote | null>(null);

  useEffect(() => {
    setTicket(null);
  }, [quote.id]);

  const votes = votesOf(quote);
  const net = ensembleNet(votes, weights);
  const side = sideFromNet(net);
  const marks: Record<string, number> = {};
  for (const row of quotes) if (row.price) marks[row.id] = row.price;
  const book = markBook(cash, positions, marks);
  const room = Math.max(0, book.equity * maxName - (book.name[quote.id] ?? 0));
  const shown = fresh?.focusId === quote.id ? fresh : stored?.focusId === quote.id ? stored : null;
  const vsSma =
    quote.price != null && quote.sma20 ? ((quote.price - quote.sma20) / quote.sma20) * 100 : null;
  const rangePos =
    quote.price != null && quote.hi52 && quote.lo52 && quote.hi52 > quote.lo52
      ? ((quote.price - quote.lo52) / (quote.hi52 - quote.lo52)) * 100
      : null;

  const mutation = useMutation({
    mutationFn: () => askResearch({ data: { focusId: quote.id, weights } }),
    onSuccess: (result) => {
      if (!result.ok) return;
      setFresh(result.note);
      if (!result.note.cached) remember(result.note);
    },
  });

  const send = (sideName: "buy" | "sell") => {
    if (quote.price == null) return;
    const amount = Number(notional.replace(/[,\s]/g, ""));
    const result = place({
      id: quote.id,
      label: quote.label,
      pair: quote.pair,
      side: sideName,
      notional: amount,
      price: quote.price,
      gate: gate.status,
      marks,
      net,
      sideWord: side,
    });
    setTicket(result);
  };

  const setWeight = (key: keyof Weights, value: number) => setWeights({ ...weights, [key]: value });

  const stats = [
    ["Day", formatPct(quote.changePct)],
    ["5-day", formatPct(quote.ret5)],
    ["20-day", formatPct(quote.ret20)],
    ["RSI", quote.rsi == null ? "—" : quote.rsi.toFixed(0)],
    ["vs 20-day", formatPct(vsSma)],
    ["52-week", rangePos == null ? "—" : `${rangePos.toFixed(0)}% of range`],
  ];

  const voteRows = [
    ["Trend", votes.trend, "20-day slope against the 50-day average"],
    ["Reversion", votes.revert, "Fades RSI outside 28–72"],
    ["Wire", votes.news, "Lexicon on headlines for this sleeve"],
    ["Cross-asset", votes.cross, "Dollar, yields, and the other books"],
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      <Panel>
        <div className="flex items-start justify-between gap-3">
          <div>
            <Eyebrow>{quote.pair}</Eyebrow>
            <h2 className="mt-1 font-display text-3xl text-paper">{quote.label}</h2>
          </div>
          <div className="text-right">
            <p className="text-2xl font-medium text-paper tabular-nums">{formatPx(quote.id, quote.price)}</p>
            <p className={cn("text-sm tabular-nums", toneClass(quote.changePct ?? 0, 0.02))}>
              {formatPct(quote.changePct)}
            </p>
          </div>
        </div>
        <p className="mt-2 text-sm text-mist">
          {qualityWord(quote.quality)}
          {quote.frank != null
            ? ` · ECB ${formatPx(quote.id, quote.frank)} (${formatPct(quote.frankGapPct)} gap)`
            : ""}
          {` · sentiment ${formatScore(quote.sentiment)}`}
        </p>
        <div className="mt-4">
          <Chart quote={quote} />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs tracking-wide text-mist uppercase">{label}</dt>
              <dd className="mt-1 text-sm text-paper tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel>
        <div className="flex items-baseline justify-between gap-3">
          <Eyebrow>Ensemble</Eyebrow>
          <p className={cn("font-display text-2xl", toneClass(net, 0.2))}>
            {side === "long" ? "Long" : side === "short" ? "Short" : "Flat"}
            <span className="ml-2 text-base text-mist tabular-nums">{net.toFixed(2)}</span>
          </p>
        </div>
        <ul className="mt-3 flex flex-col gap-2">
          {voteRows.map(([label, vote]) => (
            <li key={label} className="flex items-center justify-between text-sm">
              <span className="text-mist">{label}</span>
              <span className={cn("tabular-nums", vote > 0 ? "text-pine" : vote < 0 ? "text-clay" : "text-paper")}>
                {voteWord(vote)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 border-t border-line pt-3">
          <Weight label="Trend" value={weights.trend} onChange={(value) => setWeight("trend", value)} />
          <Weight label="Revert" value={weights.revert} onChange={(value) => setWeight("revert", value)} />
          <Weight label="Wire" value={weights.news} onChange={(value) => setWeight("news", value)} />
          <Weight label="Cross" value={weights.cross} onChange={(value) => setWeight("cross", value)} />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-mist">
          Sentiment itself is 40% five-day, 25% twenty-day, 20% RSI, 15% wire. A score, not a forecast.
        </p>
      </Panel>

      <Panel>
        <Eyebrow>Paper ticket</Eyebrow>
        <p className="mt-2 text-sm text-mist">
          Room under the name cap {formatUsd(room)}. Futures-style: notional is exposure, not cash spent.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {["25000", "50000", "100000"].map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => setNotional(amount)}
              className={cn(
                "h-11 rounded-full border px-3 text-sm tabular-nums",
                notional === amount ? "border-gold text-gold" : "border-line text-mist",
              )}
            >
              {formatUsd(Number(amount))}
            </button>
          ))}
        </div>
        <label className="mt-3 block text-sm text-mist">
          Notional
          <input
            inputMode="decimal"
            value={notional}
            onChange={(event) => setNotional(event.target.value)}
            className="mt-1 h-11 w-full rounded-lg border border-line bg-ink px-3 text-paper tabular-nums"
          />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={quote.price == null}
            onClick={() => send("buy")}
            className="h-11 rounded-lg bg-pine font-semibold text-ink disabled:opacity-40"
          >
            Buy
          </button>
          <button
            type="button"
            disabled={quote.price == null}
            onClick={() => send("sell")}
            className="h-11 rounded-lg bg-clay font-semibold text-ink disabled:opacity-40"
          >
            Sell
          </button>
        </div>
        {ticket ? (
          <p className={cn("mt-3 text-sm leading-relaxed", ticket.ok ? "text-paper" : "text-clay")}>
            {ticket.message}
          </p>
        ) : null}
      </Panel>

      <Panel>
        <Eyebrow>Model seat</Eyebrow>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          One note when you ask. It reads this tape and does not run on a timer.
        </p>
        <button
          type="button"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || quote.price == null}
          className="mt-3 h-11 rounded-lg bg-gold px-4 font-semibold text-ink disabled:opacity-50"
        >
          {mutation.isPending ? "Writing…" : "Ask the model seat"}
        </button>
        {mutation.data && !mutation.data.ok ? (
          <p className="mt-3 text-sm text-clay">{mutation.data.error}</p>
        ) : null}
        {shown ? (
          <article className="mt-4 border-t border-line pt-4">
            <p className="text-xs tracking-wide text-mist uppercase">
              {shown.bias} · {shown.cached ? "same tape" : "just written"}
            </p>
            <h3 className="mt-1 font-display text-xl text-paper">{shown.headline}</h3>
            <p className="mt-2 text-sm leading-relaxed text-paper">{shown.brief}</p>
            <p className="mt-3 text-sm text-mist">
              <span className="text-paper">Invalidation. </span>
              {shown.invalidation}
            </p>
            <p className="mt-1 text-sm text-mist">
              <span className="text-paper">Risk. </span>
              {shown.risk}
            </p>
          </article>
        ) : null}
      </Panel>
    </div>
  );
}
