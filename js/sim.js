// The rules of the game, with no drawing and no clock. Whole numbers only, 60 steps a second,
// so the same button presses always give the same run. A past you is just a saved list of presses.
export const W = 27, U = 154, RUN = 14, CLIMB = 11, FALL = 22, PATROL = 11;
export const HOLE = 420, DIG = 14, GUARD_STUCK = 280, YOU_STUCK = 170, GATE_HOLD = 120, CAGE = 600, REWIND = 180;
export const KEY = { L: 1, R: 2, U: 4, D: 8, DL: 16, DR: 32, J: 64 };
// Height of a hop on each step: 28 steps, just over one cell at the top.
export const HOP = Array.from({ length: 29 }, (_, k) => Math.floor(4 * 162 * k * (28 - k) / 784));
// Floors of each place, as column ranges per row. hole: how long a hole stays open (0 = for good).
export const PLACES = {
  egypt: { floors: { 3: [[1, 25]], 6: [[3, 23]], 9: [[5, 21]], 12: [[7, 19]] }, hole: HOLE, guard: 'foreman' },
  babylon: { floors: { 3: [[1, 25]], 6: [[1, 21]], 9: [[1, 17]], 12: [[1, 13]] }, hole: HOLE, guard: 'gardener' },
  mohenjo: { floors: { 3: [[0, 26]], 6: [[1, 11], [14, 25]], 9: [[2, 11], [14, 24]], 12: [[4, 10], [15, 22]] }, hole: 0, guard: 'inspector' },
  rome: { floors: { 3: [[0, 26]], 6: [[0, 7], [19, 26]], 9: [[0, 6], [20, 26]], 12: [[0, 5], [21, 26]] }, hole: HOLE, guard: 'usher', marble: true },
  // stuck: how long guards stay in a hole. pad: steps until lily pads cover it. tide: [first, every, how long].
  crete: { floors: { 3: [[1, 25]], 6: [[2, 24]], 9: [[6, 20]], 12: [[9, 17]] }, hole: HOLE, guard: 'leaper' },
  olympia: { floors: { 3: [[0, 26]], 6: [[4, 22]], 9: [[4, 22]], 12: [[6, 20]] }, hole: 250, guard: 'judge' },
  petra: { floors: { 3: [[0, 26]], 6: [[0, 9], [17, 26]], 9: [[0, 26]], 12: [[0, 8], [18, 26]] }, hole: 0, guard: 'master' },
  maya: { floors: { 3: [[2, 24]], 6: [[4, 22]], 9: [[6, 20]], 12: [[8, 18]] }, hole: HOLE, guard: 'stargazer' },
  inca: { floors: { 3: [[0, 26]], 6: [[0, 26]], 9: [[1, 10], [16, 25]], 12: [[3, 9], [17, 23]] }, hole: HOLE, guard: 'runner' },
  china: { floors: { 3: [[0, 26]], 6: [[0, 26]], 9: [[0, 7], [19, 26]], 12: [[1, 6], [20, 25]] }, hole: HOLE, guard: 'keeper' },
  majapahit: { floors: { 3: [[0, 26]], 6: [[3, 23]], 9: [[3, 11], [15, 23]], 12: [[5, 10], [16, 21]] }, hole: 900, pad: 120, guard: 'captain' },
  mali: { floors: { 3: [[1, 25]], 6: [[1, 25]], 9: [[4, 22]], 12: [[4, 9], [17, 22]] }, hole: 230, guard: 'accountant' },
  norse: { floors: { 3: [[0, 26]], 6: [[0, 15], [19, 25]], 9: [[0, 11], [20, 24]], 12: [[0, 7]] }, hole: HOLE, stuck: 560, tide: [480, 780, 200], guard: 'skald' },
  japan: { floors: { 3: [[1, 25]], 6: [[3, 23]], 9: [[7, 19]], 12: [[9, 17]] }, hole: HOLE, guard: 'ninja' },
  everywhere: { floors: { 3: [[1, 25]], 6: [[2, 24]], 9: [[3, 23]], 12: [[4, 22]] }, hole: HOLE, guard: 'foreman' },
};
export const SPEED = { foreman: 11, usher: 11, gardener: 11, inspector: 11, lion: 15, bull: 15, leaper: 11, judge: 11, athlete: 17, master: 11, stargazer: 11, runner: 15, keeper: 11, captain: 11, accountant: 11, skald: 11, ninja: 12 }, FILLING = 100;
// How long each of them stops at the end of his route, and who never arrests a past you.
const REST = { judge: 80, runner: 130, skald: 110 }, LENIENT = new Set(['stargazer', 'captain', 'master']);
export const WARP = 24, PLANK = 34, PLANK_GONE = 240, ALARM = 360;
const id = (x, y) => y * W + x, cell = (v) => Math.round(v / U);

export class Sim {
  // tracks: what each earlier you did. With solo = false nobody new joins in (used for the replay).
  constructor(level, tracks = [], solo = true, easy = false) {
    this.easy = easy; // easy: you can walk through yourself
    this.L = level; this.place = PLACES[level.place || 'egypt']; this.floors = level.floors || this.place.floors; this.t = 0; this.jump = tracks.length; this.state = 'play'; this.why = null; this.events = []; this.holes = new Map(); this.gate = 0; this.dug = 0;
    this.ladders = new Set(level.ladders.flatMap(([x, y]) => [id(x, y + 1), id(x, y + 2), id(x, y + 3)])); this.granite = new Set((level.granite || []).map(([x, y]) => id(x, y))); this.soft = this.place.marble ? new Set((level.sand || []).map(([x, y]) => id(x, y))) : null;
    this.doors = new Map((level.doors || []).map((d) => [id(d[0], d[1]), d])); this.vines = new Set(); this.low = new Set((level.low || []).map(([x, y]) => id(x, y))); this.thin = new Set((level.thin || []).map(([x, y]) => id(x, y))); this.planks = new Map((level.planks || []).map(([x, y]) => [id(x, y), { x, y, crack: 0, gone: 0 }])); this.wells = new Map((level.wells || []).flatMap(([a, b]) => [[id(...a), b], [id(...b), a]])); this.alarm = 0;
    this.walls = new Set((level.rooms || []).flatMap(([a, b, y]) => [id(a - 1, y), id(a - 1, y + 1), id(b + 1, y), id(b + 1, y + 1)]).concat((level.thin || []).flatMap(([x, y]) => [id(x, y), id(x, y + 1)])));
    this.taken = level.loot.map((s) => s.map(() => false));
    const [sx, sy] = level.spawns[Math.min(this.jump, level.spawns.length - 1)];
    this.p = solo ? { x: sx * U, y: sy * U, dir: sx > 13 ? -1 : 1, mode: 0, dig: 0, digAt: null, air: 0, base: 0, warp: 0, toll: 0 } : null;
    this.track = { x: [], y: [], f: [], digs: [], loot: [] };
    this.ghosts = tracks.map((k, i) => ({ k, i, c: -1, stuck: 0, cage: 0, safe: -1, immune: 0, wait: false, done: false, x: k.x[0], y: k.y[0], dir: 1, mode: 0 }));
    this.guards = level.guards.map((g) => ({ kind: g.kind || this.place.guard, busy: 0, fix: null, rest: 0, seen: [], path: g.path, loop: g.loop, x: g.path[0][0] * U, y: g.path[0][1] * U, to: 1, step: 1, stuck: 0, safe: -1, dir: 1, mode: 1 }));
  }
  ladder(x, y) { return this.ladders.has(id(x, y)); }
  brick(x, y) { if (y === 0) return true; const s = this.floors[y]; return !!s && s.some(([a, b]) => x >= a && x <= b) && !this.ladder(x, y); }
  // Trapdoors: [column, row, steps open, steps shut, head start].
  doorOpen(x, y, t = this.t) { const d = this.doors.get(id(x, y)); return !!d && (t + d[4]) % (d[2] + d[3]) < d[2]; }
  hole(x, y) { const h = this.holes.get(id(x, y)); return h && h.open ? h : null; }
  solid(x, y) { if (this.walls.has(id(x, y))) return true; if (!this.brick(x, y) || this.doorOpen(x, y) || this.planks.get(id(x, y))?.gone) return false; const h = this.hole(x, y); return !h || !!h.pad; }
  // High tide: the ground floor is under water.
  wet(t = this.t) { const d = this.place.tide; return !!d && t >= d[0] && (t - d[0]) % d[1] < d[2]; }
  gateShut(x, y) { const g = this.L.gate; return !!g && this.gate === 0 && x === g[0] && (y === g[1] || y === g[1] + 1); }
  blocked(x, y) { return x < 0 || x >= W || this.solid(x, y) || this.gateShut(x, y); }
  support(x, y) { const h = this.hole(x, y - 1); return this.solid(x, y - 1) || this.ladder(x, y) || this.ladder(x, y - 1) || !!(h && h.who); }
  canDig(x, y) { return y > 1 && x >= 0 && x < W && this.brick(x, y - 1) && !this.granite.has(id(x, y - 1)) && !this.doors.has(id(x, y - 1)) && (!this.soft || this.soft.has(id(x, y - 1))) && !this.holes.has(id(x, y - 1)) && !this.ladder(x, y) && !this.blocked(x, y) && !this.walls.has(id(x, y - 2)) && !this.low.has(id(x, y)) && !this.planks.has(id(x, y - 1)) && !this.wells.has(id(x, y)); }
  smash(x, y) { if (!this.thin.has(id(x, y)) || !this.walls.has(id(x, y))) return; this.walls.delete(id(x, y)); this.walls.delete(id(x, y + 1)); this.events.push(['smash', x, y]); }
  // A hole right above a planter lets the water in, and a vine grows up through it.
  open(x, y) { const k = id(x, y), h = this.holes.get(k), life = this.place.hole || 1e9; if (this.ladder(x, y)) return; if (h) { h.life = life; return; }
    if ((this.L.planters || []).some(([a, b]) => a === x && b === y - 2)) { for (const v of [y - 2, y - 1, y]) this.ladders.add(id(x, v)); this.vines.add(id(x, y - 2)); this.events.push(['dig', x, y], ['vine', x, y - 2]); return; }
    this.holes.set(k, { x, y, life, age: 0, pad: false, open: true, who: null }); this.events.push(['dig', x, y]); }
  fail(why) { if (this.state === 'play') { this.state = 'fail'; this.why = why; this.events.push([why]); } }

  step(input = 0) {
    if (this.state !== 'play') return; this.t++; if (this.alarm) this.alarm--;
    for (const q of this.planks.values()) { if (q.gone) { if (--q.gone === 0 && this.someoneIn(q)) q.gone = 1; } else if (q.crack) { if (--q.crack === 0) { q.gone = PLANK_GONE; this.events.push(['crack', q.x, q.y]); } } else if ([this.p, ...this.ghosts].some((e) => e && !e.done && e.y === (q.y + 1) * U && cell(e.x) === q.x)) q.crack = PLANK; }
    for (const [x, y, at] of this.L.blocks || []) if (this.t === at) { this.walls.add(id(x, y)); this.walls.add(id(x, y + 1)); this.events.push(['slam', x, y]); if (this.p && Math.abs(this.p.x - x * U) < 100 && this.p.y > (y - 1) * U && this.p.y < (y + 2) * U) this.fail('squashed'); }
    for (const [k, h] of this.holes) { if (h.life > 0) h.life--; if (this.place.pad && ++h.age >= this.place.pad) h.pad = true; const p = this.p; if (h.life <= 0 && p && cell(p.x) === h.x && p.y === h.y * U && this.solid(h.x, h.y - 1)) p.y += U; /* sand lifts you out */ if (h.life <= 0 && !h.who && !this.someoneIn(h)) { this.holes.delete(k); this.events.push(['fill', h.x, h.y]); } }
    this.later = []; for (const g of this.ghosts) this.stepGhost(g);
    for (const g of this.guards) this.stepGuard(g);
    for (const d of this.later) d[3] ? this.smash(d[1], d[2]) : this.open(d[1], d[2]); // same moment as when he first dug it
    if (this.p) this.stepPlayer(input);
    this.stepGate(); this.touch();
  }
  someoneIn(h) { return !!this.p && Math.abs(this.p.x - h.x * U) < U * 0.9 && this.p.y > (h.y - 1) * U && this.p.y < (h.y + 1) * U; }
  // Can somebody walk along this floor from a to b? Holes don't count, walls and gaps do.
  clear(a, b, y) { const s = Math.sign(b - a); for (let x = a; x !== b; x += s) if (this.blocked(x + s, y) || (x + s !== b && !this.brick(x + s, y - 1) && !this.ladder(x + s, y - 1) && !this.ladder(x + s, y))) return false; return true; }
  stepGate() {
    const { plate, gate } = this.L; if (!plate) return; const on = (e) => e && cell(e.x) === plate[0] && e.y === plate[1] * U, was = this.gate;
    if (on(this.p) || this.ghosts.some((g) => !g.done && !g.stuck && g.c >= 0 && on(g))) this.gate = GATE_HOLD;
    else if (this.gate > 0) { const inside = (e) => e && Math.abs(e.x - gate[0] * U) < U * 0.8 && e.y >= gate[1] * U && e.y < (gate[1] + 2) * U; if (this.gate > 1 || !(inside(this.p) || this.ghosts.some((g) => !g.done && inside(g)))) this.gate--; }
    if (!was && this.gate) this.events.push(['gate', 1]); if (was && !this.gate) this.events.push(['gate', 0]);
  }
  trap(e, x, y, time, kind) { const h = this.hole(x, y - 1); if (h && !h.who && !(h.pad && kind === 'you') && e.safe !== id(x, y - 1)) { h.who = e; e.stuck = time; e.at = h; e.x = x * U; this.events.push(['trap', kind, x, y]); return true; } return false; }
  free(e) { e.at.who = null; e.at.life = Math.max(e.at.life, 45); e.safe = id(e.at.x, e.at.y); e.at = null; this.events.push(['out']); }
  stepGhost(g) {
    if (g.done) return; if (g.immune) g.immune--;
    if (g.cage) { g.mode = 0; if (--g.cage === 0) this.fail('arrested'); return; }
    if (g.stuck) { g.mode = 5; if (--g.stuck === 0) this.free(g); return; }
    const k = g.k, n = g.c + 1; { const q = n < k.x.length && k.f[n] & 8 && this.planks.get(id(cell(k.x[n]), cell(k.y[n]) - 1)); if (q && q.gone && cell(g.x) !== q.x) { g.wait = true; g.mode = 0; return; } } if (n >= k.x.length) { g.done = true; this.events.push(['poof', g.x, g.y, g.i]); return; }
    const x = k.x[n], y = k.y[n], cx = cell(x), cy = cell(y);
    g.wait = this.gateShut(cx, cy) || this.gateShut(cell(x + Math.sign(x - g.x) * U * 0.45), cy); if (g.wait) { g.mode = 0; return; }
    // Shut out by a block he wasn't expecting: he fumes for two seconds, then squeezes past.
    if (this.walls.has(id(cx, cy)) || this.walls.has(id(cell(x + Math.sign(x - g.x) * U * 0.45), cy))) { g.push = (g.push || 0) + 1; if (g.push < 120) { g.wait = true; g.mode = 0; return; } } else g.push = 0;
    if (g.safe >= 0 && g.safe !== id(cx, cy - 1)) g.safe = -1;
    if (k.f[n] & 8 && this.trap(g, cx, cy, YOU_STUCK, 'you')) return;
    g.c = n; g.x = x; g.y = y; g.mode = k.f[n] & 7; g.dir = k.f[n] & 16 ? 1 : -1;
    for (const d of k.digs) if (d[0] === n) this.later.push(d);
    for (const l of k.loot) if (l[0] === n) { this.taken[g.i][l[1]] = !l[2]; if (!l[2]) this.events.push(['gold', g.i, l[1]]); }
  }
  stepGuard(g) {
    // The Gardener stops to fill any hole she reaches. The Inspector walks over to any missing brick on his floor.
    if (g.busy) { g.mode = 0; if (--g.busy === 0) { const h = this.holes.get(g.fix); g.fix = null; if (h && !h.who && !this.someoneIn(h)) { this.holes.delete(id(h.x, h.y)); this.events.push(['fill', h.x, h.y]); } } return; }
    if (g.kind === 'inspector' && g.y % U === 0) { const row = g.y / U - 1; let best = null; for (const h of this.holes.values()) if (h.y === row && !h.who && this.clear(cell(g.x), h.x, row + 1) && (!best || Math.abs(h.x * U - g.x) < Math.abs(best.x * U - g.x) || (Math.abs(h.x * U - g.x) === Math.abs(best.x * U - g.x) && h.x < best.x))) best = h;
      if (best) { const d = best.x * U - g.x; if (Math.abs(d) <= U) { g.busy = FILLING; g.fix = id(best.x, best.y); g.dir = Math.sign(d) || 1; this.events.push(['notice']); return; } g.x += Math.sign(d) * Math.min(PATROL, Math.abs(d) - U); g.dir = Math.sign(d); g.mode = 1; return; } }
    if (g.stuck) { g.mode = 5; if (--g.stuck === 0) this.free(g); return; }
    if (g.rest) { g.rest--; g.mode = 0; return; } const quick = this.alarm ? Math.floor(SPEED[g.kind] * 1.45) : SPEED[g.kind];
    // The Stargazer paces under wherever your last self is. The Accountant checks any spot where gold went missing on his floor.
    if (g.kind === 'stargazer') { const q = this.ghosts.at(-1); if (q && !q.done) { const a = Math.min(g.path[0][0], g.path[1][0]) * U, b = Math.max(g.path[0][0], g.path[1][0]) * U, d = Math.max(a, Math.min(b, q.x)) - g.x; g.mode = d ? 1 : 0; if (d) { g.x += Math.sign(d) * Math.min(quick, Math.abs(d)); g.dir = Math.sign(d); } const cx = cell(g.x), cy = cell(g.y); if (g.safe >= 0 && g.safe !== id(cx, cy - 1)) g.safe = -1; if (Math.abs(g.x - cx * U) < 30) this.trap(g, cx, cy, this.place.stuck || GUARD_STUCK, 'guard'); return; } }
    if (g.kind === 'accountant' && g.y % U === 0) { const row = g.y / U; let hit = null; this.L.loot.forEach((l, j) => l.forEach(([x, y], i) => { if (!hit && y === row && this.taken[j]?.[i] && !g.seen.includes(j * 3 + i) && this.clear(cell(g.x), x, row)) hit = [x, j * 3 + i]; })); if (hit) { const d = hit[0] * U - g.x; if (!d) { g.seen.push(hit[1]); g.busy = 150; this.events.push(['notice']); return; } g.x += Math.sign(d) * Math.min(quick, Math.abs(d)); g.dir = Math.sign(d); g.mode = 1; const cx = cell(g.x); if (g.safe >= 0 && g.safe !== id(cx, row - 1)) g.safe = -1; if (Math.abs(g.x - cx * U) < 30) this.trap(g, cx, row, GUARD_STUCK, 'guard'); return; } }
    const [tx, ty] = g.path[g.to], dx = tx * U - g.x, dy = ty * U - g.y; g.mode = dy ? 2 : 1;
    if (dx) { g.x += Math.sign(dx) * Math.min(quick, Math.abs(dx)); g.dir = Math.sign(dx); } else if (dy) g.y += Math.sign(dy) * Math.min(quick, Math.abs(dy));
    if (g.x === tx * U && g.y === ty * U) { if (REST[g.kind]) g.rest = REST[g.kind]; if (g.loop) g.to = (g.to + 1) % g.path.length; else { if (g.to + g.step < 0 || g.to + g.step >= g.path.length) g.step = -g.step; g.to += g.step; } }
    const cx = cell(g.x), cy = cell(g.y); if (g.safe >= 0 && g.safe !== id(cx, cy - 1)) g.safe = -1;
    if (g.kind === 'gardener') { const h = g.y === cy * U && this.hole(cx + (Math.abs(g.x - cx * U) < 30 ? g.dir : 0), cy - 1); if (h && !h.who && Math.abs(h.x * U - g.x) <= U + 30) { g.busy = FILLING; g.fix = id(h.x, h.y); this.events.push(['notice']); } return; }
    if (g.kind === 'keeper' && !this.alarm) for (const e of [this.p, ...this.ghosts]) if (e && !e.done && !e.stuck && e.mode !== 7 && Math.abs(e.y - g.y) < 40 && (e.x - g.x) * g.dir > 0 && Math.abs(e.x - g.x) < 4.5 * U && this.clear(cell(g.x), cell(e.x), cy)) { this.alarm = ALARM; this.events.push(['alarm']); break; }
    // The Leaper sails over one hole. It takes two in a row to catch her. Athletes hurdle everything.
    if (g.kind === 'leaper' && this.hole(cx, cy - 1) && !this.hole(cx + g.dir, cy - 1)) { g.mode = 6; return; } if (g.kind === 'athlete') return;
    if (g.kind !== 'inspector' && g.y === cy * U && Math.abs(g.x - cx * U) < 30) this.trap(g, cx, cy, this.place.stuck || GUARD_STUCK, 'guard');
  }
  stepPlayer(input) {
    const p = this.p, cx = cell(p.x), row = Math.floor(p.y / U), frac = p.y - row * U, mid = cx * U, centre = () => { p.x += Math.sign(mid - p.x) * Math.min(RUN, Math.abs(mid - p.x)); };
    if (p.dig) { p.mode = 4; if (--p.dig === DIG - 7) { if (p.digAt[2]) this.smash(p.digAt[0], p.digAt[1]); else { this.open(...p.digAt); this.dug++; } this.track.digs.push([this.t - 1, ...p.digAt]); } return this.record(); }
    if (p.toll) p.toll--;
    if (p.warp) { p.mode = 7; if (--p.warp === WARP / 2) { const [a, b] = this.wells.get(id(cx, row)); p.x = a * U; p.y = b * U; } if (!p.warp) p.mode = 0; return this.record(); }
    if (p.air) return this.stepHop(input);
    const held = frac ? this.ladder(cx, row) : this.support(cx, row);
    if (!held) { p.mode = 3; centre(); p.y -= FALL; const land = row * U; if (frac && p.y <= land && this.support(cx, row)) { p.y = land; this.events.push(['land']); } return this.record(); }
    if (input & KEY.J && !frac && !(input & (KEY.U | KEY.D) && this.ladder(cx, row))) { p.air = 1; p.base = row; this.events.push(['hop']); return this.stepHop(input); }
    p.mode = 0; const up = input & KEY.U && this.ladder(cx, row) && !this.solid(cx, row + 1), down = input & KEY.D && (frac > 0 || ((this.ladder(cx, row - 1) || this.ladder(cx, row)) && !this.solid(cx, row - 1)));
    const near = Math.abs(p.x - mid) <= 62, side = input & KEY.L ? -1 : input & KEY.R ? 1 : 0, dig = input & KEY.DL ? -1 : input & KEY.DR ? 1 : 0;
    if (down && 0) return; if (input & KEY.D && !frac && this.wells.has(id(cx, row)) && !this.ladder(cx, row - 1) && near) { p.x = mid; p.warp = WARP; p.mode = 7; this.events.push(['splash', cx, row]); return this.record(); }
    if (dig && !frac && this.thin.has(id(cx + dig, row)) && this.walls.has(id(cx + dig, row))) { p.x = mid; p.dir = dig; p.dig = DIG; p.digAt = [cx + dig, row, 1]; p.mode = 4; }
    else if (dig && !frac && this.canDig(cx + dig, row)) { p.x = mid; p.dir = dig; p.dig = DIG; p.digAt = [cx + dig, row - 1]; p.mode = 4; } 
    else if (up && !down && near) { p.mode = 2; centre(); p.y = Math.min((row + 1) * U, p.y + CLIMB); }
    else if (down && !up && near) { p.mode = 2; centre(); p.y = Math.max(frac ? row * U : (row - 1) * U, p.y - CLIMB); }
    else if (side) {
      p.dir = side;
      if (frac) { p.mode = 2; if (frac < U * 0.45) p.y = Math.max(row * U, p.y - CLIMB); else if (frac > U * 0.55) p.y = Math.min((row + 1) * U, p.y + CLIMB); }
      else { const nx = p.x + side * RUN; if ((nx - mid) * side > 0 && (this.blocked(cx + side, row) || this.low.has(id(cx + side, row)))) p.x = (p.x - mid) * side < 0 ? mid : p.x; else { p.x = nx; p.mode = 1; } }
    }
    this.record();
  }
  // In the air you keep steering. Pressing up at a ladder grabs it.
  stepHop(input) {
    const p = this.p, cx = cell(p.x), mid = cx * U, side = input & KEY.L ? -1 : input & KEY.R ? 1 : 0; p.mode = 6; p.y = p.base * U + HOP[p.air];
    if (side) { p.dir = side; const nx = p.x + side * RUN; if ((nx - mid) * side > 0 && this.blocked(cx + side, p.base)) p.x = (p.x - mid) * side < 0 ? mid : p.x; else p.x = nx; }
    if (input & KEY.U && this.ladder(cx, p.base) && Math.abs(p.x - mid) <= 62 && HOP[p.air] < U) { p.air = 0; p.mode = 2; return this.record(); }
    if (++p.air >= HOP.length) { p.air = 0; p.y = (p.base + (this.solid(cell(p.x), p.base) ? 1 : 0)) * U; }
    this.record();
  }
  record() { const p = this.p, k = this.track, cx = cell(p.x), cy = cell(p.y); k.x.push(p.x); k.y.push(p.y); k.f.push(p.mode | (p.y === cy * U && !this.ladder(cx, cy) && (this.solid(cx, cy - 1) || !!this.hole(cx, cy - 1)?.who) && p.mode !== 3 ? 8 : 0) | (p.dir > 0 ? 16 : 0)); }
  touch() {
    const p = this.p, near = (a, b, x, y) => Math.abs(a.x - b.x) < x && Math.abs(a.y - b.y) < y;
    if (p && this.wet() && p.y < 2.5 * U && p.mode !== 7) return this.fail('washed');
    for (const g of this.guards) { if (g.stuck) continue; const kind = g.kind, high = kind === 'athlete' ? 110 : 240;
      if (p && p.mode !== 7 && this.t > 60 && near(g, p, 95, p.mode === 6 ? high : 110)) {
        if (kind === 'captain') { let n = 0; for (const q of [p, ...this.ghosts]) if (!q.done && !q.stuck && q.mode !== 7 && Math.abs(q.y - g.y) < U * 1.2) n++; if (n < 2) continue; }
        if (kind === 'master') { const i = this.taken[this.jump].lastIndexOf(true); if (!p.toll && i >= 0) { this.taken[this.jump][i] = false; this.track.loot.push([this.track.x.length - 1, i, 1]); p.toll = 90; this.events.push(['toll', i]); } continue; }
        this.by = kind; return this.fail('caught');
      }
      if (p && !LENIENT.has(kind)) for (const q of this.ghosts) if (!q.done && !q.stuck && !q.cage && !q.immune && q.c > 60 && q.mode !== 7 && near(g, q, 78, q.mode === 6 ? (kind === 'athlete' ? 90 : 220) : 90)) { q.cage = CAGE; this.events.push(['cage', q.i]); } }
    if (!p) { if (this.ghosts.every((g) => g.done) || this.t > 600 + 2 * Math.max(...this.ghosts.map((g) => g.k.x.length))) this.state = 'win'; return; }
    for (const g of this.ghosts) { if (g.done || g.stuck || g.immune || g.mode === 7 || p.mode === 7) continue; if (g.cage) { if (near(g, p, 110, 90) || this.ghosts.some((q) => q !== g && !q.done && !q.stuck && !q.cage && near(g, q, 130, 100))) { g.cage = 0; g.immune = 90; this.events.push(['freed', g.i]); } } else if (!this.easy && this.t > 90 && near(g, p, 70, 90)) return this.fail('paradox'); }
    const mine = this.taken[this.jump]; this.L.loot[this.jump].forEach(([x, y], i) => { if (!mine[i] && near(p, { x: x * U, y: y * U }, 70, 70)) { mine[i] = true; this.track.loot.push([this.track.x.length - 1, i]); this.events.push(['gold', this.jump, i]); } });
    const [ex, ey] = this.L.exit; if (mine.every(Boolean) && near(p, { x: ex * U, y: ey * U }, 70, 70)) { this.state = 'win'; this.events.push(['win']); }
  }
}
// Plays saved button presses from scratch. This is also how a server would check a score.
export function rebuild(level, runs, easy = false) { const tracks = []; for (const r of runs) { const s = new Sim(level, tracks, true, easy); for (const b of r) { s.step(b); if (s.state !== 'play') break; } if (s.state !== 'win') return null; tracks.push(s.track); } return tracks; }
export const pack = (a) => { const o = []; for (const v of a) { const l = o.length; if (l && o[l - 2] === v) o[l - 1]++; else o.push(v, 1); } return o; };
export function unpack(o) { if (!Array.isArray(o) || o.length % 2 || o.length > 8000) return null; const a = []; for (let i = 0; i < o.length; i += 2) { const v = o[i], n = o[i + 1]; if (!Number.isInteger(v) || v < 0 || v > 127 || !Number.isInteger(n) || n < 1 || a.length + n > 18000) return null; for (let k = 0; k < n; k++) a.push(v); } return a; }
