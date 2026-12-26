import streamDeck, { SingletonAction } from "@elgato/streamdeck";
import { findSnapApp, isAtLeast, latestScreenshot, openAddress, openWith } from "./mac.js";

const GET_SNAPAPP = "https://snapapp.im/download?utm_source=streamdeck&utm_medium=plugin&utm_campaign=get-app";
const UPDATE_SNAPAPP = "https://snapapp.im/download?utm_source=streamdeck&utm_medium=plugin&utm_campaign=update-app";
const ID = "im.snapapp.screenshots";

const countdownKey = (seconds) => "data:image/svg+xml," + encodeURIComponent(
	`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144"><rect width="144" height="144" fill="#0075DE"/><text x="72" y="98" text-anchor="middle" font-family="-apple-system,Helvetica" font-weight="600" font-size="78" fill="#fff">${seconds}</text></svg>`);

// Every key ends the same way: SnapApp does the work, or the key says plainly why it could not.
async function press(ev, needs, work) {
	try {
		const app = await findSnapApp();
		if (!app) {
			await ev.action.showAlert();
			await streamDeck.system.openUrl(GET_SNAPAPP);
			return;
		}
		if (needs && !isAtLeast(app.version, needs)) {
			streamDeck.logger.warn(`This key needs SnapApp ${needs}; ${app.version} is installed.`);
			await ev.action.showAlert();
			await streamDeck.system.openUrl(UPDATE_SNAPAPP);
			return;
		}
		if (await work(app) === false) await ev.action.showAlert();
	} catch (error) {
		streamDeck.logger.error("The key could not finish", error);
		await ev.action.showAlert();
	}
}

class Snip extends SingletonAction {
	manifestId = `${ID}.snip`;
	#waiting = new Map();

	async onKeyDown(ev) {
		if (this.#waiting.has(ev.action.id)) return this.#cancel(ev.action);
		const seconds = Number(ev.payload.settings.delay) || 0;
		if (!seconds) return press(ev, null, () => openAddress("capture"));
		let left = seconds;
		await ev.action.setImage(countdownKey(left));
		this.#waiting.set(ev.action.id, setInterval(async () => {
			left -= 1;
			if (left > 0) return ev.action.setImage(countdownKey(left));
			await this.#cancel(ev.action);
			await press(ev, null, () => openAddress("capture"));
		}, 1000));
	}

	onWillDisappear(ev) { clearInterval(this.#waiting.get(ev.action.id)); this.#waiting.delete(ev.action.id); }

	async #cancel(action) {
		clearInterval(this.#waiting.get(action.id));
		this.#waiting.delete(action.id);
		await action.setImage(undefined);
	}
}

class Scroll extends SingletonAction {
	manifestId = `${ID}.scroll`;
	onKeyDown(ev) { return press(ev, "0.3.45", () => openAddress("scroll")); }
}

class Latest extends SingletonAction {
	manifestId = `${ID}.latest`;
	onKeyDown(ev) {
		return press(ev, null, async (app) => {
			const file = await latestScreenshot(ev.payload.settings.folder);
			if (!file) return false;
			await openWith(app.path, file);
		});
	}
}

class OpenImage extends SingletonAction {
	manifestId = `${ID}.open`;
	onKeyDown(ev) { return press(ev, null, () => openAddress("open")); }
}

class Guide extends SingletonAction {
	manifestId = `${ID}.guide`;
	onKeyDown(ev) { return press(ev, "0.3.42", () => openAddress("guide")); }
}

for (const action of [new Snip(), new Scroll(), new Latest(), new OpenImage(), new Guide()]) streamDeck.actions.registerAction(action);
streamDeck.connect();
