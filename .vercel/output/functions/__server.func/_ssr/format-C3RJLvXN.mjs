//#region node_modules/.nitro/vite/services/ssr/assets/format-C3RJLvXN.js
var usd = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0
});
var signedUsd = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0,
	signDisplay: "exceptZero"
});
function formatPx(id, value) {
	if (value == null || !Number.isFinite(value)) return "—";
	if (id === "us10y") return value.toFixed(3);
	if (id === "jpy" || id === "natgas" || id === "silver" || id === "copper") return value.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 3
	});
	if (value >= 1e3) return value.toLocaleString("en-US", {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	});
	if (value >= 20) return value.toLocaleString("en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
	return value.toLocaleString("en-US", {
		minimumFractionDigits: 4,
		maximumFractionDigits: 4
	});
}
function formatPct(value, digits = 2) {
	if (value == null || !Number.isFinite(value)) return "—";
	return `${value > 0 ? "+" : ""}${value.toFixed(digits)}%`;
}
function formatScore(value) {
	if (value > 0) return `+${value}`;
	return String(value);
}
function formatUsd(value) {
	return usd.format(value);
}
function formatSignedUsd(value) {
	return signedUsd.format(value);
}
function toneClass(value, dead = 8) {
	if (value > dead) return "text-pine";
	if (value < -dead) return "text-clay";
	return "text-mist";
}
function voteWord(vote) {
	if (vote > 0) return "Long";
	if (vote < 0) return "Short";
	return "Flat";
}
function qualityWord(quality) {
	if (quality === "live") return "Live";
	if (quality === "close") return "Last close";
	if (quality === "stale") return "Stale";
	return "Missing";
}
function ago(ts, now) {
	if (!ts) return "";
	const minutes = Math.round((now - ts) / 6e4);
	if (Math.abs(minutes) < 1) return "just now";
	if (minutes < 60 && minutes > 0) return `${minutes}m`;
	const hours = Math.round(minutes / 60);
	if (hours < 48 && hours > 0) return `${hours}h`;
	const days = Math.round(hours / 24);
	if (days > 0) return `${days}d`;
	return "ahead";
}
function localDay(date = /* @__PURE__ */ new Date()) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function zoneClock(timeZone, now) {
	return new Intl.DateTimeFormat("en-GB", {
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
		timeZone
	}).format(new Date(now));
}
function nyCashOpen(now) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: "America/New_York",
		weekday: "short",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).formatToParts(new Date(now));
	const pick = (type) => parts.find((part) => part.type === type)?.value ?? "";
	const weekday = pick("weekday");
	if (weekday === "Sat" || weekday === "Sun") return false;
	const minutes = Number(pick("hour")) * 60 + Number(pick("minute"));
	return minutes >= 570 && minutes < 960;
}
function eventWhen(ts) {
	return new Intl.DateTimeFormat("en-GB", {
		weekday: "short",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).format(new Date(ts));
}
//#endregion
export { formatScore as a, localDay as c, toneClass as d, voteWord as f, formatPx as i, nyCashOpen as l, eventWhen as n, formatSignedUsd as o, zoneClock as p, formatPct as r, formatUsd as s, ago as t, qualityWord as u };
