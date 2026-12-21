/** Blender betiği için Anıtkabir ölçülerini JSON'a döker: npx tsx scripts/blender/dump-layout.ts > scripts/blender/layout.json */
import * as L from '../../src/app/monuments/anitkabir/layout';
import * as I from '../../src/app/monuments/anitkabir/interior';

const out = {
  PLAZA: L.PLAZA, STAIRS: L.STAIRS, PODIUM_H: L.PODIUM_H, STAIRS_DEPTH: L.STAIRS_DEPTH, STAIR_X0: L.STAIR_X0, TERRACE_X: L.TERRACE_X,
  FLIGHTS: L.FLIGHTS, flightX0: [0, 1, 2].map(L.flightX0), landingY: [0, 1, 2, 3].map(L.landingY), KURSU: L.KURSU,
  BRAZIER_WALL: L.BRAZIER_WALL, MAUSOLEUM: L.MAUSOLEUM, FRONT_X: L.FRONT_X, columns: L.mausoleumColumns(),
  BUILDING_H: L.BUILDING_H, GALLERY: L.GALLERY, buildings: L.buildings().map((b) => ({ ...b, parts: L.gallery(b) })),
  TOWER: L.TOWER, towers: L.towers(), LION_ROAD: L.LION_ROAD, STATUES: L.STATUES, STATUE_PED: L.STATUE_PED, ENTRY: L.ENTRY, LION_PED: L.LION_PED, lionPedestals: L.lionPedestals(), lions: L.lions(),
  FLAGPOLE: L.FLAGPOLE, INONU: L.INONU,
  HALL: I.HALL, COL_Z: I.COL_Z, pierXs: I.pierXs(), torchPositions: I.torchPositions(), SARCOPHAGUS: I.SARCOPHAGUS, SARC_PLINTH: I.SARC_PLINTH, SARC_STAND: I.SARC_STAND, SARC_BOTTOM_W: I.SARC_BOTTOM_W, portalXs: I.portalXs(), SARC_SIZE: I.SARC_SIZE,
};
process.stdout.write(JSON.stringify(out));
