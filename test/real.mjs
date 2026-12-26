// Runs only on a throwaway Mac (GitHub's test machines): the plugin's keys against the real SnapApp, with a stand-in
// for the Stream Deck app alone. It takes a picture of the screen after each key. Run: node test/real.mjs <folder>
import { WebSocketServer } from "ws"; import { spawn, execFileSync } from "node:child_process"; import { mkdirSync } from "node:fs"; import path from "node:path"; import assert from "node:assert";
const ID = "im.snapapp.screenshots", out = process.argv[2] ?? "shots"; mkdirSync(out, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const run = (cmd, ...args) => { try { return execFileSync(cmd, args, { encoding: "utf8" }).trim(); } catch (e) { return ""; } };
const running = () => run("pgrep", "-x", "SnapApp") !== "";
const quit = async () => { run("pkill", "-x", "SnapApp"); for (let i = 0; i < 40 && running(); i++) await wait(100); };
const server = new WebSocketServer({ port: 0 }); await new Promise((r) => server.on("listening", r));
const info = { application: { font: "", language: "en", platform: "mac", platformVersion: "15", version: "7.6.0.1" }, plugin: { uuid: ID, version: "1.0.0.0" }, devicePixelRatio: 2, colors: {}, devices: [{ id: "D", name: "Deck", size: { columns: 5, rows: 3 }, type: 0 }] };
const child = spawn(process.execPath, ["bin/plugin.js", "-port", String(server.address().port), "-pluginUUID", ID, "-registerEvent", "registerPlugin", "-info", JSON.stringify(info)], { cwd: `${ID}.sdPlugin`, stdio: "inherit" });
const socket = await new Promise((r, no) => { server.on("connection", r); setTimeout(() => no(new Error("the plugin never connected")), 15000); });
const heard = []; socket.on("message", (m) => heard.push(JSON.parse(m)));
await wait(500);
const send = (event, name) => socket.send(JSON.stringify({ event, action: `${ID}.${name}`, context: name, device: "D", payload: { settings: {}, coordinates: { column: 0, row: 0 }, controller: "Keypad", isInMultiAction: false, state: 0, resources: {} } }));
const windows = () => run("swift", "-e", `import CoreGraphics; import Foundation; let l = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as! [[String: Any]]; for w in l where (w["kCGWindowOwnerName"] as? String) == "SnapApp" { let b = w["kCGWindowBounds"] as! [String: Any]; print(w["kCGWindowName"] ?? "-", b["Width"]!, b["Height"]!) }`);
let bad = 0;
for (const name of ["latest", "guide", "open", "scroll", "snip"]) {
	await quit(); heard.length = 0; send("willAppear", name); await wait(200); send("keyDown", name);
	for (let i = 0; i < 100 && !running(); i++) await wait(100);
	await wait(5000);
	const alert = heard.some((m) => m.event === "showAlert" || m.event === "openUrl"), up = running();
	run("screencapture", "-x", path.join(out, `${name}.png`));
	console.log(`${up && !alert ? "ok  " : "FAIL"} ${name}: SnapApp ${up ? "came up" : "did not start"}${alert ? ", the key showed an alert" : ""}\n${windows()}`);
	if (!up || alert) bad++;
}
await quit(); child.kill(); server.close(); assert.equal(bad, 0); process.exit(0);
