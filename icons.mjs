// Draws every icon of the plugin from one set of strokes: white line icons for Stream Deck's action list,
// the same lines on SnapApp's blue for the keys. The plugin's own mark is brand/icon.svg, unchanged.
import { writeFileSync, readFileSync } from "node:fs";
const out = "im.snapapp.screenshots.sdPlugin/imgs/";
const lines = {
	snip: '<path d="M3 7V4.5A1.5 1.5 0 0 1 4.5 3H7M13 3h2.5A1.5 1.5 0 0 1 17 4.5V7M17 13v2.5a1.5 1.5 0 0 1-1.5 1.5H13M7 17H4.5A1.5 1.5 0 0 1 3 15.5V13M10 7v6M7 10h6"/>',
	scroll: '<rect x="5" y="2.5" width="10" height="15" rx="1.5"/><path d="M10 6v8M7.5 11.5 10 14l2.5-2.5"/>',
	latest: '<rect x="2.5" y="4.5" width="12" height="10" rx="1.5"/><path d="m2.5 12 3.5-3 3 2.5M11 17.500l.6-2.300 4.600-4.600 1.700 1.700-4.600 4.600z"/>',
	open: '<path d="M2.5 15V5a1.500 1.500 0 0 1 1.500-1.500h3.200l1.800 2h7A1.500 1.500 0 0 1 17.500 7v8a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 15zM10 8.500v5M7.500 11h5"/>',
	guide: '<circle cx="4.500" cy="5" r="2"/><circle cx="4.500" cy="15" r="2"/><path d="M9.500 5h8M9.500 15h8M9.500 10h5M4.500 8.500v3"/>',
};
for (const [name, path] of Object.entries(lines)) {
	const drawing = `fill="none" stroke="#FFFFFF" stroke-linecap="round" stroke-linejoin="round"`;
	writeFileSync(`${out}actions/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" ${drawing} stroke-width="1.5">${path}</svg>`);
	writeFileSync(`${out}actions/${name}-key.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" fill="#0075DE"/><g transform="translate(37 24) scale(3.5)" ${drawing} stroke-width="1.5">${path}</g></svg>`);
}
const mark = readFileSync("../../apps/app/public/brand/icon.svg", "utf8").match(/<path[^>]*d="([^"]+)"/)[1];
writeFileSync(`${out}plugin/category.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="10 9 50 50"><path d="${mark}" fill="#FFFFFF" fill-rule="evenodd"/></svg>`);
