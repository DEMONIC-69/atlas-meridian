import { useState } from "react";
import { Eyebrow, Panel } from "@/components/desk/bits";
import { cn } from "@/lib/cn";
import { ago, eventWhen } from "@/lib/market/format";
import type { CalEvent, DeskId, Headline } from "@/lib/market/types";

const FILTERS: { id: "all" | DeskId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "bloomberg", label: "Bloomberg" },
  { id: "whales", label: "Whales" },
  { id: "juice", label: "Juice" },
  { id: "delta", label: "Delta" },
  { id: "cnbc", label: "CNBC" },
  { id: "yahoo", label: "Yahoo" },
];

const EMPTY: Record<string, string> = {
  all: "The wires came back empty on this pull.",
  bloomberg: "No Bloomberg items on this pull.",
  whales:
    "Nothing on the open web is citing Unusual Whales right now. Their X account is not in the free set.",
  juice:
    "Financial Juice’s own feed is not free from here. Items show up only when a public story names them.",
  delta:
    "Nothing citing Walter Bloomberg or @deltaone on this pull. The X firehose itself is not free.",
  cnbc: "CNBC didn’t return items on this pull.",
  yahoo: "The Yahoo tape headlines missed this pull.",
};

export function Wire({
  headlines,
  calendar,
  now,
}: {
  headlines: Headline[];
  calendar: CalEvent[];
  now: number | null;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const rows =
    filter === "all" ? headlines : headlines.filter((item) => item.desks.includes(filter));

  return (
    <div className="flex flex-col gap-4">
      <Panel>
        <Eyebrow>Desk wire</Eyebrow>
        <p className="mt-2 text-sm leading-relaxed text-mist">
          Bloomberg, CNBC, and Yahoo are pulled as public wires. Unusual Whales, Financial Juice, and
          @deltaone appear only when those wires cite them. X’s firehose is not in the free set.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {FILTERS.map((item) => {
            const on = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  "h-11 rounded-full border px-3 text-sm",
                  on ? "border-gold bg-gold text-ink" : "border-line text-mist hover:text-paper",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <ul className="mt-3 divide-y divide-line">
          {rows.length === 0 ? (
            <li className="py-4 text-sm leading-relaxed text-mist">{EMPTY[filter]}</li>
          ) : (
            rows.map((item) => {
              const body = (
                <>
                  <span className="block text-sm leading-snug text-paper">{item.title}</span>
                  <span className="mt-1 flex flex-wrap gap-x-2 text-xs text-mist">
                    <span>{item.source}</span>
                    {now ? <span>{ago(item.time, now)}</span> : null}
                    {item.tone > 0 ? <span className="text-pine">bid tone</span> : null}
                    {item.tone < 0 ? <span className="text-clay">offered tone</span> : null}
                  </span>
                </>
              );
              return (
                <li key={item.id}>
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block py-3 hover:text-gold"
                    >
                      {body}
                    </a>
                  ) : (
                    <div className="py-3">{body}</div>
                  )}
                </li>
              );
            })
          )}
        </ul>
      </Panel>
      <Panel>
        <Eyebrow>Calendar</Eyebrow>
        <p className="mt-2 text-sm text-mist">High and medium prints, this week. Times are local once the desk is live.</p>
        <ul className="mt-3 flex flex-col gap-3">
          {calendar.length === 0 ? (
            <li className="text-sm text-mist">No prints in the window.</li>
          ) : (
            calendar.map((event) => (
              <li key={event.id} className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-sm text-paper">
                    <span className="mr-2 font-medium text-gold">{event.country}</span>
                    {event.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-mist">
                    {event.forecast ? `fcst ${event.forecast}` : "no forecast"}
                    {event.previous ? ` · prev ${event.previous}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-right text-xs text-mist">
                  <span className={event.impact === "High" ? "block text-clay" : "block text-gold"}>
                    {event.impact}
                  </span>
                  {now ? <span className="mt-0.5 block tabular-nums">{eventWhen(event.time)}</span> : null}
                </span>
              </li>
            ))
          )}
        </ul>
      </Panel>
    </div>
  );
}
