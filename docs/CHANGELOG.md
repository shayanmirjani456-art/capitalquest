# Changelog

All changes are layered on top of `versions/capitalquest-original.html`, which is kept untouched for reference.

## 1.2 — first stop, launch deck

### Added
- **Word Forge** class game in the Game Room (`src/word-forge.css`, `src/word-forge.js`): the etymology of *geography* — γῆ (gē, earth) + γράφειν (graphein, to write/describe) — in three stages (root assembly → 5 word-family matches → 3 questions), 175 XP, bilingual, resumable.
- **Launch deck** with a real orthographic globe built from the app's own country geometry (~3 000 projected points), a live route Lisbon → Rome → Istanbul → Tehran → Delhi, progress reporting and a watchdog.
- **First stop**: on a brand-new device the first card after registration is always Japan, marked `FIRST STOP / JAPAN`. The marker is consumed the moment that card is shown, so every later entry — and even a Restart in the same session — is a normal random draw.

### Changed
- Defaults are now **light theme + English**, applied before first paint (no flash). A saved preference always wins afterwards.
- Game Room sections renumbered and a new section added for the class game.
- Primary button gradient moved from cyan to indigo → violet (white-on-cyan failed contrast).

### Fixed
- Game Room open request silently dropped when triggered during the 1.35 s loader handoff.
- Featured card said “locked” while it was playable.
- Duplicate section number `۰۴` in the Game Room.
- Geography Lab target generator produced duplicate / first-equals-last options.
- Room session lost on page refresh (`boot()` ran before the store was bound).
- Launch deck did not mirror in Persian and its corner labels broke bidi ordering.

## 1.1 — audit pass

- Full code and behaviour audit of the original build: all 27 inline scripts parse, 14 playable games driven to completion, zero JS errors in normal flows.
- Report: [`audit-report-fa.md`](audit-report-fa.md).

## 1.0 — original

- `versions/capitalquest-original.html`, unmodified.
