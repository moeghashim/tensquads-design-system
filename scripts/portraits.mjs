// Builds optimized WebP derivatives (320 px and 640 px wide, alpha kept) from mascots/portraits/<slug>.png.
// Run manually when a portrait master changes: node scripts/portraits.mjs
// Requires cwebp (for example: brew install webp). build.mjs does not run this script.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { MASCOTS } from "./mascots.mjs";

const CWEBP = existsSync("/opt/homebrew/bin/cwebp") ? "/opt/homebrew/bin/cwebp" : "cwebp";
const WIDTHS = [320, 640];

mkdirSync("mascots/portraits/web", { recursive: true });

const fmt = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

for (const m of MASCOTS) {
	const slug = m.name.toLowerCase();
	const src = `mascots/portraits/${slug}.png`;
	if (!existsSync(src)) throw new Error(`Missing portrait master: ${src}`);
	const sizes = [fmt(statSync(src).size)];
	for (const w of WIDTHS) {
		const out = `mascots/portraits/web/${slug}-${w}.webp`;
		execFileSync(CWEBP, ["-quiet", "-q", "82", "-alpha_q", "90", "-resize", String(w), "0", src, "-o", out], { stdio: "inherit" });
		sizes.push(`${w}w: ${fmt(statSync(out).size)}`);
	}
	console.log(`${slug.padEnd(11)} master ${sizes[0]}  |  ${sizes.slice(1).join("  |  ")}`);
}
