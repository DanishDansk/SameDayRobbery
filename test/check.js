// Replays a winning run of every heist, then throws random buttons at each one.
import { readFileSync } from 'node:fs';
import { LEVELS } from '../js/levels.js';
import { Sim, U, rebuild, unpack } from '../js/sim.js';

const runs = JSON.parse(readFileSync(new URL('./runs.json', import.meta.url))), bad = [];
let seed = 3, steps = 0; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
LEVELS.forEach((level, i) => {
  const tracks = rebuild(level, (runs[i] || []).map(unpack));
  if (!tracks || tracks.length !== level.loot.length) return bad.push(`${level.name}: the saved run no longer wins`);
  const all = new Sim(level, tracks, false); while (all.state === 'play') all.step();
  if (all.taken.flat().some((v) => !v)) bad.push(`${level.name}: the replay misses some gold`);
  for (let n = 0; n < 6; n++) {
    const sim = new Sim(level, tracks.slice(0, n % level.loot.length)); let keys = 0;
    for (let t = 0; t < 1200 && sim.state === 'play'; t++) {
      if (rnd() < 0.05) keys = [1, 2, 4, 8, 16, 32, 65, 66, 64, 68, 6, 0][Math.floor(rnd() * 12)];
      sim.step(keys); sim.events.length = 0; steps++;
      const p = sim.p; if (sim.state === 'play' && (p.x < 0 || p.x > 26 * U || p.y < U || p.y > 15 * U)) { bad.push(`${level.name}: a player left the map`); break; }
    }
  }
});
console.log(`${LEVELS.length} heists replayed, ${steps} random steps.`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('All good.');
