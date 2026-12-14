# Test harness

The app is a single HTML file, so every test simply loads `../index.html` in a headless environment and drives the real UI. Nothing is mocked at the application level.

## Setup

```bash
cd tests
npm install
npx playwright install chromium   # only needed for the pw_* scripts
```

## Scripts

| File | Environment | What it proves |
| --- | --- | --- |
| `parse_check.py` | Python | Every inline `<script>` parses (`node --check`) and every `<style>` block parses as CSS. Also checks the loader SVG has balanced groups. |
| `word_test.js` | jsdom | Plays the Word Forge lesson game end to end: three stages, 175 XP, result screen, restart, back to the Game Room. |
| `async_err.js` | jsdom | Opens each of the 9 mini-games and quits fast, capturing errors that would only appear in deferred callbacks. |
| `solve2.js` | jsdom | Solves the Geography Lab (border circuit) and the Flag Lab run. |
| `persist2.js` | jsdom | Reloads mid-session and checks the room/session state is restored. |
| `pw_firststop2.js` | Playwright | Registers a fresh account and asserts the **first** card is Japan exactly once, then a normal random draw — including the case where the player never answers. |
| `pw_deck.js` | Playwright | Freezes and screenshots the launch deck in light, dark and Persian. |
| `pw_room.js` | Playwright | Opens the Game Room and plays Word Forge to the result screen. |
| `pw_shots.js` | Playwright | Regenerates every image in `docs/screenshots/`. |

## Which file is tested

The harness loads `index.html` by default. Point it at any other build with `CQF`:

```bash
CQF=versions/capitalquest-original.html node word_test.js
```

## Notes

- `lib.js` is the jsdom bootstrap: it stubs `Audio`, `matchMedia`, `scrollTo` and canvas so the real scripts run unmodified. `@napi-rs/canvas` supplies a working 2D context for the globe.
- The app is loaded over `http://localhost/app.html` inside jsdom on purpose — `file://` makes `localStorage` throw, which would silently change app behaviour.
- The `pw_*` scripts start their own static HTTP server on `127.0.0.1`, so no external service is required.
