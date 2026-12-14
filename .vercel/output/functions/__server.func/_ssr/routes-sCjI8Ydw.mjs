import { i as __toESM } from "../_runtime.mjs";
import { a as require_react, i as require_jsx_runtime, n as useQuery, t as useMutation } from "../_libs/react+tanstack__react-query.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { _ as sideFromNet, b as votesOf, n as GROUP_LABEL, r as GROUP_ORDER, s as ensembleNet } from "./universe-D8MCA43F.mjs";
import { a as formatScore, c as localDay, d as toneClass, f as voteWord, i as formatPx, l as nyCashOpen, n as eventWhen, o as formatSignedUsd, p as zoneClock, r as formatPct, s as formatUsd, t as ago, u as qualityWord } from "./format-C3RJLvXN.mjs";
import { n as getSnapshot, t as createSsrRpc } from "./snapshot-BYTpPj3x.mjs";
import { a as string, i as object, r as number } from "../_libs/zod.mjs";
import { a as Compass, i as Newspaper, n as ScrollText, o as Activity, r as RefreshCw } from "../_libs/lucide-react.mjs";
import { n as Route } from "./router-CD30AtOJ.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { a as ResponsiveContainer, i as Area, n as YAxis, o as Tooltip, r as XAxis, t as AreaChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-sCjI8Ydw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function Panel({ children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: cn("rounded-xl border border-line bg-panel p-4", className),
		children
	});
}
function Eyebrow({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-xs font-medium tracking-widest text-mist uppercase",
		children
	});
}
function Meter({ value }) {
	const x = Math.max(2, Math.min(98, (value + 100) / 2));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative mt-3 h-1.5 rounded-full bg-raise",
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute top-0 left-1/2 h-1.5 w-px bg-line" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute top-1/2 h-3 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold",
			style: { left: `${x}%` }
		})]
	});
}
function Spark({ values, tone }) {
	if (values.length < 2) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block h-7 w-16" });
	const min = Math.min(...values);
	const span = Math.max(...values) - min || 1;
	const w = 64;
	const h = 28;
	const d = values.map((value, index) => {
		const x = index / (values.length - 1) * w;
		const y = h - (value - min) / span * 24 - 2;
		return `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
	}).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: `0 0 ${w} ${h}`,
		className: cn("h-7 w-16", tone === "up" ? "text-pine" : tone === "down" ? "text-clay" : "text-mist"),
		"aria-hidden": true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d,
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.6",
			strokeLinejoin: "round"
		})
	});
}
var START = 1e6;
function uid() {
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function pushAudit(audit, kind, message) {
	return [...audit, {
		id: uid(),
		ts: Date.now(),
		kind,
		message
	}].slice(-200);
}
function unrealized(position, last) {
	if (!position.entry) return 0;
	return position.notional * (last / position.entry - 1);
}
function markBook(cash, positions, marks) {
	let openPnl = 0;
	let gross = 0;
	const name = {};
	for (const position of positions) {
		const last = marks[position.id] ?? position.entry;
		openPnl += unrealized(position, last);
		const exposure = Math.abs(position.notional) * (last / position.entry);
		gross += exposure;
		name[position.id] = exposure;
	}
	return {
		equity: cash + openPnl,
		gross,
		openPnl,
		name
	};
}
function applyFill(position, side, notional, fill, meta) {
	const delta = side === "buy" ? notional : -notional;
	if (!position) return {
		position: {
			...meta,
			notional: delta,
			entry: fill
		},
		realized: 0
	};
	if (Math.sign(delta) === Math.sign(position.notional)) {
		const next = position.notional + delta;
		const entry = (Math.abs(position.notional) * position.entry + Math.abs(delta) * fill) / Math.abs(next);
		return {
			position: {
				...position,
				notional: next,
				entry
			},
			realized: 0
		};
	}
	const closeAmt = Math.min(Math.abs(delta), Math.abs(position.notional));
	const realized = Math.sign(position.notional) * closeAmt * (fill / position.entry - 1);
	const next = position.notional + delta;
	if (Math.abs(next) < 1) return {
		position: null,
		realized
	};
	if (Math.sign(next) === Math.sign(position.notional)) return {
		position: {
			...position,
			notional: next
		},
		realized
	};
	return {
		position: {
			...position,
			notional: next,
			entry: fill
		},
		realized
	};
}
var useBook = create()(persist((set, get) => ({
	cash: START,
	positions: [],
	audit: [],
	weights: {
		trend: 40,
		revert: 15,
		news: 25,
		cross: 20
	},
	note: null,
	openDay: "",
	equityOpen: START,
	maxGross: 1,
	maxName: .25,
	breakerPct: .015,
	slipBps: 2,
	setWeights: (weights) => set({ weights }),
	setRisk: (risk) => set(risk),
	rollDay: (day, equity) => {
		if (get().openDay === day) return;
		set({
			openDay: day,
			equityOpen: equity
		});
	},
	rememberNote: (note) => {
		const label = note.bias === "long" ? "Long" : note.bias === "short" ? "Short" : "Flat";
		set((state) => ({
			note,
			audit: pushAudit(state.audit, "research", `Model note · ${note.label} · ${label}. ${note.headline}`)
		}));
	},
	resetBook: (day) => set((state) => ({
		cash: START,
		positions: [],
		openDay: day,
		equityOpen: START,
		audit: pushAudit(state.audit, "reset", "Paper book reset to $1,000,000. The audit was kept.")
	})),
	flatten: (id, price) => {
		const state = get();
		const position = state.positions.find((row) => row.id === id);
		if (!position || !Number.isFinite(price) || price <= 0) return {
			ok: false,
			message: "Nothing to flatten."
		};
		const fill = (position.notional > 0 ? "sell" : "buy") === "sell" ? price * (1 - state.slipBps / 1e4) : price * (1 + state.slipBps / 1e4);
		const realized = position.notional * (fill / position.entry - 1);
		const message = `Flattened ${position.pair} · realized ${formatSignedUsd(realized)} @ ${formatPx(id, fill)}.`;
		set({
			cash: state.cash + realized,
			positions: state.positions.filter((row) => row.id !== id),
			audit: pushAudit(state.audit, "flatten", message)
		});
		return {
			ok: true,
			message
		};
	},
	place: (input) => {
		const state = get();
		const reject = (message) => {
			set({ audit: pushAudit(state.audit, "reject", message) });
			return {
				ok: false,
				message
			};
		};
		if (!Number.isFinite(input.price) || input.price <= 0) return reject("No price. The gate will not fill.");
		if (!Number.isFinite(input.notional) || input.notional < 1e3 || input.notional > 1e6) return reject("Notional has to sit between $1,000 and $1,000,000.");
		const current = state.positions.find((row) => row.id === input.id);
		const fill = input.side === "buy" ? input.price * (1 + state.slipBps / 1e4) : input.price * (1 - state.slipBps / 1e4);
		const preview = applyFill(current, input.side, input.notional, fill, input);
		const increasing = Math.abs(preview.position?.notional ?? 0) > Math.abs(current?.notional ?? 0) + 1;
		const marked = markBook(state.cash, state.positions, input.marks);
		if (increasing && input.gate === "fail") return reject(`Rejected ${input.side} ${input.pair}. Quality gate is fail — new risk is blocked.`);
		const dayPnl = marked.equity - state.equityOpen;
		if (increasing && state.equityOpen > 0 && dayPnl / state.equityOpen <= -state.breakerPct) return reject(`Rejected ${input.side} ${input.pair}. Circuit breaker: day ${formatSignedUsd(dayPnl)}. Flattens still work.`);
		const projectedPositions = state.positions.filter((row) => row.id !== input.id);
		if (preview.position) projectedPositions.push(preview.position);
		const projected = markBook(state.cash + preview.realized, projectedPositions, {
			...input.marks,
			[input.id]: input.price
		});
		if (increasing && projected.gross > marked.equity * state.maxGross + 1) return reject(`Rejected ${input.side} ${input.pair}. Gross would be ${formatUsd(projected.gross)} against a ${Math.round(state.maxGross * 100)}% cap.`);
		const nameExp = projected.name[input.id] ?? 0;
		if (increasing && nameExp > marked.equity * state.maxName + 1) return reject(`Rejected ${input.side} ${input.pair}. Name exposure would pass the ${Math.round(state.maxName * 100)}% cap.`);
		const message = `${input.gate === "watch" ? "Watch · " : ""}${input.side === "buy" ? "Buy" : "Sell"} ${formatUsd(input.notional)} ${input.pair} @ ${formatPx(input.id, fill)} · ensemble ${input.net.toFixed(2)} ${input.sideWord} · slip ${state.slipBps}bp.`;
		set({
			cash: state.cash + preview.realized,
			positions: projectedPositions,
			audit: pushAudit(state.audit, "fill", message)
		});
		return {
			ok: true,
			message
		};
	}
}), {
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
		slipBps: state.slipBps
	})
}));
function useBookReady() {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const finish = () => setReady(true);
		if (useBook.persist.hasHydrated()) finish();
		return useBook.persist.onFinishHydration(finish);
	}, []);
	return ready;
}
function BookPanel({ quotes, sources, now }) {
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
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	const marks = {};
	for (const quote of quotes) if (quote.price) marks[quote.id] = quote.price;
	const book = markBook(cash, positions, marks);
	const day = book.equity - equityOpen;
	const grossPct = book.equity > 0 ? book.gross / book.equity * 100 : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Paper book" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-3xl text-paper tabular-nums",
						children: formatUsd(book.equity)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: cn("text-sm tabular-nums", toneClass(day, 1)),
						children: [formatSignedUsd(day), " today"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-mist",
					children: [
						"Open ",
						formatSignedUsd(book.openPnl),
						" · gross ",
						formatUsd(book.gross)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 h-1.5 overflow-hidden rounded-full bg-raise",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-gold",
						style: { width: `${Math.max(0, Math.min(100, grossPct))}%` }
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-mist",
					children: [
						"Gross ",
						grossPct.toFixed(0),
						"% of NAV · cap ",
						Math.round(maxGross * 100),
						"% · name cap",
						" ",
						Math.round(maxName * 100),
						"% · breaker ",
						Math.round(breakerPct * 1e3) / 10,
						"%"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 flex flex-col gap-3",
					children: positions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-mist",
						children: "Flat. Nothing is on the book."
					}) : positions.map((position) => {
						const last = marks[position.id] ?? position.entry;
						const pnl = unrealized(position, last);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-sm text-paper",
									children: [position.pair, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-mist",
										children: position.notional > 0 ? "long" : "short"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-0.5 block text-xs text-mist tabular-nums",
									children: [
										formatUsd(Math.abs(position.notional)),
										" @ ",
										formatPx(position.id, position.entry),
										" · last",
										" ",
										formatPx(position.id, last)
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("text-sm tabular-nums", toneClass(pnl, 1)),
									children: formatSignedUsd(pnl)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => flatten(position.id, last),
									className: "h-11 rounded-lg border border-line px-3 text-sm text-paper",
									children: "Flatten"
								})]
							})]
						}, position.id);
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Risk limits" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 flex h-11 items-center gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-24 text-mist",
							children: "Gross"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 20,
							max: 200,
							value: Math.round(maxGross * 100),
							onChange: (event) => setRisk({ maxGross: Number(event.target.value) / 100 }),
							className: "h-11 flex-1",
							style: { accentColor: "var(--color-gold)" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "w-12 text-right tabular-nums",
							children: [Math.round(maxGross * 100), "%"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex h-11 items-center gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-24 text-mist",
							children: "Per name"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 5,
							max: 100,
							value: Math.round(maxName * 100),
							onChange: (event) => setRisk({ maxName: Number(event.target.value) / 100 }),
							className: "h-11 flex-1",
							style: { accentColor: "var(--color-gold)" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "w-12 text-right tabular-nums",
							children: [Math.round(maxName * 100), "%"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex h-11 items-center gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-24 text-mist",
							children: "Breaker"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 5,
							max: 50,
							value: Math.round(breakerPct * 1e3),
							onChange: (event) => setRisk({ breakerPct: Number(event.target.value) / 1e3 }),
							className: "h-11 flex-1",
							style: { accentColor: "var(--color-gold)" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "w-12 text-right tabular-nums",
							children: [(breakerPct * 100).toFixed(1), "%"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex h-11 items-center gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-24 text-mist",
							children: "Slip"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "range",
							min: 0,
							max: 20,
							value: slipBps,
							onChange: (event) => setRisk({ slipBps: Number(event.target.value) }),
							className: "h-11 flex-1",
							style: { accentColor: "var(--color-gold)" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "w-12 text-right tabular-nums",
							children: [slipBps, "bp"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs leading-relaxed text-mist",
					children: "A fail on the quality gate blocks new risk. The breaker blocks new risk after the day’s loss. Flattens always work. This book stays in this browser."
				}),
				confirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							resetBook(localDay());
							setConfirm(false);
						},
						className: "h-11 rounded-lg bg-clay px-4 font-semibold text-ink",
						children: "Reset book"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setConfirm(false),
						className: "h-11 rounded-lg border border-line px-4 text-paper",
						children: "Keep it"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setConfirm(true),
					className: "mt-3 h-11 rounded-lg border border-line px-4 text-sm text-mist",
					children: "Reset paper book"
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Audit" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mist",
					children: "Latest 200 entries stay on this device. Nothing here is editable."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex max-h-80 flex-col gap-3 overflow-auto",
					children: audit.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-mist",
						children: "Fills, rejects, and model notes land here."
					}) : [...audit].reverse().map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mist",
						children: now ? ago(entry.ts, now) : "logged"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-paper",
						children: entry.message
					})] }, entry.id))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "text-sm font-medium text-paper",
					children: "How this desk is built"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "mt-3 flex list-decimal flex-col gap-2 pl-4 text-sm leading-relaxed text-mist",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Ingest pulls Yahoo daily bars, the ECB FX reference, public wires, and the week’s calendar." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The quality gate fails closed names and blocks new risk when a core tape is stale." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Signals are RSI, moving averages, and 5- and 20-day returns. No black box." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The model seat writes one note on request. It is not called when you open the desk." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The ensemble blends trend, reversion, the wire, and cross-asset votes with your weights." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Risk is a gross cap, a per-name cap, slippage, and a daily circuit breaker." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Execution is a paper adapter. No broker is connected." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The audit is append-only in this browser." })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 flex flex-col gap-1 text-sm text-mist",
					children: sources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: source.ok ? "text-paper" : "text-clay",
						children: [
							source.label,
							" — ",
							source.detail
						]
					}, source.id))
				})
			] }) })
		]
	});
}
var Input = object({
	focusId: string().min(1).max(40),
	weights: object({
		trend: number().min(0).max(100),
		revert: number().min(0).max(100),
		news: number().min(0).max(100),
		cross: number().min(0).max(100)
	})
});
var askResearch = createServerFn({ method: "POST" }).validator((input) => Input.parse(input)).handler(createSsrRpc("c6dbdbd866f5f8094e053d3d746c4f0c4710cf2089043fd47a867ef65926a294"));
function Chart({ quote }) {
	const [on, setOn] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setOn(true), []);
	const data = quote.bars.map((bar) => ({
		t: new Date(bar.t).toLocaleDateString("en-US", {
			month: "short",
			day: "numeric"
		}),
		v: Number(bar.c.toFixed(4))
	}));
	if (!on || data.length < 2) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-52 rounded-lg bg-raise md:h-64" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-52 md:h-64",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
				data,
				margin: {
					top: 8,
					right: 0,
					left: 0,
					bottom: 0
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
						id: "meridianFill",
						x1: "0",
						y1: "0",
						x2: "0",
						y2: "1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0%",
							stopColor: "var(--color-gold)",
							stopOpacity: .35
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "100%",
							stopColor: "var(--color-gold)",
							stopOpacity: 0
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "t",
						hide: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						hide: true,
						domain: ["auto", "auto"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						contentStyle: {
							background: "var(--color-panel)",
							border: "1px solid var(--color-line)",
							borderRadius: 12
						},
						labelStyle: { color: "var(--color-mist)" },
						itemStyle: { color: "var(--color-paper)" },
						formatter: (value) => [formatPx(quote.id, Number(value)), quote.pair]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						type: "monotone",
						dataKey: "v",
						stroke: "var(--color-gold)",
						fill: "url(#meridianFill)",
						strokeWidth: 1.75,
						dot: false,
						isAnimationActive: false
					})
				]
			})
		})
	});
}
function Weight({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex h-11 items-center gap-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-24 text-mist",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "range",
				min: 0,
				max: 100,
				value,
				onChange: (event) => onChange(Number(event.target.value)),
				className: "h-11 flex-1",
				style: { accentColor: "var(--color-gold)" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-8 text-right text-paper tabular-nums",
				children: value
			})
		]
	});
}
function FocusPanel({ quote, quotes, gate }) {
	const weights = useBook((state) => state.weights);
	const setWeights = useBook((state) => state.setWeights);
	const place = useBook((state) => state.place);
	const cash = useBook((state) => state.cash);
	const positions = useBook((state) => state.positions);
	const maxName = useBook((state) => state.maxName);
	const stored = useBook((state) => state.note);
	const remember = useBook((state) => state.rememberNote);
	const [notional, setNotional] = (0, import_react.useState)("50000");
	const [ticket, setTicket] = (0, import_react.useState)(null);
	const [fresh, setFresh] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setTicket(null);
	}, [quote.id]);
	const votes = votesOf(quote);
	const net = ensembleNet(votes, weights);
	const side = sideFromNet(net);
	const marks = {};
	for (const row of quotes) if (row.price) marks[row.id] = row.price;
	const book = markBook(cash, positions, marks);
	const room = Math.max(0, book.equity * maxName - (book.name[quote.id] ?? 0));
	const shown = fresh?.focusId === quote.id ? fresh : stored?.focusId === quote.id ? stored : null;
	const vsSma = quote.price != null && quote.sma20 ? (quote.price - quote.sma20) / quote.sma20 * 100 : null;
	const rangePos = quote.price != null && quote.hi52 && quote.lo52 && quote.hi52 > quote.lo52 ? (quote.price - quote.lo52) / (quote.hi52 - quote.lo52) * 100 : null;
	const mutation = useMutation({
		mutationFn: () => askResearch({ data: {
			focusId: quote.id,
			weights
		} }),
		onSuccess: (result) => {
			if (!result.ok) return;
			setFresh(result.note);
			if (!result.note.cached) remember(result.note);
		}
	});
	const send = (sideName) => {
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
			sideWord: side
		});
		setTicket(result);
	};
	const setWeight = (key, value) => setWeights({
		...weights,
		[key]: value
	});
	const stats = [
		["Day", formatPct(quote.changePct)],
		["5-day", formatPct(quote.ret5)],
		["20-day", formatPct(quote.ret20)],
		["RSI", quote.rsi == null ? "—" : quote.rsi.toFixed(0)],
		["vs 20-day", formatPct(vsSma)],
		["52-week", rangePos == null ? "—" : `${rangePos.toFixed(0)}% of range`]
	];
	const voteRows = [
		[
			"Trend",
			votes.trend,
			"20-day slope against the 50-day average"
		],
		[
			"Reversion",
			votes.revert,
			"Fades RSI outside 28–72"
		],
		[
			"Wire",
			votes.news,
			"Lexicon on headlines for this sleeve"
		],
		[
			"Cross-asset",
			votes.cross,
			"Dollar, yields, and the other books"
		]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: quote.pair }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-display text-3xl text-paper",
						children: quote.label
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-right",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-medium text-paper tabular-nums",
							children: formatPx(quote.id, quote.price)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("text-sm tabular-nums", toneClass(quote.changePct ?? 0, .02)),
							children: formatPct(quote.changePct)
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mist",
					children: [
						qualityWord(quote.quality),
						quote.frank != null ? ` · ECB ${formatPx(quote.id, quote.frank)} (${formatPct(quote.frankGapPct)} gap)` : "",
						` · sentiment ${formatScore(quote.sentiment)}`
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chart, { quote })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
					className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3",
					children: stats.map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs tracking-wide text-mist uppercase",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-1 text-sm text-paper tabular-nums",
						children: value
					})] }, label))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Ensemble" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: cn("font-display text-2xl", toneClass(net, .2)),
						children: [side === "long" ? "Long" : side === "short" ? "Short" : "Flat", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-base text-mist tabular-nums",
							children: net.toFixed(2)
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex flex-col gap-2",
					children: voteRows.map(([label, vote]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-mist",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("tabular-nums", vote > 0 ? "text-pine" : vote < 0 ? "text-clay" : "text-paper"),
							children: voteWord(vote)
						})]
					}, label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 border-t border-line pt-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weight, {
							label: "Trend",
							value: weights.trend,
							onChange: (value) => setWeight("trend", value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weight, {
							label: "Revert",
							value: weights.revert,
							onChange: (value) => setWeight("revert", value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weight, {
							label: "Wire",
							value: weights.news,
							onChange: (value) => setWeight("news", value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weight, {
							label: "Cross",
							value: weights.cross,
							onChange: (value) => setWeight("cross", value)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs leading-relaxed text-mist",
					children: "Sentiment itself is 40% five-day, 25% twenty-day, 20% RSI, 15% wire. A score, not a forecast."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Paper ticket" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-mist",
					children: [
						"Room under the name cap ",
						formatUsd(room),
						". Futures-style: notional is exposure, not cash spent."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						"25000",
						"50000",
						"100000"
					].map((amount) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setNotional(amount),
						className: cn("h-11 rounded-full border px-3 text-sm tabular-nums", notional === amount ? "border-gold text-gold" : "border-line text-mist"),
						children: formatUsd(Number(amount))
					}, amount))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-3 block text-sm text-mist",
					children: ["Notional", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						inputMode: "decimal",
						value: notional,
						onChange: (event) => setNotional(event.target.value),
						className: "mt-1 h-11 w-full rounded-lg border border-line bg-ink px-3 text-paper tabular-nums"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: quote.price == null,
						onClick: () => send("buy"),
						className: "h-11 rounded-lg bg-pine font-semibold text-ink disabled:opacity-40",
						children: "Buy"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: quote.price == null,
						onClick: () => send("sell"),
						className: "h-11 rounded-lg bg-clay font-semibold text-ink disabled:opacity-40",
						children: "Sell"
					})]
				}),
				ticket ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: cn("mt-3 text-sm leading-relaxed", ticket.ok ? "text-paper" : "text-clay"),
					children: ticket.message
				}) : null
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Model seat" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-relaxed text-mist",
					children: "One note when you ask. It reads this tape and does not run on a timer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => mutation.mutate(),
					disabled: mutation.isPending || quote.price == null,
					className: "mt-3 h-11 rounded-lg bg-gold px-4 font-semibold text-ink disabled:opacity-50",
					children: mutation.isPending ? "Writing…" : "Ask the model seat"
				}),
				mutation.data && !mutation.data.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-clay",
					children: mutation.data.error
				}) : null,
				shown ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "mt-4 border-t border-line pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs tracking-wide text-mist uppercase",
							children: [
								shown.bias,
								" · ",
								shown.cached ? "same tape" : "just written"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-1 font-display text-xl text-paper",
							children: shown.headline
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed text-paper",
							children: shown.brief
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm text-mist",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-paper",
								children: "Invalidation. "
							}), shown.invalidation]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-mist",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-paper",
								children: "Risk. "
							}), shown.risk]
						})
					]
				}) : null
			] })
		]
	});
}
function Tape({ quotes, selected, onSelect }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-col gap-4",
		children: GROUP_ORDER.map((group) => {
			const rows = quotes.filter((quote) => quote.group === group);
			if (!rows.length) return null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-2 font-display text-lg text-paper",
				children: GROUP_LABEL[group]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "overflow-hidden rounded-xl border border-line bg-panel",
				children: rows.map((quote) => {
					const change = quote.changePct ?? 0;
					const tone = change > .02 ? "up" : change < -.02 ? "down" : "flat";
					const active = quote.id === selected;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "border-b border-line last:border-b-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelect(quote.id),
							"aria-pressed": active,
							className: cn("grid w-full grid-cols-[1fr_auto_auto] items-center gap-3 px-3 py-3 text-left transition-colors", active ? "bg-raise" : "hover:bg-raise"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-baseline gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-paper",
											children: quote.pair
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("text-sm tabular-nums", toneClass(change, .02)),
											children: formatPct(quote.changePct)
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 block truncate text-sm text-mist",
										children: quote.label
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spark, {
									values: quote.bars.slice(-28).map((bar) => bar.c),
									tone
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-base font-medium text-paper tabular-nums",
										children: formatPx(quote.id, quote.price)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("block text-sm tabular-nums", toneClass(quote.sentiment)),
										children: formatScore(quote.sentiment)
									})]
								})
							]
						})
					}, quote.id);
				})
			})] }, group);
		})
	});
}
var FILTERS = [
	{
		id: "all",
		label: "All"
	},
	{
		id: "bloomberg",
		label: "Bloomberg"
	},
	{
		id: "whales",
		label: "Whales"
	},
	{
		id: "juice",
		label: "Juice"
	},
	{
		id: "delta",
		label: "Delta"
	},
	{
		id: "cnbc",
		label: "CNBC"
	},
	{
		id: "yahoo",
		label: "Yahoo"
	}
];
var EMPTY = {
	all: "The wires came back empty on this pull.",
	bloomberg: "No Bloomberg items on this pull.",
	whales: "Nothing on the open web is citing Unusual Whales right now. Their X account is not in the free set.",
	juice: "Financial Juice’s own feed is not free from here. Items show up only when a public story names them.",
	delta: "Nothing citing Walter Bloomberg or @deltaone on this pull. The X firehose itself is not free.",
	cnbc: "CNBC didn’t return items on this pull.",
	yahoo: "The Yahoo tape headlines missed this pull."
};
function Wire({ headlines, calendar, now }) {
	const [filter, setFilter] = (0, import_react.useState)("all");
	const rows = filter === "all" ? headlines : headlines.filter((item) => item.desks.includes(filter));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Desk wire" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm leading-relaxed text-mist",
				children: "Bloomberg, CNBC, and Yahoo are pulled as public wires. Unusual Whales, Financial Juice, and @deltaone appear only when those wires cite them. X’s firehose is not in the free set."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: FILTERS.map((item) => {
					const on = filter === item.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setFilter(item.id),
						className: cn("h-11 rounded-full border px-3 text-sm", on ? "border-gold bg-gold text-ink" : "border-line text-mist hover:text-paper"),
						children: item.label
					}, item.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 divide-y divide-line",
				children: rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "py-4 text-sm leading-relaxed text-mist",
					children: EMPTY[filter]
				}) : rows.map((item) => {
					const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-sm leading-snug text-paper",
						children: item.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 flex flex-wrap gap-x-2 text-xs text-mist",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.source }),
							now ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ago(item.time, now) }) : null,
							item.tone > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-pine",
								children: "bid tone"
							}) : null,
							item.tone < 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-clay",
								children: "offered tone"
							}) : null
						]
					})] });
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: item.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: item.url,
						target: "_blank",
						rel: "noreferrer",
						className: "block py-3 hover:text-gold",
						children: body
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "py-3",
						children: body
					}) }, item.id);
				})
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: "Calendar" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mist",
				children: "High and medium prints, this week. Times are local once the desk is live."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-3",
				children: calendar.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-mist",
					children: "No prints in the window."
				}) : calendar.map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-sm text-paper",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mr-2 font-medium text-gold",
								children: event.country
							}), event.title]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-0.5 block text-xs text-mist",
							children: [event.forecast ? `fcst ${event.forecast}` : "no forecast", event.previous ? ` · prev ${event.previous}` : ""]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "shrink-0 text-right text-xs text-mist",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: event.impact === "High" ? "block text-clay" : "block text-gold",
							children: event.impact
						}), now ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-0.5 block tabular-nums",
							children: eventWhen(event.time)
						}) : null]
					})]
				}, event.id))
			})
		] })]
	});
}
var TABS = [
	{
		id: "tape",
		label: "Tape",
		icon: Activity
	},
	{
		id: "desk",
		label: "Desk",
		icon: Compass
	},
	{
		id: "wire",
		label: "Wire",
		icon: Newspaper
	},
	{
		id: "book",
		label: "Book",
		icon: ScrollText
	}
];
function show(tab, current) {
	return current === tab ? "" : "max-md:hidden";
}
function DeskApp({ initial }) {
	const ready = useBookReady();
	const [tab, setTab] = (0, import_react.useState)("tape");
	const [selected, setSelected] = (0, import_react.useState)("gold");
	const [now, setNow] = (0, import_react.useState)(null);
	const query = useQuery({
		queryKey: ["meridian-desk"],
		queryFn: () => getSnapshot(),
		initialData: initial,
		initialDataUpdatedAt: initial.fetchedAt,
		staleTime: 3e4,
		refetchInterval: 9e4
	});
	(0, import_react.useEffect)(() => {
		const tick = () => setNow(Date.now());
		tick();
		const id = window.setInterval(tick, 3e4);
		return () => window.clearInterval(id);
	}, []);
	const snap = query.data;
	const quote = snap.quotes.find((row) => row.id === selected) ?? snap.quotes[0] ?? null;
	(0, import_react.useEffect)(() => {
		if (!ready || !snap.quotes.length) return;
		const marks = {};
		for (const row of snap.quotes) if (row.price) marks[row.id] = row.price;
		const state = useBook.getState();
		const equity = markBook(state.cash, state.positions, marks).equity;
		state.rollDay(localDay(), equity);
	}, [
		ready,
		snap.fetchedAt,
		snap.quotes
	]);
	const pick = (id) => {
		setSelected(id);
		if (window.matchMedia("(max-width: 767px)").matches) setTab("desk");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-ink text-paper",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 border-b border-line bg-ink",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-display text-2xl text-gold italic",
								children: "Meridian"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full border border-gold px-2 py-0.5 text-xs text-gold",
								children: "Paper"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-xs tracking-wide text-mist uppercase",
							children: "Forex · Gold · Commodities · Nasdaq"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GatePill, { status: snap.gate.status }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => void query.refetch(),
							"aria-label": "Refresh the tape",
							className: "flex h-11 w-11 items-center justify-center rounded-full border border-line text-paper",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: cn("size-4", query.isFetching && "animate-spin") })
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto flex w-full max-w-6xl flex-wrap gap-x-4 gap-y-1 px-4 pb-3 text-xs text-mist tabular-nums",
					children: now ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["LDN ", zoneClock("Europe/London", now)] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: nyCashOpen(now) ? "text-pine" : void 0,
							children: [
								"NY ",
								zoneClock("America/New_York", now),
								nyCashOpen(now) ? " cash" : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["TYO ", zoneClock("Asia/Tokyo", now)] })
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clocks settle on the desk" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-4 pb-28 md:pb-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pipeline, {
						snap,
						quote,
						ready
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-mist",
						children: snap.gate.notes[0]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: cn("grid grid-cols-2 gap-3 md:grid-cols-4", tab === "tape" || tab === "desk" ? "" : "max-md:hidden"),
						children: snap.groups.map((group) => {
							const active = quote?.group === group.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => pick(group.leadId),
								className: cn("rounded-xl border bg-panel p-3 text-left", active ? "border-gold" : "border-line"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, { children: group.label }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: cn("mt-1 font-display text-3xl tabular-nums", toneClass(group.score)),
										children: formatScore(group.score)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-paper",
										children: group.bias
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 truncate text-xs text-mist",
										children: group.caption
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Meter, { value: group.score }),
									group.drivers[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 truncate text-xs text-mist",
										children: group.drivers[0]
									}) : null
								]
							}, group.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 md:grid-cols-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: cn("md:col-span-3", show("desk", tab)),
							children: quote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FocusPanel, {
								quote,
								quotes: snap.quotes,
								gate: snap.gate
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mist",
								children: "The tape did not clear a single name."
							}) })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: cn("md:col-span-2", show("wire", tab)),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wire, {
								headlines: snap.headlines,
								calendar: snap.calendar,
								now
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: show("tape", tab),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tape, {
							quotes: snap.quotes,
							selected: quote?.id ?? selected,
							onSelect: pick
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: show("book", tab),
						children: ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookPanel, {
							quotes: snap.quotes,
							sources: snap.sources,
							now
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mist",
							children: "Opening the paper book…"
						}) })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
						className: "border-t border-line pt-4 text-xs leading-relaxed text-mist",
						children: "Paper only. Meridian is not a broker and not advice. Bars are Yahoo daily, FX is checked against the ECB, and the wires are public. Handles such as @deltaone show up only when those wires name them."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "nav-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-4",
					children: TABS.map((item) => {
						const Icon = item.icon;
						const on = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setTab(item.id),
							className: cn("flex h-14 w-full flex-col items-center justify-center gap-1 text-xs", on ? "text-gold" : "text-mist"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-4",
								strokeWidth: 1.75
							}), item.label]
						}) }, item.id);
					})
				})
			})
		]
	});
}
function GatePill({ status }) {
	const label = status === "pass" ? "Gate pass" : status === "watch" ? "Gate watch" : "Gate fail";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("rounded-full border px-2 py-1 text-xs", status === "pass" ? "border-pine text-pine" : status === "watch" ? "border-gold text-gold" : "border-clay text-clay"),
		children: label
	});
}
function Pipeline({ snap, quote, ready }) {
	const weights = useBook((state) => state.weights);
	const audit = useBook((state) => state.audit);
	const positions = useBook((state) => state.positions);
	const cash = useBook((state) => state.cash);
	const equityOpen = useBook((state) => state.equityOpen);
	const breakerPct = useBook((state) => state.breakerPct);
	const note = useBook((state) => state.note);
	const ok = snap.sources.filter((source) => source.ok).length;
	const signals = snap.quotes.filter((row) => row.trend !== 0).length;
	const marks = {};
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
		ready ? `${audit.length} logs` : "Audit"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "flex flex-wrap gap-2",
		children: chips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "rounded-full border border-line px-2 py-1 text-xs text-mist",
			children: chip
		}, chip))
	});
}
function Home() {
	const initial = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeskApp, { initial });
}
//#endregion
export { Home as component };
