//#region node_modules/.nitro/vite/services/ssr/assets/universe-D8MCA43F.js
function clamp(n, lo, hi) {
	return Math.max(lo, Math.min(hi, n));
}
function rsi(closes, period = 14) {
	if (closes.length < period + 1) return null;
	let gain = 0;
	let loss = 0;
	for (let i = 1; i <= period; i++) {
		const diff = closes[i] - closes[i - 1];
		if (diff >= 0) gain += diff;
		else loss -= diff;
	}
	let avgGain = gain / period;
	let avgLoss = loss / period;
	for (let i = period + 1; i < closes.length; i++) {
		const diff = closes[i] - closes[i - 1];
		avgGain = (avgGain * (period - 1) + Math.max(diff, 0)) / period;
		avgLoss = (avgLoss * (period - 1) + Math.max(-diff, 0)) / period;
	}
	if (avgLoss === 0) return 100;
	return 100 - 100 / (1 + avgGain / avgLoss);
}
function sma(closes, period) {
	if (closes.length < period) return null;
	let sum = 0;
	for (let i = closes.length - period; i < closes.length; i++) sum += closes[i];
	return sum / period;
}
function lookbackReturn(closes, days) {
	if (closes.length <= days) return null;
	const then = closes[closes.length - 1 - days];
	const now = closes[closes.length - 1];
	if (!then) return null;
	return (now - then) / then * 100;
}
var POS = /\b(rally|rallies|surge|surges|soar|soars|rebound|rebounds|record|beats|easing|risk-on|upgrade|jumps|climbs|advances)\b/gi;
var NEG = /\b(slump|slumps|tumble|tumbles|plunge|plunges|selloff|sell-off|crash|hawkish|recession|sanction|sanctions|risk-off|misses|glut|downgrade|sinks|fears|falls)\b/gi;
function toneOf(title) {
	const pos = title.match(new RegExp(POS.source, "gi"))?.length ?? 0;
	const neg = title.match(new RegExp(NEG.source, "gi"))?.length ?? 0;
	if (pos + neg === 0) return 0;
	return clamp((pos - neg) / (pos + neg), -1, 1);
}
var GROUP_WORDS = {
	forex: /\b(forex|dollar|euro|yen|sterling|dxy|currency|currencies|fx)\b/i,
	gold: /\b(gold|bullion|xau|precious)\b/i,
	commodities: /\b(oil|crude|brent|wti|copper|silver|natural gas|commodity|commodities|opec|glut)\b/i,
	nasdaq: /\b(nasdaq|stocks|equities|equity|s&p|semiconductor|megacap|futures)\b/i,
	rates: /\b(yield|treasury|treasuries|fed\b|fomc|inflation|bond|bonds|rate hike|rate cut)\b/i
};
function groupsFor(title) {
	const groups = [];
	Object.keys(GROUP_WORDS).forEach((group) => {
		if (GROUP_WORDS[group].test(title)) groups.push(group);
	});
	return groups;
}
function sentimentScore(input) {
	const mom = input.ret5 == null ? 0 : clamp(input.ret5 / 4, -1, 1);
	const trend = input.ret20 == null ? 0 : clamp(input.ret20 / 8, -1, 1);
	const rsiPart = input.rsi == null ? 0 : clamp((input.rsi - 50) / 25, -1, 1);
	const score = (mom * .4 + trend * .25 + rsiPart * .2 + input.news * .15) * 100;
	return Math.round(clamp(score, -100, 100));
}
function trendVote(ret20, ret5, price, sma50) {
	if (price != null && ret20 != null && sma50 != null) {
		if (ret20 > 1.2 && price > sma50) return 1;
		if (ret20 < -1.2 && price < sma50) return -1;
	}
	if (ret5 != null) {
		if (ret5 > 2.2) return 1;
		if (ret5 < -2.2) return -1;
	}
	return 0;
}
function revertVote(value) {
	if (value == null) return 0;
	if (value >= 72) return -1;
	if (value <= 28) return 1;
	return 0;
}
function newsVote(news) {
	if (news > .2) return 1;
	if (news < -.2) return -1;
	return 0;
}
function crossVote(id, sentiment) {
	const g = (key) => sentiment[key] ?? 0;
	let score = 0;
	switch (id) {
		case "gold":
			score = -g("dxy") * .45 - g("us10y") * .4 - g("nasdaq") * .15;
			break;
		case "silver":
			score = g("gold") * .55 - g("dxy") * .25 - g("us10y") * .2;
			break;
		case "nasdaq":
		case "nq":
			score = -g("us10y") * .65 - g("dxy") * .35;
			break;
		case "oil":
		case "brent":
			score = g("nasdaq") * .35 - g("dxy") * .25 + g("copper") * .15;
			break;
		case "copper":
			score = g("nasdaq") * .5 - g("dxy") * .3;
			break;
		case "eur":
		case "gbp":
		case "aud":
			score = -g("dxy");
			break;
		case "jpy":
			score = g("dxy") * .55 + g("us10y") * .45;
			break;
		case "cad":
			score = -g("oil") * .45 + g("dxy") * .35;
			break;
		case "dxy":
			score = g("us10y") * .8;
			break;
		default: score = 0;
	}
	if (score > 18) return 1;
	if (score < -18) return -1;
	return 0;
}
function biasLabel(score) {
	if (score >= 15) return "Bid";
	if (score <= -15) return "Offered";
	return "Two-way";
}
function mean(values) {
	if (!values.length) return 0;
	return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}
function ensembleNet(votes, weights) {
	const denom = weights.trend + weights.revert + weights.news + weights.cross;
	if (denom <= 0) return 0;
	return (votes.trend * weights.trend + votes.revert * weights.revert + votes.news * weights.news + votes.cross * weights.cross) / denom;
}
function sideFromNet(net) {
	if (net > .2) return "long";
	if (net < -.2) return "short";
	return "flat";
}
function newsAverage(group, headlines) {
	const toned = headlines.filter((item) => item.groups.includes(group) && item.tone !== 0);
	if (!toned.length) return 0;
	return toned.reduce((sum, item) => sum + item.tone, 0) / toned.length;
}
function votesOf(quote) {
	return {
		trend: quote.trend,
		revert: quote.revert,
		news: newsVote(quote.news),
		cross: quote.cross
	};
}
function decode(value) {
	return value.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&/g, "&").replace(/</g, "<").replace(/>/g, ">").replace(/"/g, "\"").replace(/&#39;|'/g, "'").replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code))).replace(/\s+/g, " ").trim();
}
function tag(xml, name) {
	const match = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
	return match ? match[1].trim() : null;
}
function hash(text) {
	let h = 0;
	for (let i = 0; i < text.length; i++) h = h * 31 + text.charCodeAt(i) >>> 0;
	return h.toString(36);
}
function splitSource(title, fallback) {
	const cleaned = title.replace(/\s+-\s+Google News$/, "").trim();
	const idx = cleaned.lastIndexOf(" - ");
	if (idx > 20) return {
		title: cleaned.slice(0, idx).trim(),
		source: cleaned.slice(idx + 3).trim()
	};
	return {
		title: cleaned,
		source: fallback
	};
}
function tagDesks(title, source, feed) {
	const hay = `${title} ${source}`.toLowerCase();
	const desks = [];
	if (feed === "bloomberg" || hay.includes("bloomberg")) desks.push("bloomberg");
	if (hay.includes("unusual whale")) desks.push("whales");
	if (hay.includes("financial juice") || hay.includes("financialjuice")) desks.push("juice");
	if (hay.includes("walter bloomberg") || hay.includes("deltaone") || hay.includes("@deltaone")) desks.push("delta");
	if (feed === "cnbc" || source.toLowerCase().includes("cnbc")) desks.push("cnbc");
	if (feed === "yahoo") desks.push("yahoo");
	return [...new Set(desks)];
}
function parseRss(xml, feed, fallbackSource) {
	const chunks = xml.split(/<item[\s>]/i).slice(1);
	const items = [];
	for (const chunk of chunks) {
		const body = chunk.split(/<\/item>/i)[0] ?? chunk;
		const rawTitle = tag(body, "title");
		if (!rawTitle) continue;
		const decoded = decode(rawTitle);
		if (!decoded || decoded === "Google News") continue;
		const { title, source } = splitSource(decoded, fallbackSource);
		const link = decode(tag(body, "link") ?? "");
		const stamp = Date.parse(decode(tag(body, "pubDate") ?? tag(body, "dc:date") ?? ""));
		items.push({
			id: hash(title.toLowerCase()),
			title,
			source,
			url: link.startsWith("http") ? link : "",
			time: Number.isFinite(stamp) ? stamp : 0,
			desks: tagDesks(title, source, feed),
			groups: groupsFor(`${title} ${source}`),
			tone: toneOf(title)
		});
	}
	return items;
}
var DESK_PRIORITY = [
	"bloomberg",
	"whales",
	"juice",
	"delta"
];
function selectHeadlines(items) {
	const sorted = [...items].sort((a, b) => b.time - a.time);
	const picked = [];
	const seen = /* @__PURE__ */ new Set();
	const push = (item) => {
		if (seen.has(item.id)) return;
		seen.add(item.id);
		picked.push(item);
	};
	for (const desk of DESK_PRIORITY) {
		const hit = sorted.find((item) => item.desks.includes(desk));
		if (hit) push(hit);
	}
	for (const item of sorted) {
		if (picked.length >= 18) break;
		push(item);
	}
	return picked.sort((a, b) => b.time - a.time).slice(0, 18);
}
var UNIVERSE = [
	{
		id: "eur",
		symbol: "EURUSD=X",
		label: "Euro",
		pair: "EUR/USD",
		group: "forex",
		frank: "invert",
		frankKey: "EUR"
	},
	{
		id: "gbp",
		symbol: "GBPUSD=X",
		label: "Sterling",
		pair: "GBP/USD",
		group: "forex",
		frank: "invert",
		frankKey: "GBP"
	},
	{
		id: "jpy",
		symbol: "USDJPY=X",
		label: "Yen",
		pair: "USD/JPY",
		group: "forex",
		frank: "direct",
		frankKey: "JPY"
	},
	{
		id: "aud",
		symbol: "AUDUSD=X",
		label: "Aussie",
		pair: "AUD/USD",
		group: "forex",
		frank: "invert",
		frankKey: "AUD"
	},
	{
		id: "cad",
		symbol: "USDCAD=X",
		label: "Loonie",
		pair: "USD/CAD",
		group: "forex",
		frank: "direct",
		frankKey: "CAD"
	},
	{
		id: "dxy",
		symbol: "DX-Y.NYB",
		label: "Dollar index",
		pair: "DXY",
		group: "forex"
	},
	{
		id: "gold",
		symbol: "GC=F",
		label: "Gold",
		pair: "XAU",
		group: "gold"
	},
	{
		id: "silver",
		symbol: "SI=F",
		label: "Silver",
		pair: "XAG",
		group: "commodities"
	},
	{
		id: "oil",
		symbol: "CL=F",
		label: "WTI",
		pair: "CL",
		group: "commodities"
	},
	{
		id: "brent",
		symbol: "BZ=F",
		label: "Brent",
		pair: "BZ",
		group: "commodities"
	},
	{
		id: "copper",
		symbol: "HG=F",
		label: "Copper",
		pair: "HG",
		group: "commodities"
	},
	{
		id: "natgas",
		symbol: "NG=F",
		label: "Nat gas",
		pair: "NG",
		group: "commodities"
	},
	{
		id: "nasdaq",
		symbol: "^IXIC",
		label: "Nasdaq",
		pair: "IXIC",
		group: "nasdaq"
	},
	{
		id: "nq",
		symbol: "NQ=F",
		label: "Nasdaq fut.",
		pair: "NQ",
		group: "nasdaq"
	},
	{
		id: "us10y",
		symbol: "^TNX",
		label: "US 10-year",
		pair: "US10Y",
		group: "rates"
	}
];
var GROUP_ORDER = [
	"forex",
	"gold",
	"commodities",
	"nasdaq",
	"rates"
];
var GROUP_LABEL = {
	forex: "Forex",
	gold: "Gold",
	commodities: "Commodities",
	nasdaq: "Nasdaq",
	rates: "Rates"
};
var CORE_IDS = [
	"nasdaq",
	"gold",
	"eur",
	"oil"
];
//#endregion
export { sideFromNet as _, biasLabel as a, votesOf as b, lookbackReturn as c, newsVote as d, parseRss as f, sentimentScore as g, selectHeadlines as h, UNIVERSE as i, mean as l, rsi as m, GROUP_LABEL as n, crossVote as o, revertVote as p, GROUP_ORDER as r, ensembleNet as s, CORE_IDS as t, newsAverage as u, sma as v, trendVote as y };
