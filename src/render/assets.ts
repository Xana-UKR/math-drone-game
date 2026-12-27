import droneUrl from '../assets/drone/drone.svg';
import propUrl from '../assets/drone/prop.svg';
import groundUrl from '../assets/ground/ground.svg';
import tankUrl from '../assets/tank/tank.svg';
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

/**
 * The asset manifest (DESIGN.md §13): each asset's URL, artboard size, and anchors, all in the
 * asset's own artboard units. Measured from the files on 2026-12-27.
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
  numberPanel: { x: 51.48, y: 49.9, width: 160, height: 100 } satisfies Rect,
} as const;

export const droneAsset = {
  url: droneUrl,
  width: 90,
  height: 86,
  front: 'up',
  /** `propeller_dot1–4`: the hub position of each prop. */
  propDots: [
    { x: 4.83, y: 15.07 },
    { x: 85.3, y: 15.07 },
    { x: 79.79, y: 75.27 },
    { x: 10.23, y: 75.31 },
  ] satisfies Point[],
} as const;

export const propAsset = {
  url: propUrl,
  width: 56.8,
  height: 56.87,
  hub: { x: 28.4, y: 28.43 } satisfies Point,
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
