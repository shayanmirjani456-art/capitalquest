# CapitalQuest — Geography Academy

A single-file, offline geography study app. Everything — flags, map geometry, styles, sounds and data — lives inside one `index.html`. No build step, no backend, no network calls at runtime.

**Live entry point:** [`index.html`](index.html)

---

## What is inside

| Area | Contents |
| --- | --- |
| Study modes (8) | Classic Type, Multiple Choice, Flag Challenge, Weak Spots, Timed Sprint, Flashcards, Review Table, Map Challenge |
| Dataset | 245 capital records across 197 countries and territories, grouped by continent |
| Game Room | 9 short mini-games (ladder, true/false, matching, connecting, balloons, sentence, hunt, slide, mole) |
| Geography Lab | Border circuit and atlas challenges on a real map |
| Flag Lab | Flag-forge mode |
| Class game | **Word Forge** — the etymology lesson behind the word *geography* (γῆ + γράφειν), three stages, 175 XP |
| Progress | XP, levels, mastery per country, streaks, achievements — stored locally |

## Defaults

- **Theme:** light. **Language:** English (Persian / RTL is one click away and fully supported).
- **First visit:** after registering, the very first card is always **Japan**, marked `FIRST STOP / JAPAN`. The marker is consumed immediately, so every later visit is a normal random draw.
- **Wait deck:** a launch screen appears on sign-in and for a beat on later openings (≈0.9 s, watchdog capped).

## Run it

Open `index.html` in any modern browser. That's it.

For the fully correct experience (local storage, clipboard) serve it over HTTP instead of `file://`:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publish with GitHub Pages

1. Push this repository (see below).
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/ (root)`**.
3. The app is served at `https://<username>.github.io/<repo>/`.

## Push this repo

The folder is already a git repository with one commit on `main`. Create an empty repository on GitHub (no README, no `.gitignore`), then:

```bash
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

If you would rather not use git, create the repository and drag `index.html` and `README.md` into the GitHub web uploader — the result is identical.

## Notes

- Accounts are local to the browser profile (localStorage). There is no server and no real authentication — it is a study tool, not a login system.
- The app is intentionally a single ~6.8 MB HTML file so it works from a USB stick, a school PC or offline.
- Fonts are loaded from Google Fonts when online; offline the system font stack takes over and the layout stays intact.

## License

Add a license of your choice before publishing publicly (MIT is a common pick for tools like this).
