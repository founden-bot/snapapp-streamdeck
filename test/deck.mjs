// A stand-in for the Stream Deck app: starts the packed plugin the way Stream Deck does, presses every key,
// and reads what the plugin asked of the Mac. `open` and `osascript` are replaced by recorders first on PATH,
// so nothing opens on this screen. Run: npm test
import { WebSocketServer } from "ws"; import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, chmodSync, mkdirSync, utimesSync, existsSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import path from "node:path"; import assert from "node:assert";
const ID = "im.snapapp.screenshots", box = mkdtempSync(path.join(tmpdir(), "deck-")), bin = path.join(box, "bin"), log = path.join(box, "opened.txt"), home = path.join(box, "home"), desk = path.join(home, "Desktop"), work = path.join(home, "Work");
for (const d of [bin, desk, work]) mkdirSync(d, { recursive: true });
const tool = (name, body) => { const f = path.join(bin, name); writeFileSync(f, "#!/bin/sh\n" + body); chmodSync(f, 0o755); };
tool("open", `echo "$*" >> "${log}"\n`); tool("defaults", "exit 1\n");
const installed = (app) => tool("osascript", app ? `echo '${JSON.stringify(app)}'\n` : "echo ''\n");
const picture = (f, age, shot) => { writeFileSync(f, "x"); if (shot) execFileSync("xattr", ["-w", "com.apple.metadata:kMDItemIsScreenCapture", "1", f]); const t = Date.now() / 1000 - age; utimesSync(f, t, t); };
picture(path.join(desk, "older shot.png"), 500, true); picture(path.join(desk, "Screenshot new.png"), 100, true); picture(path.join(desk, "holiday photo.jpg"), 10, false); picture(path.join(work, "a.png"), 50); picture(path.join(work, "b.heic"), 5);
const server = new WebSocketServer({ port: 0 }); await new Promise((r) => server.on("listening", r));
const info = { application: { font: "", language: "en", platform: "mac", platformVersion: "26.6", version: "7.6.0.1" }, plugin: { uuid: ID, version: "1.0.0.0" }, devicePixelRatio: 2, colors: {}, devices: [{ id: "D", name: "Deck", size: { columns: 5, rows: 3 }, type: 0 }] };
const child = spawn(process.execPath, ["bin/plugin.js", "-port", String(server.address().port), "-pluginUUID", ID, "-registerEvent", "registerPlugin", "-info", JSON.stringify(info)], { cwd: `${ID}.sdPlugin`, env: { ...process.env, HOME: home, PATH: bin + ":" + process.env.PATH }, stdio: ["ignore", "pipe", "pipe"] });
let errors = ""; child.stderr.on("data", (d) => errors += d);
const socket = await new Promise((r, no) => { server.on("connection", r); setTimeout(() => no(new Error("the plugin never connected " + errors)), 8000); });
const heard = []; socket.on("message", (m) => heard.push(JSON.parse(m)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (ok, what, ms = 6000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(25)) if (ok()) return; throw new Error("timed out: " + what + " heard " + JSON.stringify(heard).slice(0, 600) + errors); };
await until(() => heard.some((m) => m.event === "registerPlugin" && m.uuid === ID), "registering");
const opened = () => existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [];
const send = (event, name, settings = {}) => socket.send(JSON.stringify({ event, action: `${ID}.${name}`, context: name, device: "D", payload: { settings, coordinates: { column: 0, row: 0 }, controller: "Keypad", isInMultiAction: false, state: 0, resources: {} } }));
const reset = () => { heard.length = 0; rmSync(log, { force: true }); };
const said = (event) => heard.filter((m) => m.event === event);
const app = "/Applications/SnapApp.app"; let passed = 0; const ok = (what) => { passed++; console.log("ok  " + what); };
for (const name of ["snip", "scroll", "latest", "open", "guide"]) send("willAppear", name);
await wait(150);
installed({ path: app, version: "0.3.46" });
for (const [name, address] of [["snip", "snapapp://capture"], ["scroll", "snapapp://scroll"], ["open", "snapapp://open"], ["guide", "snapapp://guide"]]) { reset(); send("keyDown", name); await until(() => opened().length, name); assert.deepEqual(opened(), [address]); assert.equal(said("showAlert").length, 0); ok(`${name} opens ${address}`); }
reset(); send("keyDown", "latest"); await until(() => opened().length, "latest"); assert.deepEqual(opened(), [`-a ${app} ${path.join(desk, "Screenshot new.png")}`]); ok("latest skips a newer photo and opens the newest real screenshot");
reset(); send("keyDown", "latest", { folder: "~/Work" }); await until(() => opened().length, "folder"); assert.deepEqual(opened(), [`-a ${app} ${path.join(work, "b.heic")}`]); ok("latest with a folder opens the newest picture in it");
reset(); send("keyDown", "latest", { folder: "~/Nowhere" }); await until(() => said("showAlert").length, "missing folder"); assert.deepEqual(opened(), []); ok("a folder that is not there shows the alert");
reset(); const began = Date.now(); send("keyDown", "snip", { delay: "3" }); await until(() => opened().length, "countdown"); const took = Date.now() - began; assert(took > 2900 && took < 4200, "took " + took);
assert.deepEqual(said("setImage").map((m) => decodeURIComponent(m.payload.image ?? "").match(/>(\d+)<\/text>/)?.[1] ?? "own"), ["3", "2", "1", "own"]); ok("a 3 second wait counts 3, 2, 1 on the key, then snips and puts the picture back");
reset(); send("keyDown", "snip", { delay: "3" }); await wait(1300); send("keyDown", "snip", { delay: "3" }); await wait(2600); assert.deepEqual(opened(), []); ok("pressing again cancels the countdown");
installed({ path: app, version: "0.3.38" }); reset(); send("keyDown", "scroll"); await until(() => said("openUrl").length, "old app"); assert.match(said("openUrl")[0].payload.url, /snapapp\.im\/download\?.*update-app/); assert.equal(said("showAlert").length, 1); assert.deepEqual(opened(), []); ok("an older SnapApp is told where the update is");
reset(); send("keyDown", "snip"); await until(() => opened().length, "old snip"); ok("the plain snip still works with that older SnapApp");
installed(null); reset(); send("keyDown", "snip"); await until(() => said("openUrl").length, "no app"); assert.match(said("openUrl")[0].payload.url, /snapapp\.im\/download\?.*get-app/); assert.deepEqual(opened(), []); ok("without SnapApp the key leads to the free download");
child.kill(); server.close(); rmSync(box, { recursive: true, force: true }); console.log(`${passed} checks passed`); process.exit(0);
