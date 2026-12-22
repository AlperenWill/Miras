/** Blender betiği için Galata kat planlarını JSON'a döker: npx vite-node scripts/blender/dump-galata-katlar.ts > plan.json */
import * as F from '../../src/app/games/galata/floors';
import * as H from '../../src/app/games/galata/hall';
process.stdout.write(JSON.stringify({ R: F.ROOM_R, CORE: F.CORE, STAIR: { a: F.STAIR_ANGLE, r: F.STAIR_R, len: F.STAIR_LEN, w: F.STAIR_W, hole: F.STAIR_HOLE, stepIn: F.STEP_IN }, SLAB: F.SLAB, SPIRAL: { ...F.SPIRAL, x: F.spiralPos[0], z: F.spiralPos[1] }, WALL_ITEM_R: F.WALL_ITEM_R, FLOORS: F.FLOORS,
  HALL: { R: H.HALL_R, arches: H.ARCHES, doors: H.ARCHES.map(H.isDoor), mouth: H.ARCH_MOUTH, end: H.ARCH_END } }));
