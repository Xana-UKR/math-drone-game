import droneUrl from '../assets/drone/drone.svg';
import propUrl from '../assets/drone/prop.svg';
import groundUrl from '../assets/ground/ground.svg';
import tankUrl from '../assets/tank/tank.svg';
import droneIconUrl from '../assets/elements/drone_icon.svg';
import explodedIconUrl from '../assets/elements/exploided.png';
import heartUrl from '../assets/elements/heart.svg';
import heartLostUrl from '../assets/elements/heart_lost.svg';
import tankIconUrl from '../assets/elements/tank_icon.svg';
import wall1Url from '../assets/wall/wall1.svg';
import wall2Url from '../assets/wall/wall2.svg';
import wall3Url from '../assets/wall/wall3.svg';
import wall4Url from '../assets/wall/wall4.svg';
import tankExplosion1 from '../assets/effects/explosion_tank/explosionSmoke1.png';
import tankExplosion2 from '../assets/effects/explosion_tank/explosionSmoke2.png';
import tankExplosion3 from '../assets/effects/explosion_tank/explosionSmoke3.png';
import tankExplosion4 from '../assets/effects/explosion_tank/explosionSmoke4.png';
import tankExplosion5 from '../assets/effects/explosion_tank/explosionSmoke5.png';
import wallExplosion1 from '../assets/effects/explosion_wall/explosion1.png';
import wallExplosion2 from '../assets/effects/explosion_wall/explosion2.png';
import wallExplosion3 from '../assets/effects/explosion_wall/explosion3.png';
import wallExplosion4 from '../assets/effects/explosion_wall/explosion4.png';
import wallExplosion5 from '../assets/effects/explosion_wall/explosion5.png';
import tankShot1 from '../assets/effects/tank_fire/shot1.png';
import tankShot2 from '../assets/effects/tank_fire/shot2.png';
import tankShot3 from '../assets/effects/tank_fire/shot3.png';
import tankShot4 from '../assets/effects/tank_fire/shot4.png';

/**
 * The asset manifest (DESIGN.md §13): each asset's URL, artboard size, and anchors, all in the
 * asset's own artboard units.
 */

export interface Point {
  x: number;
  y: number;
}

export interface Rect extends Point {
  width: number;
  height: number;
}

export const tankAsset = {
  url: tankUrl,
  width: 300,
  height: 200,
  /** The gun tip sits on the artboard's right edge. */
  noseX: 300,
  muzzleY: 97.65,
  numberPanel: { x: 51.48, y: 49.9, width: 160, height: 100 } satisfies Rect,
} as const;

export const droneAsset = {
  url: droneUrl,
  width: 70,
  height: 64,
  /** The camera points left. SVG angles start at +x and increase clockwise. */
  frontAngle: 180,
  /** Hub positions from `propeller_dots`, ordered clockwise from the top left. */
  propDots: [
    { x: 6.87, y: 6.53 },
    { x: 63.28, y: 6.53 },
    { x: 63.28, y: 57.46 },
    { x: 6.87, y: 57.46 },
  ] satisfies Point[],
} as const;

export const propAsset = {
  url: propUrl,
  width: 30,
  height: 30,
  hub: { x: 14.93, y: 15 } satisfies Point,
} as const;

export const hudAssets = {
  heart: { remaining: heartUrl, spent: heartLostUrl, width: 20, height: 17 },
  drone: droneIconUrl,
  tank: { url: tankIconUrl, hit: explodedIconUrl, width: 11, height: 7 },
} as const;

export const wallAsset = {
  /** Index = breaches taken: intact, then after 1, 2 and 3 breaches. */
  urls: [wall1Url, wall2Url, wall3Url, wall4Url],
  width: 90,
  height: 900,
} as const;

export const groundAsset = {
  url: groundUrl,
  width: 1600,
  height: 900,
} as const;

export const explosionAssets = {
  tank: { frames: [tankExplosion1, tankExplosion2, tankExplosion3, tankExplosion4, tankExplosion5], fps: 10, size: 180 },
  wall: { frames: [wallExplosion1, wallExplosion2, wallExplosion3, wallExplosion4, wallExplosion5], fps: 10, size: 180 },
} as const;

export const tankFireAsset = {
  frames: [
    { url: tankShot1, width: 16, height: 52 },
    { url: tankShot2, width: 32, height: 56 },
    { url: tankShot3, width: 42, height: 76 },
    { url: tankShot4, width: 16, height: 52 },
  ],
  fps: 12,
  scale: 0.65,
} as const;
