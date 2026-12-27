# Increment 10b - Explosions

**Status: finished and approved by the author (2026-12-27).**

Show the author's existing frame-by-frame PNG effects when tanks are destroyed. This is decorative;
game outcomes and core state stay unchanged.

## In scope

- `src/render/assets.ts`: describe the ordered frames for `explosion_tank` and `explosion_wall`,
  with configurable frame rate and display size.
- `src/render/scene.ts`: show a tank explosion at each drone impact and a wall explosion at each
  breach, centred on the impact. Allow simultaneous effects and remove each after its last frame.
- `src/app/main.ts` and the scene interface: observe each fixed simulation step so multiple events
  between browser frames are not lost. Identify destroyed tanks from the state transition, including
  simultaneous breaches and a drone hit on the same step. A miss creates no explosion.
- Play effects through the final win or loss, even though game time has stopped; restart clears them.
  Keep the end summary usable and the final explosion visible.
- `PLAN.md`: move the status to increment 9 when this increment is committed.

## Out of scope

New artwork, sound, wrecks, changes to gameplay or `src/core/`, and a general effects engine.

## Done when

`npm run check` passes. In a browser, each drone kill and wall breach shows the correct animation at
the impact, including the final win or loss; overlapping events are all visible. Misses have no
explosion, restart leaves no old effects, and the animations' size and timing look right on a phone.
This is a visual increment: the author judges the animations by playing.

## Design decision for review

DESIGN section 13 specifies sprite sheets; the supplied explosion art is instead ten separate PNG
frames. This spec proposes using those existing files directly, with frame order and timing in the
manifest. The author approved this exception before implementation.
