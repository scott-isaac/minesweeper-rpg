# Dragonsweeper RPG (clone)

A vibe-coded clone of [Dragonsweeper](https://danielben.itch.io/dragonsweeper) by Daniel Benmergui, built with Vite + React. Started as a playground for experimenting with new mechanics / tools / metrics on top of the base game. Not finished.

**Play it:** https://scott-isaac.github.io/minesweeper-rpg/

> Credit: all design credit goes to Daniel Benmergui — this is a re-implementation of his game for hacking on, not an original design. If you just want to *play* Dragonsweeper, go buy/play the real one on itch.

## Current state

What works:

- 13×10 board with the Dragon anchored in the center and the full enemy roster (rats, bats, skeletons, slimes, gargoyles, minotaurs, demon knights, lovers, wizards, walls, mines, hearts, chests, orb, gnome, alien, dragon egg, etc.).
- Placement rules are in: Dragon Egg adjacent to Dragon; Orb at least 2 tiles from Dragon and edges; Mine Wizard in a corner; Lovers mirrored across the center column; Slime Wizard on an edge surrounded by 5 Purple Slimes; Walls placed as 3 non-touching adjacent pairs.
- Core loop: click to reveal, fight by taking damage equal to enemy power, collect for XP, level up (manual button) to heal and raise the cap.
- Item drops partially wired: Heart (full heal), Rat Reveal, Slime Reveal, Bomb Defuse (mines set to 0 power and neighbors recount).
- Orb reveals the 12 tiles in its "plus-shaped" neighborhood on collect.
- Rats face the Rat King (sprite flip).
- Game-over triggers when you click a tile with power > current HP; board reveals.

## What needs finishing

Mechanics / content:

- **Victory state.** Only `gameOver` on death is handled — beating the Dragon does nothing visible. Needs a win condition + win screen.
- **Auto level-up.** Level-up is a manual button; the original auto-levels when XP threshold is hit.
- **Crown drop from Dragon** has no mechanic attached — just becomes a tile.
- **Alien, Gnome, Evil Chest, XP Chest, Heart Chest** — defined in the enemy table but have no special behavior beyond generic reveal/collect. Chests in particular should probably have an "open" interaction.
- **Flagging / right-click marking** — classic minesweeper flag behavior isn't implemented.
- **Timer / score / run stats** — none. This was one of the reasons the project existed (adding metrics), but nothing landed.
- **Persistence** — no save state, seed sharing, or daily-seed mode.

Code health:

- `src/App.jsx` still has dead imports from the Vite template (`useState`, `reactLogo`, `viteLogo`, `App.css`).
- `src/minesweeper.jsx` imports `useEffect` but never uses it, redeclares `BOARD_HEIGHT` inside `shuffleBoard` (shadowing the module constant — harmless but confusing), and has an empty trailing `for` loop near the end of `shuffleBoard`.
- Several handlers mutate `board` directly before calling `setBoard([...board])` — works, but is React-anti-pattern and will bite once mechanics grow.
- All styling is inline; no CSS module or design pass.
- No tests.

## Running locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

Other scripts:

- `npm run build` — production build to `dist/`
- `npm run preview` — serve the built `dist/` locally
- `npm run lint` — ESLint

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which runs `npm ci && npm run build` and publishes `dist/` to GitHub Pages via `actions/deploy-pages`.

The Vite `base` is set to `/minesweeper-rpg/` in `vite.config.js` so asset paths resolve correctly under the Pages subpath. If you fork or rename the repo, update that.

**One-time setup after first push:** in GitHub → Settings → Pages, set **Source** to **GitHub Actions**.
