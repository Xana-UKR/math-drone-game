import type { Config, GameState } from '../core/types';
import { droneAsset, explosionAssets, groundAsset, propAsset, tankAsset, wallAsset } from './assets';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Landscape viewBox (DESIGN.md §3); render works in these units, core stays unitless. */
const VIEWBOX_WIDTH = 1600;
const VIEWBOX_HEIGHT = 900;

/** The base area (DESIGN.md §3) on the right edge, holding the HUD; the wall stands left of it. */
const BASE_WIDTH = 240;

const TANK_SCALE = 0.5;
const TANK_WIDTH = tankAsset.width * TANK_SCALE;
const TANK_HEIGHT = tankAsset.height * TANK_SCALE;
/** Sized so a 3-digit "100" fits inside the 80×50 on-screen number panel. */
const TANK_NUMBER_FONT_SIZE = 38;
const TANK_NUMBER_X =
  (tankAsset.numberPanel.x + tankAsset.numberPanel.width / 2 - tankAsset.width / 2) * TANK_SCALE;
const TANK_NUMBER_Y =
  (tankAsset.numberPanel.y + tankAsset.numberPanel.height / 2 - tankAsset.height / 2) * TANK_SCALE;

const LANE_LINE_COLOR = '#ffffff';
const LANE_LINE_OPACITY = 0.15;
const LANE_LINE_WIDTH = 2;

// Drone bounds in its own artboard units, props included (they overhang the frame).
const propOffsets = droneAsset.propDots.map((dot) => ({
  x: dot.x - propAsset.hub.x,
  y: dot.y - propAsset.hub.y,
}));
const DRONE_MIN_X = Math.min(0, ...propOffsets.map((p) => p.x));
const DRONE_MAX_X = Math.max(droneAsset.width, ...propOffsets.map((p) => p.x + propAsset.width));
const DRONE_MIN_Y = Math.min(0, ...propOffsets.map((p) => p.y));
const DRONE_MAX_Y = Math.max(droneAsset.height, ...propOffsets.map((p) => p.y + propAsset.height));
const DRONE_CENTER_X = (DRONE_MIN_X + DRONE_MAX_X) / 2;
const DRONE_CENTER_Y = (DRONE_MIN_Y + DRONE_MAX_Y) / 2;
/** About 100 units across, props included. */
const DRONE_SCALE = 100 / (DRONE_MAX_X - DRONE_MIN_X);
/** Front-to-back on screen: the art faces up, so its height becomes its length along travel. */
const DRONE_LENGTH = (DRONE_MAX_Y - DRONE_MIN_Y) * DRONE_SCALE;
/**
 * The core-x mapping below aligns a tank's *nose* to the wall at x = 1, so it is offset by half a
 * tank width. The drone shares that mapping (see `sync`) but is shorter, so without correcting
 * for the length difference its own nose would start short of the wall — a drone appearing in
 * open ground rather than launching from the wall (DESIGN.md §4).
 */
const DRONE_NOSE_OFFSET = (TANK_WIDTH - DRONE_LENGTH) / 2;
/** The art's front faces up (−y); rotating by this turns it to face +x. */
const DRONE_FRONT_ANGLE = -90;
const DRONE_HIT_ROTATION = 180 - DRONE_FRONT_ANGLE;
/** A miss flies from top-right to bottom-left (see `sync`). */
const DRONE_MISS_ROTATION =
  (Math.atan2(VIEWBOX_HEIGHT, -VIEWBOX_WIDTH) * 180) / Math.PI - DRONE_FRONT_ANGLE;
/** Degrees per second of game time; adjacent props counter-rotate. */
const PROP_SPIN_SPEED = 0;

/** Spent-heart glyphs sit at the same spot the remaining ones would, just greyed. */
const HEART_COLOR_REMAINING = '#d94f4f';
const HEART_COLOR_SPENT = '#9aa4ae';
const HEART_SPACING = 48;
const HEART_FONT_SIZE = 36;

/** The drone/destroyed counters sit below the problem, each other's own row. */
const COUNTER_FONT_SIZE = 28;
const COUNTER_COLOR = '#0b0f14';
/** Same grey as a spent heart — a refused tap reads as "I'm out", not as a bug. */
const COUNTER_COLOR_EMPTY = HEART_COLOR_SPENT;

/**
 * Wall clock, not the fixed timestep: this is input debounce on a decorative overlay, not
 * gameplay, and CLAUDE.md's motion rule doesn't reach it. A child mid-tap on a tank when the last
 * heart is lost must not have that same tap land on the overlay and skip straight into a new run
 * before they have seen the loss.
 */
const RESTART_DEBOUNCE_SECONDS = 0.75;

/**
 * End-of-run overlay layout (increment 4d, extended by 5b with the time line). All plain white
 * text over the scrim, sized down from the title to the per-entry list, with generous vertical
 * gaps so nothing it can show ever clips the viewBox. The worst case is 13 entries — every shot of
 * a `waveSize` 13 wave wrong, the most DESIGN.md §7's pool allows. A `waveSize` above 14 can exceed
 * 7 rows per column and reach the footer.
 */
const OVERLAY_TEXT_COLOR = '#ffffff';
const OVERLAY_CENTER_X = VIEWBOX_WIDTH / 2;
const OVERLAY_TITLE_FONT_SIZE = 64;
const OVERLAY_TITLE_Y = 110;
const OVERLAY_COUNT_FONT_SIZE = 30;
const OVERLAY_DESTROYED_Y = 190;
const OVERLAY_WRONG_COUNT_Y = 232;
/** The round-duration line (increment 5b), directly under "Wrong answers" at the same gap (42). */
const OVERLAY_TIME_Y = OVERLAY_WRONG_COUNT_Y + 42;
/**
 * The wrong-answer list sits between the counts/time and the footer. One column holds up to
 * `OVERLAY_LIST_MAX_ROWS_PER_COLUMN` entries; a longer list splits into two side-by-side columns
 * of (at most) that many rows each, so the vertical space the list occupies never grows past what
 * one column of that height already reserves — 13, the worst case, fits as 7 and 6. Pushed down
 * from 300 by the same 42 the time line added, so it still clears the time line above it.
 */
const OVERLAY_LIST_FONT_SIZE = 28;
const OVERLAY_LIST_TOP_Y = 342;
const OVERLAY_LIST_ROW_HEIGHT = 50;
const OVERLAY_LIST_MAX_ROWS_PER_COLUMN = 7;
const OVERLAY_LIST_COLUMN_LEFT_X = VIEWBOX_WIDTH * 0.27;
const OVERLAY_LIST_COLUMN_RIGHT_X = VIEWBOX_WIDTH * 0.73;
const OVERLAY_FOOTER_FONT_SIZE = 44;
const OVERLAY_FOOTER_Y = 820;

export interface Scene {
  svg: SVGSVGElement;
  observeStep(before: GameState, after: GameState, now: number): void;
  sync(state: GameState): void;
}

/**
 * Builds the SVG once: the ground, lane divider lines for `config.lanes`, the wall, and the base
 * area (DESIGN.md §3) right of it. Every lane terminates on the wall's left face, so widening
 * BASE_WIDTH or the wall also shortens `travel`, the pixels a tank covers in
 * `laneTraverseSeconds`. The base area carries one heart glyph per `config.hearts`, above the
 * problem text, and two counters below it: drones left and tanks destroyed (DESIGN.md §7).
 * `sync(state)` then creates, moves and removes one `<g>` per tank, keyed by id, and one `<g>` for
 * the drone, in a layer above the tanks, spinning its props from `state.time`; swaps the wall's
 * damage stage and recolours the hearts from `state.hearts`; updates the two
 * counters from `state.drones` and `state.correct`, greying the drone count at zero; and shows or
 * hides a full-screen end-of-run overlay, appended last so it sits above the drone layer too. The
 * overlay's title, counts, round duration and wrong-answer list (increment 4d/5b, DESIGN.md §16)
 * are built once, on the `playing` → ended edge, not every frame — the run is frozen by then, so
 * they cannot change.
 * `onSelectTank` is wired to a `click` listener on each tank node as it is created (DESIGN.md §17:
 * tap targeting needs no hit-testing code this way) — render only reports the tap; core decides
 * what it means. `onRestart` is wired the same way to the overlay, debounced for
 * `RESTART_DEBOUNCE_SECONDS` from the moment the overlay appears.
 */
export function createScene(
  config: Config,
  onSelectTank: (tankId: number) => void,
  onRestart: () => void,
): Scene {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

  const laneHeight = VIEWBOX_HEIGHT / config.lanes;

  /** An `<image>`, not inlined: the art files share Illustrator class and id names. */
  function createImage(
    url: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ): SVGImageElement {
    const image = document.createElementNS(SVG_NS, 'image') as SVGImageElement;
    image.setAttribute('href', url);
    image.setAttribute('x', String(x));
    image.setAttribute('y', String(y));
    image.setAttribute('width', String(width));
    image.setAttribute('height', String(height));
    return image;
  }

  svg.appendChild(createImage(groundAsset.url, 0, 0, VIEWBOX_WIDTH, VIEWBOX_HEIGHT));

  const baseX = VIEWBOX_WIDTH - BASE_WIDTH;
  // The wall's left face is where every lane terminates.
  const wallFaceX = baseX - wallAsset.width;

  for (let lane = 1; lane < config.lanes; lane += 1) {
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', '0');
    line.setAttribute('y1', String(lane * laneHeight));
    line.setAttribute('x2', String(wallFaceX));
    line.setAttribute('y2', String(lane * laneHeight));
    line.setAttribute('stroke', LANE_LINE_COLOR);
    line.setAttribute('stroke-opacity', String(LANE_LINE_OPACITY));
    line.setAttribute('stroke-width', String(LANE_LINE_WIDTH));
    svg.appendChild(line);
  }

  const wallImage = createImage(wallAsset.urls[0], wallFaceX, 0, wallAsset.width, VIEWBOX_HEIGHT);
  svg.appendChild(wallImage);
  let wallStage = 0;

  const problemText = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
  problemText.setAttribute('x', String(baseX + BASE_WIDTH / 2));
  problemText.setAttribute('y', String(VIEWBOX_HEIGHT / 2));
  problemText.setAttribute('text-anchor', 'middle');
  problemText.setAttribute('dominant-baseline', 'central');
  problemText.setAttribute('fill', '#0b0f14');
  // 40, not 48: the widest problem the generator can produce is 11 glyphs (`20 - 20 = ?`), and
  // SVG text is not clipped, so an overflow would run onto the wall.
  problemText.setAttribute('font-size', '40');
  problemText.setAttribute('font-family', 'system-ui, sans-serif');
  problemText.setAttribute('font-weight', 'bold');
  svg.appendChild(problemText);

  // One ♥ per config.hearts, in a row above the problem, centred on the base area.
  const consoleCenterX = baseX + BASE_WIDTH / 2;
  const heartsY = VIEWBOX_HEIGHT / 2 - 120;
  const heartNodes: SVGTextElement[] = [];
  for (let i = 0; i < config.hearts; i += 1) {
    const heart = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
    heart.setAttribute('x', String(consoleCenterX + (i - (config.hearts - 1) / 2) * HEART_SPACING));
    heart.setAttribute('y', String(heartsY));
    heart.setAttribute('text-anchor', 'middle');
    heart.setAttribute('dominant-baseline', 'central');
    heart.setAttribute('font-size', String(HEART_FONT_SIZE));
    heart.setAttribute('font-family', 'system-ui, sans-serif');
    heart.textContent = '♥';
    svg.appendChild(heart);
    heartNodes.push(heart);
  }

  // "Tanks left" (increment 4c) sits between the hearts row and the problem text, same style as
  // the hearts/drones/destroyed counters — the wave's own countdown, distinct from the drone pool.
  const tanksLeftText = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
  tanksLeftText.setAttribute('x', String(consoleCenterX));
  tanksLeftText.setAttribute('y', String((heartsY + VIEWBOX_HEIGHT / 2) / 2));
  tanksLeftText.setAttribute('text-anchor', 'middle');
  tanksLeftText.setAttribute('dominant-baseline', 'central');
  tanksLeftText.setAttribute('font-size', String(COUNTER_FONT_SIZE));
  tanksLeftText.setAttribute('font-family', 'system-ui, sans-serif');
  tanksLeftText.setAttribute('fill', COUNTER_COLOR);
  svg.appendChild(tanksLeftText);

  // Two counters below the problem — drones left and tanks destroyed (DESIGN.md §7) — each its
  // own row, with enough gap from problemText's own font-size (40, centred on the same y) that
  // neither ever overlaps it.
  const dronesText = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
  dronesText.setAttribute('x', String(consoleCenterX));
  dronesText.setAttribute('y', String(VIEWBOX_HEIGHT / 2 + 90));
  dronesText.setAttribute('text-anchor', 'middle');
  dronesText.setAttribute('dominant-baseline', 'central');
  dronesText.setAttribute('font-size', String(COUNTER_FONT_SIZE));
  dronesText.setAttribute('font-family', 'system-ui, sans-serif');
  svg.appendChild(dronesText);

  const destroyedText = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
  destroyedText.setAttribute('x', String(consoleCenterX));
  destroyedText.setAttribute('y', String(VIEWBOX_HEIGHT / 2 + 90 + HEART_FONT_SIZE));
  destroyedText.setAttribute('text-anchor', 'middle');
  destroyedText.setAttribute('dominant-baseline', 'central');
  destroyedText.setAttribute('font-size', String(COUNTER_FONT_SIZE));
  destroyedText.setAttribute('font-family', 'system-ui, sans-serif');
  destroyedText.setAttribute('fill', COUNTER_COLOR);
  svg.appendChild(destroyedText);

  const tankLayer = document.createElementNS(SVG_NS, 'g');
  svg.appendChild(tankLayer);

  // Appended after the tank layer, so paint order puts the drone above every tank.
  const droneLayer = document.createElementNS(SVG_NS, 'g');
  svg.appendChild(droneLayer);

  // Appended last of all, so paint order puts it above the drone layer too. Hidden by default —
  // `sync` reveals it for any `state.outcome` other than `'playing'` — `'lost'` or `'won'` alike.
  const overlay = document.createElementNS(SVG_NS, 'g');
  overlay.setAttribute('display', 'none');
  overlay.setAttribute('cursor', 'pointer');

  const overlayScrim = document.createElementNS(SVG_NS, 'rect');
  overlayScrim.setAttribute('x', '0');
  overlayScrim.setAttribute('y', '0');
  overlayScrim.setAttribute('width', String(VIEWBOX_WIDTH));
  overlayScrim.setAttribute('height', String(VIEWBOX_HEIGHT));
  overlayScrim.setAttribute('fill', '#000000');
  overlayScrim.setAttribute('fill-opacity', '0.7');
  overlay.appendChild(overlayScrim);

  /** A plain, centred overlay text node at a given y — every line below shares this shape. */
  function createOverlayText(y: number, fontSize: number, bold: boolean): SVGTextElement {
    const text = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
    text.setAttribute('x', String(OVERLAY_CENTER_X));
    text.setAttribute('y', String(y));
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('fill', OVERLAY_TEXT_COLOR);
    text.setAttribute('font-size', String(fontSize));
    text.setAttribute('font-family', 'system-ui, sans-serif');
    if (bold) text.setAttribute('font-weight', 'bold');
    return text;
  }

  // "You won!" / "Out of hearts", the two counts, the time, and the footer are fixed single
  // lines, built once; only their textContent changes. The wrong-answer list's row count (and so
  // its column layout) varies with the run, so its own nodes are rebuilt from scratch — see
  // `buildOverlayList`.
  const overlayTitle = createOverlayText(OVERLAY_TITLE_Y, OVERLAY_TITLE_FONT_SIZE, true);
  overlay.appendChild(overlayTitle);
  const overlayDestroyed = createOverlayText(OVERLAY_DESTROYED_Y, OVERLAY_COUNT_FONT_SIZE, false);
  overlay.appendChild(overlayDestroyed);
  const overlayWrongCount = createOverlayText(OVERLAY_WRONG_COUNT_Y, OVERLAY_COUNT_FONT_SIZE, false);
  overlay.appendChild(overlayWrongCount);
  const overlayTime = createOverlayText(OVERLAY_TIME_Y, OVERLAY_COUNT_FONT_SIZE, false);
  overlay.appendChild(overlayTime);

  const overlayListLayer = document.createElementNS(SVG_NS, 'g');
  overlay.appendChild(overlayListLayer);

  const overlayFooter = createOverlayText(OVERLAY_FOOTER_Y, OVERLAY_FOOTER_FONT_SIZE, true);
  overlayFooter.textContent = 'Tap to play again';
  overlay.appendChild(overlayFooter);

  /**
   * (Re)builds the wrong-answer list from `wrongAnswers`, keyed by nothing — called only on the
   * `playing` → ended edge (see `sync`), never per frame, since the list a frozen run ends with
   * never changes again. One column up to `OVERLAY_LIST_MAX_ROWS_PER_COLUMN` entries; beyond that,
   * two columns, first filled before the second, each capped at that same row count.
   */
  function buildOverlayList(wrongAnswers: GameState['wrongAnswers']): void {
    while (overlayListLayer.firstChild !== null) overlayListLayer.firstChild.remove();

    if (wrongAnswers.length === 0) {
      const text = createOverlayText(
        OVERLAY_LIST_TOP_Y + OVERLAY_LIST_ROW_HEIGHT / 2,
        OVERLAY_LIST_FONT_SIZE,
        false,
      );
      text.textContent = 'No wrong answers!';
      overlayListLayer.appendChild(text);
      return;
    }

    const columns = wrongAnswers.length > OVERLAY_LIST_MAX_ROWS_PER_COLUMN ? 2 : 1;
    const rows = Math.ceil(wrongAnswers.length / columns);

    wrongAnswers.forEach(({ problem, chosen }, i) => {
      const column = Math.floor(i / rows);
      const row = i % rows;
      const x =
        columns === 1
          ? OVERLAY_CENTER_X
          : column === 0
            ? OVERLAY_LIST_COLUMN_LEFT_X
            : OVERLAY_LIST_COLUMN_RIGHT_X;
      const y = OVERLAY_LIST_TOP_Y + row * OVERLAY_LIST_ROW_HEIGHT + OVERLAY_LIST_ROW_HEIGHT / 2;

      const text = createOverlayText(y, OVERLAY_LIST_FONT_SIZE, false);
      text.setAttribute('x', String(x));
      text.textContent =
        `${problem.a} ${problem.op} ${problem.b} = ${problem.answer} — you chose ${chosen}`;
      overlayListLayer.appendChild(text);
    });
  }

  svg.appendChild(overlay);

  // Effects sit above the end scrim, but never intercept tank or restart taps.
  const effectLayer = document.createElementNS(SVG_NS, 'g');
  effectLayer.setAttribute('pointer-events', 'none');
  svg.appendChild(effectLayer);
  const effects: { image: SVGImageElement; frames: readonly string[]; fps: number; started: number }[] = [];

  function observeStep(before: GameState, after: GameState, now: number): void {
    if (before.outcome !== 'playing') return;
    const remaining = new Set(after.tanks.map((tank) => tank.id));
    const hitId = after.correct > before.correct && before.drone?.kind === 'hit'
      ? before.drone.targetId : null;
    for (const tank of before.tanks) {
      if (remaining.has(tank.id)) continue;
      const hit = tank.id === hitId;
      const asset = hit ? explosionAssets.tank : explosionAssets.wall;
      const elapsed = after.time - before.time;
      const x = hit
        ? spawnX + Math.min(1, tank.x + elapsed / config.laneTraverseSeconds) * travel + TANK_WIDTH / 2
        : wallFaceX;
      const y = (tank.lane + 0.5) * laneHeight;
      const image = createImage(asset.frames[0], x - asset.size / 2, y - asset.size / 2, asset.size, asset.size);
      effectLayer.appendChild(image);
      effects.push({ image, frames: asset.frames, fps: asset.fps, started: now });
    }
  }

  // `null` until the overlay has shown at least once; `sync` sets it the step `state.outcome`
  // first reads something other than `'playing'`, and the click listener below refuses to act
  // until RESTART_DEBOUNCE_SECONDS has passed since then.
  let shownAt: number | null = null;
  overlay.addEventListener('click', () => {
    if (shownAt !== null && performance.now() - shownAt >= RESTART_DEBOUNCE_SECONDS * 1000) {
      onRestart();
    }
  });

  // Map core x so the tank's nose (its right edge, TANK_WIDTH / 2 from centre) sits exactly on the
  // wall's near face at x=1, and the tank's tail (its left edge) sits exactly on the viewBox's own
  // left edge at x=0 — increment 4c's entry fix: a tank's number is readable the instant it enters
  // rather than ~1.1 s later, when its off-screen half would otherwise have scrolled into view.
  // Render-only: core still starts every tank at x=0 and knows nothing about pixels.
  const spawnX = TANK_WIDTH / 2;
  const wallX = wallFaceX - TANK_WIDTH / 2;
  const travel = wallX - spawnX;

  const tankNodes = new Map<number, { g: SVGElement; label: SVGTextElement }>();

  function createTankNode(number: number): { g: SVGElement; label: SVGTextElement } {
    const g = document.createElementNS(SVG_NS, 'g');
    // Inherited by the hull and the number, so the label shows a hand rather than an I-beam.
    g.setAttribute('cursor', 'pointer');

    g.appendChild(
      createImage(tankAsset.url, -TANK_WIDTH / 2, -TANK_HEIGHT / 2, TANK_WIDTH, TANK_HEIGHT),
    );

    const label = document.createElementNS(SVG_NS, 'text') as SVGTextElement;
    label.setAttribute('x', String(TANK_NUMBER_X));
    label.setAttribute('y', String(TANK_NUMBER_Y));
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('dominant-baseline', 'central');
    label.setAttribute('fill', '#0b0f14');
    label.setAttribute('font-size', String(TANK_NUMBER_FONT_SIZE));
    label.setAttribute('font-family', 'system-ui, sans-serif');
    label.setAttribute('font-weight', 'bold');
    label.textContent = String(number);
    g.appendChild(label);

    tankLayer.appendChild(g);
    return { g, label };
  }

  function createDroneNode(): { g: SVGElement; props: SVGImageElement[] } {
    const g = document.createElementNS(SVG_NS, 'g');

    g.appendChild(createImage(droneAsset.url, 0, 0, droneAsset.width, droneAsset.height));

    const props = propOffsets.map((offset) => {
      const prop = createImage(propAsset.url, offset.x, offset.y, propAsset.width, propAsset.height);
      g.appendChild(prop);
      return prop;
    });

    droneLayer.appendChild(g);
    return { g, props };
  }

  let droneNode: { g: SVGElement; props: SVGImageElement[] } | null = null;
  /** Whether the overlay was shown as of the previous `sync` — the edge `shownAt` is set on. */
  let wasEnded = false;

  function sync(state: GameState): void {
    const now = performance.now();
    for (let i = effects.length - 1; i >= 0; i -= 1) {
      const effect = effects[i];
      if (effect === undefined) continue;
      const frame = Math.floor((now - effect.started) * effect.fps / 1000);
      const url = effect.frames[frame];
      if (url === undefined) {
        effect.image.remove();
        effects.splice(i, 1);
      } else {
        effect.image.setAttribute('href', url);
      }
    }
    const { problem } = state;
    problemText.textContent = problem === null ? '' : `${problem.a} ${problem.op} ${problem.b} = ?`;

    for (let i = 0; i < heartNodes.length; i += 1) {
      const heart = heartNodes[i];
      if (heart === undefined) continue;
      heart.setAttribute('fill', i < state.hearts ? HEART_COLOR_REMAINING : HEART_COLOR_SPENT);
    }

    const hits = Math.min(Math.max(config.hearts - state.hearts, 0), wallAsset.urls.length - 1);
    if (hits !== wallStage) {
      wallStage = hits;
      wallImage.setAttribute('href', wallAsset.urls[hits] ?? wallAsset.urls[0]);
    }

    tanksLeftText.textContent = `Tanks left ${state.tanks.length + state.pending.length}`;

    dronesText.textContent = `Drones ${state.drones}`;
    dronesText.setAttribute('fill', state.drones === 0 ? COUNTER_COLOR_EMPTY : COUNTER_COLOR);
    destroyedText.textContent = `Destroyed ${state.correct}`;

    const isEnded = state.outcome !== 'playing';
    overlay.setAttribute('display', isEnded ? 'inline' : 'none');
    if (isEnded && !wasEnded) {
      shownAt = performance.now();
      overlayTitle.textContent = state.outcome === 'won' ? 'You won!' : 'Out of hearts';
      overlayDestroyed.textContent = `Tanks destroyed: ${state.correct}`;
      overlayWrongCount.textContent = `Wrong answers: ${state.wrongAnswers.length}`;
      const seconds = Math.floor(state.time);
      overlayTime.textContent = `Time: ${seconds} second${seconds === 1 ? '' : 's'}`;
      buildOverlayList(state.wrongAnswers);
    }
    wasEnded = isEnded;

    const seen = new Set<number>();

    for (const tank of state.tanks) {
      seen.add(tank.id);

      let node = tankNodes.get(tank.id);
      if (node === undefined) {
        node = createTankNode(tank.number);
        node.g.addEventListener('click', () => onSelectTank(tank.id));
        tankNodes.set(tank.id, node);
      }

      const x = spawnX + tank.x * travel;
      const y = (tank.lane + 0.5) * laneHeight;
      node.g.setAttribute('transform', `translate(${x}, ${y})`);
    }

    for (const [id, node] of tankNodes) {
      if (!seen.has(id)) {
        node.g.remove();
        tankNodes.delete(id);
      }
    }

    const { drone } = state;
    if (drone === null) {
      if (droneNode !== null) {
        droneNode.g.remove();
        droneNode = null;
      }
    } else {
      if (droneNode === null) droneNode = createDroneNode();

      // `hit` shares the tanks' own spawnX/travel mapping, so the drawn impact coincides with
      // core's impact condition — plus DRONE_NOSE_OFFSET, which puts the drone's nose where a
      // tank's nose would be rather than its centre. `miss` is a decorative diagonal derived from
      // the single core scalar: top-right corner (x=1) to bottom-left (x=0) — core owns the
      // scalar, the diagonal is render's to draw.
      const [x, y] =
        drone.kind === 'hit'
          ? [spawnX + drone.x * travel + DRONE_NOSE_OFFSET, (drone.lane + 0.5) * laneHeight]
          : [drone.x * VIEWBOX_WIDTH, (1 - drone.x) * VIEWBOX_HEIGHT];
      const rotation = drone.kind === 'hit' ? DRONE_HIT_ROTATION : DRONE_MISS_ROTATION;
      droneNode.g.setAttribute(
        'transform',
        `translate(${x}, ${y}) rotate(${rotation}) scale(${DRONE_SCALE}) ` +
          `translate(${-DRONE_CENTER_X}, ${-DRONE_CENTER_Y})`,
      );

      // Derived from game time, so the spin pauses and stops with the run.
      const spin = (state.time * PROP_SPIN_SPEED) % 360;
      droneNode.props.forEach((prop, i) => {
        const dot = droneAsset.propDots[i];
        if (dot === undefined) return;
        const angle = i % 2 === 0 ? spin : -spin;
        prop.setAttribute('transform', `rotate(${angle}, ${dot.x}, ${dot.y})`);
      });
    }
  }

  return { svg, observeStep, sync };
}
