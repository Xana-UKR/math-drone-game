# Increment 10a — Art on the board

Visuals were moved ahead of increment 9 by the author (2026-12-27). This increment replaces the
placeholder rectangles with the author's art in `src/assets/`. It is render only: core does not
change, and no outcome of a run changes. Explosions follow in 10b.

## In scope

- **New `src/render/assets.ts`**, the manifest (DESIGN §13). For each asset it holds the URL
  (Vite import), the artboard size, and the anchors listed below. These were measured from the
  files on 2026-12-27:
  - tank: 300×200, nose at the right edge; number panel 160×100 at (51.48, 49.9);
  - drone frame: 90×86, front facing **up**; prop centres at `propeller_dot1–4`, which are
    (4.83, 15.07), (85.3, 15.07), (79.79, 75.27) and (10.23, 75.31);
  - prop: 56.8×56.87, hub at its centre;
  - wall: `wall1–4.svg`, each 90×900;
  - ground: 1600×900.
- **`src/render/scene.ts`**
  - Every asset is drawn as an SVG `<image>`, not inlined. The files share Illustrator class and
    id names that would clash on one page.
  - **Ground** covers the whole 1600×900 area. The lane bands and the console rectangle are
    removed. Faint lane divider lines are drawn on top of the ground.
  - **Wall** spans x 1270–1360, the full height. Its left face, at 1270, is the new wall face.
    The image shown is `wall{1 + hits}`, where hits = `config.hearts − state.hearts`, clamped to
    0–3. The HUD stays in the base area, 1360–1600.
  - **Tank** is drawn at 150×100 (was 90×60). The number is centred on the panel, bold and dark,
    at a size where "100" fits inside it.
  - **Drone** is the frame plus 4 prop images. It is rotated so its front faces its direction of
    travel: left down the lane for a hit, along its diagonal for a miss. Including props it is
    about 100 units across, tuned by eye. Its nose leaves from the wall face as today.
    - **Props spin** (a trial, decided by the author). Each prop's angle is derived from
      `state.time`, so the spin follows the game loop and stops when the run ends.
  - The existing x mapping is kept, so a tank's nose still meets the wall face exactly at
    core x = 1. It now uses the new tank width and the new wall face.
- **`PLAN.md`**: at commit, the status line moves to 10b. (The reorder and the 10a/10b rows were
  recorded before implementation, at the author's request.)
- **`src/core/types.ts`** — added during verification, with the author's approval: in
  `defaultConfig`, `droneTraverseSeconds` changes from 0.4 to **1.2** (1.6 also tried; the author kept 1.2), so the drone stays visible
  long enough to be seen as one. This is a trial, judged by eye. DESIGN §6 makes drone speed a
  drama dial, not a fairness one, and tests pin their own 0.4. If it is kept, PLAN's tuning table
  and DESIGN §5's worked example (`≈ 0.69 at 5 s, 0.4 s, 34 s`) are updated at commit.
- **Tests:** none. This is a visual increment; what you look at is under "Done when".

## Out of scope

- Explosions on a kill or a breach (10b).
- A dev asset page (§13), wrecks or scorch marks, icon art for hearts or counters, and fonts.
- Changes to DESIGN §13 or §17 for `<image>` use and separate prop files. The author deferred
  these until the prop spin has been judged.
- Any change to `src/core/` other than `droneTraverseSeconds` above, to `src/app/`, or to the
  assets themselves.

## Done when

`npm run check` passes. In a real browser, at 4 lanes and at 6 (`lanes` in `defaultConfig`,
reverted afterwards):

- tanks drive right, and their noses touch the wall's left face exactly when a heart is lost;
- the wall shows the next damage stage after each breach, and the last one when the run is lost;
- a 2-digit tank number is readable on a phone-sized window, and "100" fits on the panel;
- a correct drone flies nose-first down the lane, a wrong one nose-first along its diagonal, and
  its props spin; the props stop when the end overlay appears;
- the problem, hearts and counters are readable on the ground's base area.

**Open decision for the author at verification: keep the props spinning, or not?** At the drone's
flight speed the spin may not be visible enough to matter. If it is dropped, the drone becomes one
static image with the props drawn in, and prop-dot anchors and the prop file go. Either way, the
answer goes into DESIGN §13/§17 at commit.
