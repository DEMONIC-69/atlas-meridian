import { Spark } from "@/components/desk/bits";
import { cn } from "@/lib/cn";
import { formatPct, formatPx, formatScore, toneClass } from "@/lib/market/format";
import type { Quote } from "@/lib/market/types";
import { GROUP_LABEL, GROUP_ORDER } from "@/lib/market/universe";

export function Tape({
  quotes,
  selected,
  onSelect,
}: {
  quotes: Quote[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {GROUP_ORDER.map((group) => {
        const rows = quotes.filter((quote) => quote.group === group);
        if (!rows.length) return null;
        return (
          <section key={group}>
            <h2 className="mb-2 font-display text-lg text-paper">{GROUP_LABEL[group]}</h2>
            <ul className="overflow-hidden rounded-xl border border-line bg-panel">
              {rows.map((quote) => {
                const change = quote.changePct ?? 0;
                const tone = change > 0.02 ? "up" : change < -0.02 ? "down" : "flat";
                const active = quote.id === selected;
                return (
                  <li key={quote.id} className="border-b border-line last:border-b-0">
                    <button
                      type="button"
                      onClick={() => onSelect(quote.id)}
                      aria-pressed={active}
                      className={cn(
                        "grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 px-3 py-3 text-left transition-colors",
                        active ? "bg-raise" : "hover:bg-raise",
                      )}
                    >
                      <span className="min-w-0">
                        <span className="flex items-baseline gap-2">
                          <span className="font-medium text-paper">{quote.pair}</span>
                          <span className={cn("text-sm tabular-nums", toneClass(change, 0.02))}>
                            {formatPct(quote.changePct)}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-mist">{quote.label}</span>
                      </span>
                      <Spark values={quote.bars.slice(-28).map((bar) => bar.c)} tone={tone} />
                      <span className="text-right">
                        <span className="block text-base font-medium text-paper tabular-nums">
                          {formatPx(quote.id, quote.price)}
                        </span>
                        <span className={cn("block text-sm tabular-nums", toneClass(quote.sentiment))}>
                          {formatScore(quote.sentiment)}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
