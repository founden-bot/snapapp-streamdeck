// What the plugin asks of the Mac: which SnapApp opens snapapp:// links, how new it is, and the
// newest picture macOS itself marked as a screenshot. Nothing here reads the screen or sends anything.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const run = promisify(execFile);
const PICTURES = new Set([".png", ".jpg", ".jpeg", ".heic", ".tif", ".tiff"]);

const FIND_APP = `ObjC.import("AppKit");
var app = $.NSWorkspace.sharedWorkspace.URLForApplicationToOpenURL($.NSURL.URLWithString("snapapp://capture"));
if (app.isNil()) { "" } else {
  var version = $.NSBundle.bundleWithURL(app).objectForInfoDictionaryKey("CFBundleShortVersionString");
  JSON.stringify({ path: app.path.js, version: version.isNil() ? "0" : version.js });
}`;

export async function findSnapApp() {
	const { stdout } = await run("osascript", ["-l", "JavaScript", "-e", FIND_APP], { timeout: 8000 });
	const text = stdout.trim();
	return text ? JSON.parse(text) : null;
}

export function isAtLeast(version, wanted) {
	const have = version.split(".").map(Number), need = wanted.split(".").map(Number);
	for (let i = 0; i < Math.max(have.length, need.length); i++) {
		const a = have[i] || 0, b = need[i] || 0;
		if (a !== b) return a > b;
	}
	return true;
}

export const openAddress = (action) => run("open", [`snapapp://${action}`], { timeout: 8000 });
export const openWith = (app, file) => run("open", ["-a", app, file], { timeout: 8000 });

const inHome = (folder) => folder.replace(/^~(?=\/|$)/, homedir());

async function screenshotFolder() {
	try {
		const { stdout } = await run("defaults", ["read", "com.apple.screencapture", "location"], { timeout: 4000 });
		if (stdout.trim()) return inHome(stdout.trim());
	} catch { /* never changed: macOS saves to the Desktop */ }
	return path.join(homedir(), "Desktop");
}

async function newestPictures(folder) {
	const names = (await readdir(folder)).filter((name) => !name.startsWith(".") && PICTURES.has(path.extname(name).toLowerCase()));
	const dated = await Promise.all(names.map(async (name) => {
		const file = path.join(folder, name);
		return { file, at: (await stat(file)).mtimeMs };
	}));
	return dated.sort((a, b) => b.at - a.at).map((entry) => entry.file);
}

// macOS marks every screenshot it takes, so a photo or a download that is newer on the Desktop is skipped.
async function isScreenshot(file) {
	try { await run("xattr", ["-p", "com.apple.metadata:kMDItemIsScreenCapture", file], { timeout: 4000 }); return true; }
	catch { return false; }
}

export async function latestScreenshot(chosenFolder) {
	if (chosenFolder?.trim()) return (await newestPictures(inHome(chosenFolder.trim())))[0] ?? null;
	for (const file of (await newestPictures(await screenshotFolder())).slice(0, 40)) if (await isScreenshot(file)) return file;
	return null;
}
