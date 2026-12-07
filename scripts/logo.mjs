// The tensquads Signal logo: outlined SVG masters in logo/source/.
// The mark is a coral figure ("1") and a rounded ring ("0").
// The lockup pairs the mark with the lowercase "tensquads" wordmark.
// Build every public logo file from this module; do not edit generated files in logo/ by hand.
import { readFileSync } from "node:fs";

const readMaster = (file) => readFileSync(new URL(`../logo/source/${file}`, import.meta.url), "utf8").trim();

const MASTERS = {
	signal: {
		light: readMaster("signal-light.svg"),
		dark: readMaster("signal-dark.svg"),
		mono: readMaster("signal-mono.svg"),
		"mono-reversed": readMaster("signal-mono-reversed.svg"),
	},
	wordmark: {
		light: readMaster("tensquads-light.svg"),
		dark: readMaster("tensquads-dark.svg"),
		mono: readMaster("tensquads-mono.svg"),
		"mono-reversed": readMaster("tensquads-mono-reversed.svg"),
	},
	appIcon: readMaster("app-icon.svg"),
};

export const INK = { light: "#151515", dark: "#FFF8F1" };
export const CORAL = { light: "#E9806A", dark: "#F2927D" };

const escAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function sizeSvg(source, { width, height, label }) {
	let out = source.replace(/<svg\b([^>]*)>/, (_, attrs) => {
		let next = attrs.replace(/\s+(?:width|height)="[^"]*"/g, "");
		if (label === "") {
			next = next.replace(/\s+role="[^"]*"/g, "").replace(/\s+aria-label="[^"]*"/g, "");
			if (!/\baria-hidden=/.test(next)) next += ' aria-hidden="true"';
		} else if (label != null) {
			next = next.replace(/\s+aria-hidden="[^"]*"/g, "");
			if (/\brole=/.test(next)) next = next.replace(/\brole="[^"]*"/, 'role="img"');
			else next += ' role="img"';
			if (/\baria-label=/.test(next)) next = next.replace(/\baria-label="[^"]*"/, `aria-label="${escAttr(label)}"`);
			else next += ` aria-label="${escAttr(label)}"`;
		}
		return `<svg${next} width="${width}" height="${height}">`;
	});
	if (label === "") out = out.replace(/<title>[\s\S]*?<\/title>/, "");
	else if (label != null) out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${escAttr(label)}</title>`);
	return out;
}

function viewBoxSize(source) {
	const m = /viewBox="([^"]+)"/.exec(source);
	const [, , w, h] = (m ? m[1] : "0 0 128 128").split(/\s+/).map(Number);
	return { w, h };
}

/** The standalone Signal mark. */
export function logoSvg({ size = 64, dark = false, variant, label } = {}) {
	const key = variant ?? (dark ? "dark" : "light");
	const source = MASTERS.signal[key];
	if (!source) throw new Error(`Unknown logo variant: ${key}`);
	return sizeSvg(source, { width: size, height: size, label });
}

/** The full lockup (Signal mark + lowercase wordmark). Pass `height` or `width`; the other follows the viewBox. */
export function wordmarkSvg({ height, width, dark = false, variant, label } = {}) {
	const key = variant ?? (dark ? "dark" : "light");
	const source = MASTERS.wordmark[key];
	if (!source) throw new Error(`Unknown wordmark variant: ${key}`);
	const { w, h } = viewBoxSize(source);
	let outW;
	let outH;
	if (width != null && height == null) {
		outW = width;
		outH = Math.round((width * h) / w);
	} else {
		outH = height ?? 64;
		outW = Math.round((outH * w) / h);
	}
	return sizeSvg(source, { width: outW, height: outH, label });
}

/** The app icon on its charcoal rounded-square tile. */
export function appIconSvg({ size = 64, label } = {}) {
	return sizeSvg(MASTERS.appIcon, { width: size, height: size, label });
}
