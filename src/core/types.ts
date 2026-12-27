/**
 * Core is unitless: a tank's `x` runs 0 at spawn to 1 at the wall. Render maps that to pixels.
 */
export interface Tank {
  id: number;
  lane: number;
  x: number;
  number: number;
}

/** Pure arithmetic — `a op b`. Knows nothing about tanks. */
export interface Problem {
  a: number;
  op: '+' | '-';
  b: number;
  answer: number;
}

/** A `Problem` currently displayed, pinned to the tank whose number is its answer. */
export type LiveProblem = Problem & { targetId: number };

/**
 * One wrong tap, recorded at the moment it commits (`selectTank`, on launching a `miss` drone) —
 * a first slice of increment 8's outcome log (DESIGN.md §16: "Wrong answers resolving on impact"
 * is explicitly rejected). `problem` is the plain `Problem` the player was shown, with no
 * `targetId` — that id names a tank, not a fact worth keeping once the run is over.
 */
export interface WrongAnswer {
  problem: Problem;
  chosen: number;
}

/**
 * One problem shown, from appearing to resolving (increment 8, DESIGN.md §14). `shownAt` is game
 * time; each tap's `seconds` counts from it. `'open'` while the problem is live — only the last
 * record of a log can be — then `'correct'` (its drone hit), `'breached'` (its tank reached the
 * wall) or `'runEnded'` (the run was lost while it was still live). No distractor kind is stored:
 * `mistakesFor` computes it later.
 */
export interface ProblemRecord {
  problem: Problem;
  shownAt: number;
  taps: { chosen: number; seconds: number }[];
  result: 'open' | 'correct' | 'breached' | 'runEnded';
}

/**
 * One drone, in flight or absent — DESIGN.md §4: one at a time, no retargeting. `x` shares the
 * tanks' axis: 1 at the wall it launches from, 0 at the far edge. `hit` flies straight down the
 * target's own lane and carries the id of the tank it will destroy on impact; `miss` carries
 * neither — render derives its diagonal path from `x` alone.
 */
export type Drone =
  | { kind: 'hit'; x: number; lane: number; targetId: number }
  | { kind: 'miss'; x: number };

export interface GameState {
  time: number;
  tanks: Tank[];
  /**
   * The wave's not-yet-released tank numbers, in release order. Each step the spawn governor
   * (increment 6, `step`) offers `pending[0]` to the lowest-numbered empty lane, and lets it in only
   * if it would be clearable (`fairness.ts`) or the board is empty; a refused opening position's
   * number waits here at the head. Carries no lane or scheduled time: which lane a number enters is
   * decided in `step`.
   */
  pending: number[];
  nextId: number;
  problem: LiveProblem | null;
  drone: Drone | null;
  hearts: number;
  /**
   * DESIGN.md §7's drone pool: starts at `config.waveSize`, spends one per tap (`selectTank`), and
   * gains one back every `config.resupplyEvery` correct answers (`step`, on impact). A refused tap
   * at zero spends nothing.
   */
  drones: number;
  /**
   * Correct answers landed — a drone's impact on its own target, not the tap that launched it.
   * Drives resupply above, and doubles as the run's score (DESIGN.md §7).
   */
  correct: number;
  /** 4b adds `'won'`: the wave exhausted — board and pending both empty — with hearts left. */
  outcome: 'playing' | 'lost' | 'won';
  /**
   * Every wrong tap this run, in tap order (DESIGN.md §16, increment 8's outcome log) — the
   * end-of-run summary's source. `selectTank` appends one entry per wrong tap, not per problem, so
   * the same problem answered wrongly twice appears twice.
   */
  wrongAnswers: WrongAnswer[];
  /**
   * One record per problem shown, in the order shown (increment 8, DESIGN.md §14). Each event is
   * written by the function that causes it: `ensureProblem` opens a record, `selectTank` adds a
   * tap, `step` closes it. Nothing in the game reads it; `runLog` (`outcomes.ts`) wraps it.
   */
  log: ProblemRecord[];
}

/**
 * Placeholder tuning values for Milestone 1 (PLAN.md), filled in as the increments that use them
 * land — `waveSize` and `resupplyEvery` by increment 4b.
 */
export interface Config {
  readonly lanes: number;
  readonly laneTraverseSeconds: number;
  /**
   * The opening board's stagger, in core's unitless `x` — increment 4c: the tank at position `i`
   * of a shuffled lane order starts at `x = (i + 0.5) × openingStagger`, so the lanes open at
   * visibly different depths instead of all arriving together. Increment 6: these are candidate
   * positions, each placed only if clearable (`createGameState`), so a slow `tAnswerSeconds` can
   * leave the rearmost ones empty. A field, not a constant, so a later increment can tune it.
   */
  readonly openingStagger: number;
  /** DESIGN.md §7's N: the whole run is this many tanks, fixed at the start — not an endless feed. */
  readonly waveSize: number;
  /** DESIGN.md §7's M: a drone lands back in the pool every this many correct answers. */
  readonly resupplyEvery: number;
  readonly answerMin: number;
  readonly answerMax: number;
  readonly operandMin: number;
  readonly operandMax: number;
  /**
   * One knob covering both carrying in addition and borrowing in subtraction — DESIGN.md §10
   * calls this the real difficulty cliff, not magnitude: `4+3` and `8+7` are both "under 20" and
   * wildly different in difficulty at age five.
   */
  readonly allowCarry: boolean;
  /**
   * A **speed**, not a per-shot flight duration: the time to cross the full board width, wall to
   * far edge. DESIGN.md §6's fairness argument is that the gap between drone and tank closes at
   * `v_drone + v_tank`, so a near tank must die sooner than a distant one — a fixed duration would
   * break that.
   */
  readonly droneTraverseSeconds: number;
  /** DESIGN.md §7: hearts a run starts with; a breach costs one and zero ends the run. */
  readonly hearts: number;
  /**
   * DESIGN.md §6.1/§17a.1: the time a player needs to decide on an answer. The whole fairness
   * system — savability, the critical urgency threshold (`targeting.ts`), the spawn governor and
   * opening board (`step.ts`) and the dev-build assertion (`main.ts`), all through `fairness.ts` —
   * is derived from this one number, which §17a.1 calls out as needing to be measured from real
   * play rather than guessed. A placeholder until that measurement exists.
   */
  readonly tAnswerSeconds: number;
  /**
   * DESIGN.md §5's 0.5: the urgency at which the candidate pool narrows from the whole board to
   * the most urgent few (the "alert" tier). Below the derived critical threshold
   * (`targeting.ts`'s `criticalThreshold`), which always wins when it is lower than this.
   */
  readonly alertThreshold: number;
  /**
   * DESIGN.md §5's "2–3 most urgent": how many tanks the alert tier's candidate pool holds. 3, not
   * 2, at 4 lanes — leaves one lane's tank out of the pool rather than handing the pool the whole
   * board.
   */
  readonly alertPoolSize: number;
  /**
   * DESIGN.md §9's distractor level (increment 7, specs/07-distractor-strategies.md): `'off'` picks
   * the target's problem at random; `'traps'` prefers a problem whose named mistakes
   * (`mistakes.ts`) include a number already on the board, so the other tanks are likelier to be
   * the wrong answers a child really gives. `'near'` (increment 7b, specs/07b-near-distractors.md)
   * does everything `'traps'` does and also clusters the wave's numbers and the order they enter
   * in, so off-by-one and off-by-two neighbours share the board (`createGameState`, `step`).
   */
  readonly mistakeAnswers: 'off' | 'traps' | 'near';
  /** Which mistake kinds count as traps and are listed by `mistakesFor` (DESIGN.md §9). */
  readonly mistakeKinds: readonly MistakeKind[];
  /**
   * How many of the wave's numbers `'near'` draws as one cluster of neighbours before starting a
   * new one (increment 7b, specs/07b-near-distractors.md). Only `'near'` reads it; 1 draws as
   * `'traps'`. Larger clusters put close numbers on the board more often but narrow a run's
   * answers: 4 gives ~67% of problems a ±1/±2 tank on the board at 0-20 with a wave span of 18,
   * and a span of 68 at 0-100 instead of 14 for a single cluster.
   */
  readonly nearClusterSize: number;
}

/** DESIGN.md §9's named mistakes for a `+`/`-` problem; see `mistakes.ts` for how each is computed. */
export type MistakeKind =
  | 'offByOne'
  | 'offByTwo'
  | 'forgottenCarry'
  | 'operationSwap'
  | 'digitReversal';

export const defaultConfig: Config = {
  lanes: 4,
  // 34 s (PLAN.md, decided 2026-10-03): the placeholder 20 s crowded the board faster than a
  // realistic answer time could clear it, losing most runs by the tenth tank.
  laneTraverseSeconds: 34,
  // 0.05 (specs/04c-lane-refill.md, decided with the author): the opening tanks land at 0.025 /
  // 0.075 / 0.125 / 0.175 of the lane at 4 lanes — all in the left fifth, so the first breach is
  // ~28 s away rather than ~22 s, yet still ~1.7 s apart at the wall rather than all at once.
  openingStagger: 0.05,
  // N = 13, M = 4 (specs/04b-drones-wave-winning.md, decided with the author): budget
  // floor((N-1)/M) = 3 wrong answers, run ~78 s, inside DESIGN.md §2's 60-90 s.
  waveSize: 13,
  resupplyEvery: 4,
  answerMin: 0,
  answerMax: 20,
  operandMin: 0,
  operandMax: 20,
  allowCarry: true,
  // 1.2 s (specs/10a-art-on-the-board.md): at 0.4 s the drone art was too fast to see.
  droneTraverseSeconds: 1.2,
  hearts: 3,
  // 5 s (DESIGN.md §17a.1 placeholder, unmeasured): stands in for a per-age-tier value until real
  // play gives one.
  tAnswerSeconds: 5,
  alertThreshold: 0.5,
  alertPoolSize: 3,
  // 'near' with all five kinds (decided with the author after increment 7b, when she had outgrown
  // 'traps'): a ±1/±2 on another tank for ~67% of problems against ~41% at 'traps', keeping traps'
  // ~77% problem-dependent mistakes (300 seeds, 5 s answers); kinds are narrowed as play shows
  // which ones she actually makes. Players get to change the level in the settings UI (10+).
  mistakeAnswers: 'near',
  mistakeKinds: ['offByOne', 'offByTwo', 'forgottenCarry', 'operationSwap', 'digitReversal'],
  // 4 (specs/07b-near-distractors.md, decided with the author): one board's worth of tanks at 4
  // lanes; ~67% ±1/±2 on the board at 0-20 and a wave spanning 68 numbers at 0-100.
  nearClusterSize: 4,
};
