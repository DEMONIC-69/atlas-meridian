import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-line bg-panel p-4", className)}>{children}</section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-xs font-medium tracking-widest text-mist uppercase">{children}</p>
  );
}

export function Meter({ value }: { value: number }) {
  const x = Math.max(2, Math.min(98, (value + 100) / 2));
  return (
    <div className="relative mt-3 h-1.5 rounded-full bg-raise" aria-hidden>
      <span className="absolute top-0 left-1/2 h-1.5 w-px bg-line" />
      <span
        className="absolute top-1/2 h-3 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold"
        style={{ left: `${x}%` }}
      />
    </div>
  );
}

export function Spark({ values, tone }: { values: number[]; tone: "up" | "down" | "flat" }) {
  if (values.length < 2) return <span className="block h-7 w-16" />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 64;
  const h = 28;
  const d = values
    .map((value, index) => {
      const x = (index / (values.length - 1)) * w;
      const y = h - ((value - min) / span) * (h - 4) - 2;
      return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const color = tone === "up" ? "text-pine" : tone === "down" ? "text-clay" : "text-mist";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("h-7 w-16", color)} aria-hidden>
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
