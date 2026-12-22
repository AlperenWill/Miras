/** Blender betikleri için Sümela planını ve arazi yüksekliklerini JSON'a döker: npx vite-node scripts/blender/dump-sumela.ts > plan.json */
import * as S from '../../src/app/games/sumela/site';
const N = { x0: -130, z0: -6, nx: 101, nz: 71, step: 2 }, terrain = Array.from({ length: N.nz }, (_, j) => Array.from({ length: N.nx }, (_, i) => +S.terrainY(N.x0 + i * N.step, N.z0 + j * N.step).toFixed(2)));
const { PATH, STAIR, GATE, DESC, LANDING_Y, LANDING, COURT, LEFT, INNER, CHURCH, TERRACE, AQUEDUCT } = S;
process.stdout.write(JSON.stringify({ PATH, STAIR, GATE, DESC, LANDING_Y, LANDING, COURT, LEFT, INNER, CHURCH, TERRACE, AQUEDUCT, terrain: { ...N, y: terrain } }));
