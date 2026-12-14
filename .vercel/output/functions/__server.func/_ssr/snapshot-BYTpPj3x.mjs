import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as biasLabel, c as lookbackReturn, f as parseRss, g as sentimentScore, h as selectHeadlines, i as UNIVERSE, l as mean, m as rsi, o as crossVote, p as revertVote, t as CORE_IDS, u as newsAverage, v as sma, y as trendVote } from "./universe-D8MCA43F.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/snapshot-BYTpPj3x.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var UA = "MeridianDesk/1.0";
var TTL_MS = 45e3;
var cache = null;
var inflight = null;
async function getText(url, accept, ms = 8e3) {
	const res = await fetch(url, {
		headers: {
			"User-Agent": UA,
			Accept: accept
		},
		signal: AbortSignal.timeout(ms)
	});
	if (!res.ok) throw new Error(String(res.status));
	return res.text();
}
async function fetchQuote(instrument) {
	const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(instrument.symbol)}?interval=1d&range=6mo`;
	const result = JSON.parse(await getText(url, "application/json", 8e3)).chart?.result?.[0];
	if (!result?.meta) throw new Error("empty");
	const meta = result.meta;
	const stamps = result.timestamp ?? [];
	const raw = result.indicators?.quote?.[0]?.close ?? [];
	const paired = [];
	for (let i = 0; i < raw.length; i++) {
		const close = raw[i];
		const t = stamps[i];
		if (typeof close === "number" && Number.isFinite(close) && typeof t === "number") paired.push({
			t: t * 1e3,
			c: close
		});
	}
	const closes = paired.map((bar) => bar.c);
	const price = meta.regularMarketPrice ?? closes[closes.length - 1] ?? null;
	const prev = meta.previousClose ?? meta.chartPreviousClose ?? null;
	const changePct = typeof meta.regularMarketChangePercent === "number" ? meta.regularMarketChangePercent : price != null && prev ? (price - prev) / prev * 100 : null;
	const time = meta.regularMarketTime ? meta.regularMarketTime * 1e3 : paired[paired.length - 1]?.t ?? null;
	const ageMin = time == null ? Infinity : (Date.now() - time) / 6e4;
	const quality = price == null ? "missing" : ageMin < 50 ? "live" : ageMin < 5760 ? "close" : "stale";
	return {
		id: instrument.id,
		symbol: instrument.symbol,
		label: instrument.label,
		pair: instrument.pair,
		group: instrument.group,
		price,
		changePct,
		time,
		currency: meta.currency ?? "USD",
		bars: paired.slice(-90),
		rsi: rsi(closes),
		sma20: sma(closes, 20),
		sma50: sma(closes, 50),
		ret5: lookbackReturn(closes, 5),
		ret20: lookbackReturn(closes, 20),
		hi52: meta.fiftyTwoWeekHigh ?? null,
		lo52: meta.fiftyTwoWeekLow ?? null,
		dayHigh: meta.regularMarketDayHigh ?? null,
		dayLow: meta.regularMarketDayLow ?? null,
		frank: null,
		frankGapPct: null,
		news: 0,
		sentiment: 0,
		trend: 0,
		revert: 0,
		cross: 0,
		quality
	};
}
async function fetchFrank() {
	const text = await getText("https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,JPY,AUD,CAD", "application/json", 8e3);
	return JSON.parse(text).rates ?? {};
}
var FEEDS = [
	{
		id: "yahoo",
		label: "Yahoo wire",
		source: "Yahoo Finance",
		url: "https://feeds.finance.yahoo.com/rss/2.0/headline?s=GC=F,CL=F,SI=F,%5EIXIC,EURUSD=X&region=US&lang=en-US"
	},
	{
		id: "cnbc",
		label: "CNBC",
		source: "CNBC",
		url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=10000664"
	},
	{
		id: "bloomberg",
		label: "Bloomberg search",
		source: "Bloomberg",
		url: "https://news.google.com/rss/search?q=when:2d+source:Bloomberg+(gold+OR+nasdaq+OR+dollar+OR+oil+OR+fed)&hl=en-US&gl=US&ceid=US:en"
	},
	{
		id: "desks",
		label: "Desk mentions",
		source: "Open web",
		url: "https://news.google.com/rss/search?q=%22Unusual+Whales%22+OR+%22Financial+Juice%22+OR+FinancialJuice+OR+%22Walter+Bloomberg%22+OR+deltaone+when:14d&hl=en-US&gl=US&ceid=US:en"
	}
];
async function fetchCalendar() {
	const text = await getText("https://nfs.faireconomy.media/ff_calendar_thisweek.json", "application/json", 8e3);
	const rows = JSON.parse(text);
	const now = Date.now();
	return rows.filter((row) => row.impact === "High" || row.impact === "Medium").map((row) => {
		const time = Date.parse(row.date ?? "");
		return {
			id: `${row.country ?? ""}-${time}-${row.title ?? ""}`,
			title: row.title ?? "Release",
			country: row.country ?? "",
			impact: row.impact,
			time,
			forecast: row.forecast ?? "",
			previous: row.previous ?? ""
		};
	}).filter((row) => Number.isFinite(row.time) && row.time > now - 108e5).sort((a, b) => a.time - b.time).slice(0, 8);
}
function applyFrank(quotes, rates) {
	for (const instrument of UNIVERSE) {
		if (!instrument.frank || !instrument.frankKey) continue;
		const rate = rates[instrument.frankKey];
		const quote = quotes.find((row) => row.id === instrument.id);
		if (!quote || !rate || !quote.price) continue;
		const ref = instrument.frank === "invert" ? 1 / rate : rate;
		quote.frank = ref;
		quote.frankGapPct = (quote.price - ref) / ref * 100;
	}
}
function finishQuotes(quotes, headlines) {
	for (const quote of quotes) {
		quote.news = newsAverage(quote.group, headlines);
		quote.sentiment = quote.price == null ? 0 : sentimentScore({
			ret5: quote.ret5,
			ret20: quote.ret20,
			rsi: quote.rsi,
			news: quote.news
		});
		quote.trend = trendVote(quote.ret20, quote.ret5, quote.price, quote.sma50);
		quote.revert = revertVote(quote.rsi);
		quote.cross = 0;
	}
	const sentiment = {};
	for (const quote of quotes) sentiment[quote.id] = quote.sentiment;
	for (const quote of quotes) quote.cross = crossVote(quote.id, sentiment);
}
function driver(quote) {
	if (!quote) return null;
	const bits = [];
	if (quote.ret5 != null) {
		const sign = quote.ret5 > 0 ? "+" : "";
		bits.push(`5d ${sign}${quote.ret5.toFixed(1)}%`);
	}
	if (quote.rsi != null) bits.push(`RSI ${Math.round(quote.rsi)}`);
	return bits.length ? `${quote.pair} ${bits.join(" · ")}` : null;
}
function buildGroups(quotes) {
	const by = (id) => quotes.find((quote) => quote.id === id);
	const sent = (id) => by(id)?.sentiment ?? 0;
	const forexScore = mean([
		sent("eur"),
		sent("gbp"),
		sent("aud"),
		-sent("jpy"),
		-sent("cad"),
		-sent("dxy")
	]);
	const goldScore = sent("gold");
	const commodityIds = [
		"oil",
		"brent",
		"copper",
		"silver",
		"natgas"
	];
	const cmdtyScore = mean(commodityIds.map(sent));
	const nasdaqScore = mean([sent("nasdaq"), sent("nq")]);
	const leadCmdty = commodityIds.map((id) => by(id)).filter((quote) => Boolean(quote)).sort((a, b) => Math.abs(b.sentiment) - Math.abs(a.sentiment))[0];
	return [
		{
			id: "forex",
			label: "Forex",
			caption: "G10 vs dollar",
			score: forexScore,
			bias: biasLabel(forexScore),
			leadId: "eur",
			drivers: [driver(by("dxy")), driver(by("eur"))].filter((item) => Boolean(item))
		},
		{
			id: "gold",
			label: "Gold",
			caption: "COMEX",
			score: goldScore,
			bias: biasLabel(goldScore),
			leadId: "gold",
			drivers: [driver(by("gold")), by("gold")?.news ? by("gold").news > 0 ? "Wire bid" : "Wire offered" : null].filter((item) => Boolean(item))
		},
		{
			id: "commodities",
			label: "Commodities",
			caption: "Energy and metals",
			score: cmdtyScore,
			bias: biasLabel(cmdtyScore),
			leadId: leadCmdty?.id ?? "oil",
			drivers: [driver(leadCmdty), driver(by("oil"))].filter((item) => Boolean(item)).slice(0, 2)
		},
		{
			id: "nasdaq",
			label: "Nasdaq",
			caption: "Cash and futures",
			score: nasdaqScore,
			bias: biasLabel(nasdaqScore),
			leadId: "nasdaq",
			drivers: [driver(by("nasdaq")), driver(by("us10y"))].filter((item) => Boolean(item))
		}
	].map((card) => ({
		...card,
		drivers: card.drivers.slice(0, 2)
	}));
}
function buildGate(quotes, sources) {
	const notes = [];
	const coreMissing = CORE_IDS.filter((id) => {
		const quote = quotes.find((row) => row.id === id);
		return !quote || quote.quality === "missing" || quote.quality === "stale";
	});
	if (coreMissing.length) notes.push(`${coreMissing.map((id) => id.toUpperCase()).join(", ")} failed the freshness check.`);
	for (const quote of quotes) if (quote.frankGapPct != null && Math.abs(quote.frankGapPct) > 1.25) notes.push(`${quote.pair} is ${quote.frankGapPct.toFixed(1)}% from the ECB reference.`);
	const failedFeeds = sources.filter((source) => !source.ok && source.id !== "yahoo-bars");
	if (failedFeeds.length) notes.push(`${failedFeeds.map((source) => source.label).join(", ")} missed this pull.`);
	const bars = sources.find((source) => source.id === "yahoo-bars");
	if (bars && !bars.ok) notes.push("Price ingest is incomplete.");
	const status = coreMissing.length || bars && !bars.ok ? "fail" : notes.length ? "watch" : "pass";
	if (!notes.length) notes.push("Core tape is fresh enough to score.");
	return {
		status,
		notes
	};
}
async function buildSnapshot() {
	const sources = [];
	const quotes = (await Promise.all(UNIVERSE.map(async (instrument) => {
		try {
			return await fetchQuote(instrument);
		} catch {
			return null;
		}
	}))).filter((quote) => quote != null);
	const barOk = quotes.length >= 12;
	sources.push({
		id: "yahoo-bars",
		label: "Yahoo bars",
		ok: barOk,
		detail: `${quotes.length}/${UNIVERSE.length} names`
	});
	try {
		const rates = await fetchFrank();
		applyFrank(quotes, rates);
		const n = Object.keys(rates).length;
		sources.push({
			id: "ecb",
			label: "ECB reference",
			ok: n >= 4,
			detail: `${n} rates`
		});
	} catch {
		sources.push({
			id: "ecb",
			label: "ECB reference",
			ok: false,
			detail: "unreachable"
		});
	}
	const headlineBag = [];
	await Promise.all(FEEDS.map(async (feed) => {
		try {
			const xml = await getText(feed.url, "application/rss+xml, application/xml, text/xml", 8e3);
			const items = parseRss(xml, feed.id, feed.source);
			headlineBag.push(...items);
			sources.push({
				id: feed.id,
				label: feed.label,
				ok: items.length > 0,
				detail: `${items.length} items`
			});
		} catch {
			sources.push({
				id: feed.id,
				label: feed.label,
				ok: false,
				detail: "unreachable"
			});
		}
	}));
	let calendar = [];
	try {
		calendar = await fetchCalendar();
		sources.push({
			id: "calendar",
			label: "Calendar",
			ok: true,
			detail: calendar.length ? `${calendar.length} prints` : "none ahead"
		});
	} catch {
		sources.push({
			id: "calendar",
			label: "Calendar",
			ok: false,
			detail: "unreachable"
		});
	}
	const headlines = selectHeadlines(headlineBag);
	finishQuotes(quotes, headlines);
	const order = new Map(UNIVERSE.map((instrument, index) => [instrument.id, index]));
	quotes.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
	return {
		fetchedAt: Date.now(),
		quotes,
		groups: buildGroups(quotes),
		headlines,
		calendar,
		sources,
		gate: buildGate(quotes, sources)
	};
}
async function loadSnapshot(force = false) {
	if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.data;
	if (!inflight) inflight = buildSnapshot().then((data) => {
		cache = {
			at: Date.now(),
			data
		};
		return data;
	}).finally(() => {
		inflight = null;
	});
	return inflight;
}
var getSnapshot = createServerFn({ method: "GET" }).handler(createSsrRpc("7e697cda370e992b98bf4baafc0938dacec3d07ec7fab29b7b0ade3f4d443845"));
//#endregion
export { getSnapshot as n, loadSnapshot as r, createSsrRpc as t };
