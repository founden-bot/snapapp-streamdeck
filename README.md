# SnapApp Screenshots for Stream Deck

Take a screenshot on your Mac from a Stream Deck key and mark it up straight away. The plugin is free. It controls [SnapApp](https://snapapp.im/?utm_source=github&utm_medium=streamdeck-readme), a native snipping tool for macOS, and it is made by the people who make SnapApp.

![Stream Deck keys beside a marked-up screenshot in SnapApp](docs/gallery-1.jpg)

## Install

1. Get SnapApp for macOS 14 or later: [snapapp.im/download](https://snapapp.im/download?utm_source=github&utm_medium=streamdeck-readme) or the Mac App Store.
2. Download [`im.snapapp.screenshots.streamDeckPlugin`](https://github.com/founden-bot/snapapp-streamdeck/releases/latest/download/im.snapapp.screenshots.streamDeckPlugin) and double-click it. The Stream Deck app (7.1 or later) asks whether to install it.
3. In the Stream Deck app, open **SnapApp Screenshots** in the list of actions and drag one onto a key.

## The keys

- **Snip an Area.** Drag over any part of the screen and it opens in the editor. Set a wait of 3, 5 or 10 seconds when you need to open a menu first: the key counts down, and a second press cancels.
- **Scrolling Screenshot.** Scroll through a page, a chat or a list and get one tall picture. Needs SnapApp 0.3.45 or later.
- **Annotate Latest Screenshot.** Opens your newest macOS screenshot, wherever you told macOS to save them, or the newest picture in a folder you choose.
- **Annotate an Image.** Pick any picture and draw on it.
- **New Step-by-Step Guide.** Turn several snips into one numbered how-to. Needs SnapApp 0.3.42 or later.

The download on snapapp.im has all five. The Mac App Store version can be a little behind; a key that needs a newer SnapApp says so and opens the download page.

![The wait before a snip, counted down on the key](docs/gallery-2.jpg)

## What is free and what is not

The plugin costs nothing. In SnapApp, snipping, arrows, shapes, text and the highlighter are free. Blur, redaction, numbered steps and copying text out of a picture belong to SnapApp Pro. Scrolling pictures of up to three screens and guides of up to three steps are free, longer ones are Pro. Pro can be bought once instead of by subscription: [prices](https://snapapp.im/pricing?utm_source=github&utm_medium=streamdeck-readme).

## Coming from another screenshot app

- **Skitch:** the last version is from 2020 and is built for Intel Macs, so it depends on Rosetta, which Apple is taking out of macOS. [What to move to](https://snapapp.im/skitch-alternative-mac?utm_source=github&utm_medium=streamdeck-readme).
- **CleanShot X:** there are Stream Deck plugins for it on Elgato Marketplace, so you do not need to switch to get keys. The reason to look at SnapApp is the price or the free editor.
- **The Mac's own screenshots:** keep using Shift-Command-4. The **Annotate Latest Screenshot** key opens what you just took.

## Privacy

The plugin sends nothing anywhere. It asks macOS where SnapApp is, reads the name and date of the newest screenshot for one of its keys, and opens SnapApp. Pictures stay on your Mac.

## How it works

Each key opens an address that SnapApp listens to, so you can use the same ones in Shortcuts, Keyboard Maestro, BetterTouchTool or a script:

```sh
open "snapapp://capture"   # snip an area
open "snapapp://scroll"    # scrolling screenshot
open "snapapp://open"      # pick a picture
open "snapapp://guide"     # new step-by-step guide
```

## Build it yourself

```sh
npm install
npm run build
npm test          # presses every key against a stand-in for the Stream Deck app
npm run validate  # Elgato's own check
npm run pack
```

The code is under the MIT license. SnapApp itself is a separate app with [its own terms](https://snapapp.im/legal/terms).

Something wrong? [Open an issue](https://github.com/founden-bot/snapapp-streamdeck/issues) or write to us through [snapapp.im/support](https://snapapp.im/support?utm_source=github&utm_medium=streamdeck-readme).

Stream Deck is a trademark of Corsair Memory, Inc. This plugin is not made or endorsed by them.

## Pro & Team Licenses (One-Time, Zero Renewals)

- **Try in your browser first (zero upload):** [snapapp.im/docs-screenshots](https://snapapp.im/docs-screenshots)
- **Solo Pro:** $1.99/mo, $9.99/yr, or $19.99 lifetime ($12.99 once with code `SNAPAPP2027` through Jan 15, 2027) at [snapapp.im/pro](https://snapapp.im/pro) (covers Mac, Windows, browser extensions, Obsidian, Webflow, and VS Code/Cursor).
- **Team Lifetime Packs:** 5 seats for $51.35 once ($79 regular) or Unlimited seats for $194.35 once ($299 regular) with code `SNAPAPP2027TEAM` through Jan 15, 2027 at [snapapp.im/teams](https://snapapp.im/teams).
## Partner & Creator Program (30% Commission, 60-Day Cookie)

Recommend SnapApp in a blog post, YouTube walkthrough, newsletter, or team guide and earn **30% on every website purchase** (60-day cookie, instant self-serve link, $25 minimum payout) across SnapApp Pro, Mac Team Packs (up to $89.70 per 25-Mac pack), Store Pictures, and SnapApp Annotate SDK (up to $447 per Enterprise license).

- Join in 30 seconds: https://snapapp.im/creators
- Jan 1 to Jan 15, 2027 New Year Offer: **35% off SnapApp Pro Lifetime ($12.99, code `SNAPAPP2027`)** at https://snapapp.im/pricing and **35% off Mac Team Packs (code `SNAPAPP2027TEAM`)** at https://snapapp.im/teams
