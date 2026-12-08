// Builds optimized WebP derivatives from mascots/portraits/<slug>.png:
// - mascots/portraits/web/<slug>-{320,640}.webp (320 px and 640 px wide, alpha kept)
// - mascots/portraits/avatar/<slug>-bust-{64,128}.webp (bust crop resized to 64x64 and 128x128, alpha kept)
// - mascots/portraits/avatar/<slug>-full-{160,320}.webp (whole master resized to 160 px and 320 px wide, alpha kept)
// Run manually when a portrait master or crop box changes: node scripts/portraits.mjs
// Requires cwebp (for example: brew install webp). build.mjs does not run this script.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { MASCOTS } from "./mascots.mjs";

const CWEBP = existsSync("/opt/homebrew/bin/cwebp") ? "/opt/homebrew/bin/cwebp" : "cwebp";
const WEB_WIDTHS = [320, 640];
const BUST_SIZES = [64, 128];
const FULL_WIDTHS = [160, 320];

mkdirSync("mascots/portraits/web", { recursive: true });
mkdirSync("mascots/portraits/avatar", { recursive: true });

const fmt = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

for (const m of MASCOTS) {
	const slug = m.name.toLowerCase();
	const src = `mascots/portraits/${slug}.png`;
	if (!existsSync(src)) throw new Error(`Missing portrait master: ${src}`);
	const bust = m.crops?.bust;
	if (!bust) throw new Error(`Missing bust crop for mascot: ${slug}`);

	const sizes = [fmt(statSync(src).size)];
	for (const w of WEB_WIDTHS) {
		const out = `mascots/portraits/web/${slug}-${w}.webp`;
		execFileSync(CWEBP, ["-quiet", "-q", "82", "-alpha_q", "90", "-resize", String(w), "0", src, "-o", out], { stdio: "inherit" });
		sizes.push(`${w}w: ${fmt(statSync(out).size)}`);
	}
	for (const n of BUST_SIZES) {
		const out = `mascots/portraits/avatar/${slug}-bust-${n}.webp`;
		execFileSync(
			CWEBP,
			[
				"-quiet",
				"-q",
				"82",
				"-alpha_q",
				"90",
				"-crop",
				String(bust.x),
				String(bust.y),
				String(bust.width),
				String(bust.height),
				"-resize",
				String(n),
				String(n),
				src,
				"-o",
				out,
			],
			{ stdio: "inherit" },
		);
		sizes.push(`bust-${n}: ${fmt(statSync(out).size)}`);
	}
	for (const w of FULL_WIDTHS) {
		const out = `mascots/portraits/avatar/${slug}-full-${w}.webp`;
		execFileSync(CWEBP, ["-quiet", "-q", "82", "-alpha_q", "90", "-resize", String(w), "0", src, "-o", out], { stdio: "inherit" });
		sizes.push(`full-${w}: ${fmt(statSync(out).size)}`);
	}
	console.log(`${slug.padEnd(11)} master ${sizes[0]}  |  ${sizes.slice(1).join("  |  ")}`);
}
