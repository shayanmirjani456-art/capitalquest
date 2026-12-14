# CapitalQuest — Geography Academy

A single-file, offline geography study app. Flags, map geometry, styles, sounds and data all live inside one `index.html` — no build step, no backend, no network calls at runtime.

**Open the app:** [`index.html`](index.html) · **Live:** https://shayanmirjani456-art.github.io/capitalquest/

![Launch screen](docs/screenshots/02-loader-light.jpg)

---

## Repository map

```
.
├── index.html                     the app (single file, ~6.8 MB)
├── README.md
├── docs/
│   ├── CHANGELOG.md               what changed, version by version
│   ├── audit-report-fa.md         code + behaviour audit of the original build (Persian)
│   └── screenshots/               10 stills: light, dark, Persian, mobile, games
├── src/                           the layers added on top of the original file
│   ├── neo-atlas.css              NEO ATLAS skin
│   ├── neo-atlas.js               room-open queue, room sync, card stagger
│   ├── word-forge.css             class game styles
│   └── word-forge.js              class game logic (the etymology of "geography")
├── tests/                         headless harness — see tests/README.md
└── versions/
    └── capitalquest-original.html the untouched original build
```

The app itself stays one file **on purpose**: it runs from a USB stick, a school PC with no internet, or a browser with no server. `src/` holds the same additions as readable, reviewable files.

## What is inside

| Area | Contents |
| --- | --- |
| Study modes (8) | Classic Type, Multiple Choice, Flag Challenge, Weak Spots, Timed Sprint, Flashcards, Review Table, Map Challenge |
| Dataset | 245 capital records across 197 countries and territories, grouped by continent |
| Game Room | 9 short mini-games (ladder, true/false, matching, connecting, balloons, sentence, hunt, slide, mole) |
| Geography Lab | Border circuit and atlas challenges on a real map |
| Flag Lab | Flag-forge mode |
| Class game | **Word Forge** — the etymology of *geography* (γῆ + γράφειν), three stages, 175 XP |
| Progress | XP, levels, mastery per country, streaks, achievements — stored locally |

## Screens

| | |
| --- | --- |
| ![Launch deck, dark](docs/screenshots/03-loader-dark.jpg) | ![Launch deck, Persian](docs/screenshots/04-loader-persian.jpg) |
| ![First stop: Japan](docs/screenshots/05-first-stop-japan.jpg) | ![Game Room](docs/screenshots/06-game-room-light.jpg) |
| ![Word Forge](docs/screenshots/08-word-forge.jpg) | ![Mobile](docs/screenshots/09-mobile-first-stop.jpg) |

## Behaviour worth knowing

- **Theme & language:** light + English by default, applied before the first paint. Persian / RTL is one click away and fully supported. A saved choice always wins afterwards.
- **First stop:** after registering on a new device, the first card is always **Japan**, marked `FIRST STOP / JAPAN`. The marker is consumed immediately, so every later visit is a normal random draw.
- **Launch deck:** plays on sign-in and for ~0.9 s on later openings, with a watchdog that can never trap the page.

## Run it

Open `index.html` in any modern browser. For the fully correct experience (local storage, clipboard) serve it over HTTP instead of `file://`:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Publish with GitHub Pages

Already enabled for this repository: **Settings → Pages → Deploy from a branch → `main` / `/ (root)`**. To use your own copy:

```bash
git clone https://github.com/<username>/capitalquest.git
cd capitalquest
# edit index.html, then
git add -A && git commit -m "update" && git push
```

## Testing

```bash
cd tests && npm install && npx playwright install chromium
npm run parse        # syntax of every inline script and style block
npm run word         # Word Forge playthrough
npm run async        # mini-game error sweep
npm run first-stop   # Japan exactly once, then random
```

Results on the current build: 26 inline scripts and 7 style blocks parse cleanly, every playable game finishes with **0 console errors**.

## Notes

- Accounts are local to the browser profile (localStorage). There is no server and no real authentication — it is a study tool, not a login system.
- Fonts come from Google Fonts when online; offline the system stack takes over and the layout stays intact.
- No license file yet — add one (MIT is a common pick) before reusing this publicly.
