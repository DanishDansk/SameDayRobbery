// Every character. Feet at y = 0, facing +Z, about 1.4 units tall.
import * as THREE from 'three';
import { Batch, matte } from './build.js';

const NAVY = '#2b2a5e', BOOT = '#17162e', SKIN = '#c4804f';
export const PINK = '#ff2f7d', BRASS = '#e8ac2e', CREAM = '#fff4d8', INK = '#17162e';
export const TAU = Math.PI * 2;

export const torus = (r, t, arc = TAU) => new THREE.TorusGeometry(r, t, 8, 22, arc);
export const lathe = (pts, seg = 22) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

export function eyes(b, y, z, gap = 0.13, r = 0.1) {
  for (const s of [-1, 1]) { b.ball(s * gap, y, z, r, '#ffffff', { shade: 0 }); b.ball(s * gap * 0.86, y - 0.01, z + r * 0.72, r * 0.5, INK, { shade: 0 }); }
}
// The alarm clock is on every version of the thief, so you can always tell it is you.
let noClock = false;
function clock(b, y, z, rx = 0) {
  if (noClock) { b.add(torus(0.3, 0.06), '#e63b32', 0, y + 0.42, 0.02, { rx: Math.PI / 2 }); b.box(0.12, y + 0.18, z * 0.8, 0.1, 0.34, 0.06, '#e63b32', { rz: 0.3, ch: 0.02 }); return; }
  const o = { rx: Math.PI / 2 + rx, shade: 0 };
  b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 24), BRASS, 0, y, z, o);
  const back = (d) => [Math.sin(rx) * d, -Math.cos(rx) * d];
  const at = (d, geo, col, x, q, e = {}) => { const [a, c] = back(d); b.add(geo, col, x, y + a + q, z + c, { rx: Math.PI / 2 + rx, shade: 0, ...e }); };
  at(0.075, new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24), CREAM, 0, 0);
  const [a, c] = back(0.1);
  b.add(new THREE.BoxGeometry(0.045, 0.2, 0.02), INK, 0, y + a + 0.08, z + c, { rx, shade: 0 });
  b.add(new THREE.BoxGeometry(0.15, 0.045, 0.02), PINK, -0.06, y + a, z + c, { rx, shade: 0 });
  const ty = Math.cos(rx) * 0.36, tz = z + Math.sin(rx) * 0.36;
  for (const s of [-1, 1]) b.ball(s * 0.19, y + ty, tz, 0.12, BRASS, { sy: 0.8 });
  b.box(0, y + ty, tz, 0.06, 0.16, 0.06, INK, { ch: 0.01 });
}
function limb(color, end, len, r, foot) {
  const b = new Batch();
  b.add(new THREE.CapsuleGeometry(r, len, 4, 10), color, 0, -len / 2, 0, { shade: 0 });
  if (foot) b.box(0, -len - 0.13, 0.05, 0.2, 0.14, 0.32, end, { ch: 0.05 }); else b.ball(0, -len, 0, r * 1.35, end);
  return b;
}

export const SPEC = {
  thief(b) {
    b.ball(0, 0.64, 0, 0.36, NAVY, { sy: 1.12, sz: 0.88 });
    b.ball(0, 1.14, 0, 0.35, SKIN, { sx: 1.04, sy: 0.96 });
    b.add(new THREE.SphereGeometry(0.365, 24, 5, 0, TAU, 1.2, 0.5), INK, 0, 1.14, 0, { sx: 1.04, sy: 0.96, shade: 0 });
    b.add(new THREE.SphereGeometry(0.385, 24, 8, 0, TAU, 0, 1.25), PINK, 0, 1.17, 0, { rx: -0.12, shade: 0.2 });
    b.add(torus(0.36, 0.055), '#d91f66', 0, 1.29, -0.02, { rx: Math.PI / 2 - 0.12 });
    b.ball(0, 1.6, -0.04, 0.1, CREAM);
    eyes(b, 1.15, 0.29); b.ball(0, 1.03, 0.39, 0.1, '#b06c3e', { sy: 0.9 });
    b.add(torus(0.27, 0.085), PINK, 0, 0.9, 0, { rx: Math.PI / 2 });
    b.box(0.22, 0.62, -0.42, 0.16, 0.09, 0.5, PINK, { rx: -0.35, ry: -0.25 }); b.box(0.32, 0.56, -0.6, 0.15, 0.08, 0.42, '#e0246b', { rx: -0.1, ry: -0.4 });
    clock(b, 0.66, -0.4);
    return { arms: [NAVY, CREAM] };
  },
  jar(b) {
    b.add(lathe([[0, 0.24], [0.26, 0.26], [0.44, 0.55], [0.48, 0.8], [0.4, 1.06], [0.22, 1.22], [0.2, 1.36], [0.31, 1.45], [0.27, 1.48], [0.16, 1.4], [0, 1.4]]), '#d2683a', 0, 0, 0);
    for (const [y, r] of [[0.5, 0.42], [1.09, 0.37]]) b.add(torus(r, 0.035), INK, 0, y, 0, { rx: Math.PI / 2 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (Math.cos(a) < 0.55) b.box(Math.sin(a) * 0.465, 0.62, Math.cos(a) * 0.465, 0.13, 0.13, 0.05, CREAM, { ry: a, ch: 0.01 }); }
    for (const s of [-1, 1]) b.add(torus(0.16, 0.045), '#b9562c', s * 0.38, 1.18, 0);
    b.box(0, 0.76, 0.42, 0.56, 0.23, 0.12, INK, { ch: 0.05 }); eyes(b, 0.88, 0.45);
    clock(b, 0.8, -0.54);
    return { arms: null };
  },
  shrub(b) {
    const g = ['#3d9a45', '#57b04a', '#2e8540'];
    [[0, 0.55, 0, 0.42], [0.28, 0.62, 0.1, 0.3], [-0.28, 0.6, 0.08, 0.31], [0, 0.95, 0, 0.42], [0.25, 1.05, -0.05, 0.27], [-0.24, 1.08, 0, 0.26], [0.04, 1.34, 0, 0.27], [0, 0.6, -0.2, 0.32]].forEach(([x, y, z, r], i) => b.leaf(x, y, z, r, g[i % 3]));
    b.box(0, 0.84, 0.36, 0.5, 0.22, 0.12, INK, { ch: 0.05 }); eyes(b, 0.96, 0.41);
    for (const [x, y, z] of [[0.36, 1.18, 0.16], [-0.32, 0.72, 0.32], [-0.1, 1.5, 0.18]]) { b.ball(x, y, z, 0.08, '#ffffff'); b.ball(x, y, z + 0.06, 0.04, BRASS); }
    clock(b, 0.76, -0.5);
    return { arms: null };
  },
  goat(b) {
    const W = '#f6f1e6';
    [[0, 0.62, 0, 0.34], [0, 0.66, -0.32, 0.33], [0.16, 0.7, -0.16, 0.26], [-0.16, 0.7, -0.16, 0.26], [0, 0.74, 0.18, 0.28]].forEach(([x, y, z, r]) => b.leaf(x, y, z, r, W, { j: 0.03, shade: 0.15 }));
    b.box(0, 0.86, 0.4, 0.36, 0.42, 0.42, W, { ch: 0.1 }); b.box(0, 0.84, 0.64, 0.25, 0.22, 0.24, '#e8c9ae', { ch: 0.07 });
    for (const s of [-1, 1]) {
      b.add(new THREE.CylinderGeometry(0.055, 0.08, 0.2, 9), '#8b6a48', s * 0.14, 1.34, 0.34, { rx: -0.35 }); b.add(new THREE.ConeGeometry(0.056, 0.3, 9), '#a98459', s * 0.15, 1.5, 0.2, { rx: -1.05 });
      b.box(s * 0.27, 1.08, 0.38, 0.22, 0.09, 0.14, '#e9ddc8', { rz: s * -0.4, ch: 0.03 });
      b.ball(s * 0.05, 0.98, 0.76, 0.025, INK);
    }
    b.box(0, 0.62, 0.6, 0.12, 0.24, 0.1, '#ffffff', { ch: 0.04 });
    b.box(0, 1.0, 0.585, 0.4, 0.15, 0.1, INK, { ch: 0.04 }); eyes(b, 1.09, 0.6, 0.1, 0.085);
    clock(b, 0.98, -0.42, -0.5);
    return { arms: null, four: true };
  },
  statue(b) {
    const W = '#e9e7e2', D = '#cfccc6';
    b.box(0, 0.2, 0, 0.82, 0.12, 0.72, D); b.box(0, 0.32, 0, 0.68, 0.1, 0.58, W);
    b.add(lathe([[0, 0.4], [0.36, 0.4], [0.31, 0.7], [0.29, 0.92], [0.16, 1.02], [0, 1.02]]), W, 0, 0, 0);
    for (let i = 0; i < 4; i++) b.box(-0.02 + i * 0.02, 0.5 + i * 0.12, 0.27, 0.5, 0.05, 0.1, D, { rz: 0.55, ch: 0.02 });
    b.ball(0, 1.24, 0, 0.28, W);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; b.ball(Math.sin(a) * 0.23, 1.42, Math.cos(a) * 0.23, 0.09, D); }
    b.ball(0, 1.18, 0.29, 0.07, D);
    b.box(0, 1.17, 0.21, 0.46, 0.16, 0.1, INK, { ch: 0.04 }); eyes(b, 1.26, 0.26, 0.11, 0.085);
    b.add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), W, 0.36, 1.12, 0, { rz: -0.5 }); b.ball(0.47, 1.36, 0, 0.09, W);
    b.add(new THREE.CapsuleGeometry(0.075, 0.3, 4, 10), W, -0.33, 0.8, 0.06, { rz: -0.35 });
    clock(b, 0.82, -0.44);
    return { arms: null };
  },
  chicken(b) {
    const Y = '#ffcb2e';
    b.ball(0, 0.68, 0, 0.44, Y, { sy: 1.05 }); b.ball(0, 1.16, 0.06, 0.29, Y);
    for (const [y, z, r] of [[1.46, 0.16, 0.09], [1.5, 0.03, 0.11], [1.43, -0.1, 0.09]]) b.ball(0, y, z, r, '#e63b32');
    b.add(new THREE.ConeGeometry(0.12, 0.26, 4), '#f5792a', 0, 1.1, 0.44, { rx: Math.PI / 2 });
    b.ball(0, 0.95, 0.36, 0.075, '#e63b32', { sy: 1.4 });
    b.box(0, 1.15, 0.28, 0.48, 0.17, 0.08, INK, { ch: 0.04 }); eyes(b, 1.24, 0.31, 0.12, 0.09);
    for (const s of [-1, 0, 1]) b.box(s * 0.16, 0.42, -0.5, 0.16, 0.42, 0.1, s ? '#f0a91e' : '#fff1bd', { rx: -0.6, rz: -s * 0.35, ch: 0.04 });
    clock(b, 0.98, -0.42, -0.2);
    return { arms: ['#f5b21f', '#f5b21f'], wing: true };
  },
  foreman(b) {
    const K = '#f7f1e3', S = '#9c5f38';
    b.ball(0, 0.9, 0, 0.34, S, { sy: 1.1, sz: 0.82 });
    b.add(lathe([[0, 0.3], [0.42, 0.3], [0.36, 0.72], [0.3, 0.76], [0, 0.76]]), K, 0, 0, 0); b.box(0, 0.36, 0.34, 0.2, 0.38, 0.08, '#e3d6b8', { ch: 0.02 });
    b.add(torus(0.33, 0.045), '#1f8f8a', 0, 0.75, 0, { rx: Math.PI / 2 });
    b.add(lathe([[0.16, 1.24], [0.3, 1.14], [0.37, 1.04], [0.34, 1.02], [0.14, 1.2]]), BRASS, 0, 0, 0);
    b.ball(0, 1.42, 0, 0.29, S); b.add(new THREE.SphereGeometry(0.31, 20, 8, 0, TAU, 0, 1.4), K, 0, 1.44, -0.02, { rx: -0.2 });
    b.ball(0, 1.37, 0.31, 0.08, '#85492a'); eyes(b, 1.45, 0.25, 0.11, 0.07);
    for (const s of [-1, 1]) b.box(s * 0.11, 1.52, 0.29, 0.16, 0.05, 0.06, INK, { rz: s * 0.35, ch: 0.01 });
    b.box(0, 1.2, 0.26, 0.09, 0.17, 0.08, INK, { ch: 0.02 });
    return { arms: [S, S], tool: (t) => { for (let i = 0; i < 6; i++) t.box(0, -0.75 + i * 0.26, 0.08, 0.08, 0.25, 0.08, i % 2 ? '#8a5a2b' : BRASS, { ch: 0.01 }); }, tall: 0.18 };
  },
  gardener(b) {
    const R = '#7b3fa0', S = '#a96b43';
    b.add(lathe([[0, 0.16], [0.44, 0.16], [0.36, 0.7], [0.32, 1.08], [0.14, 1.2], [0, 1.2]]), R, 0, 0, 0);
    for (let i = 0; i < 3; i++) { const y = 0.2 + i * 0.3; b.add(torus(0.445 - i * 0.045, 0.045), BRASS, 0, y, 0, { rx: Math.PI / 2 }); }
    b.ball(0, 1.42, 0, 0.29, S); eyes(b, 1.47, 0.25, 0.11, 0.07); b.ball(0, 1.39, 0.31, 0.08, '#8f5532');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.ball(s * 0.26, 1.42 - i * 0.12, -0.08 + i * 0.02, 0.12, '#2a1c1a');
    b.cyl(0, 1.58, -0.02, 0.27, 0.24, 0.28, '#2f8f4c'); b.add(torus(0.27, 0.05), BRASS, 0, 1.6, -0.02, { rx: Math.PI / 2 });
    b.leaf(0.08, 1.98, 0, 0.13, '#57b04a'); b.leaf(-0.08, 1.95, 0, 0.12, '#3d9a45'); b.ball(0.02, 2.06, 0.06, 0.07, PINK);
    return { arms: [R, S], tool: (t) => { t.add(lathe([[0, 0], [0.16, 0.02], [0.2, 0.18], [0.1, 0.3], [0.13, 0.36]]), '#2456c4', 0, -0.42, 0.14); t.cyl(0, -0.24, 0.36, 0.04, 0.07, 0.24, '#2456c4', { rx: 1 }); }, tall: 0.1, robe: true };
  },
  inspector(b) {
    const S = '#8d5a38', W = '#f3e6cf';
    b.add(lathe([[0, 0.22], [0.42, 0.22], [0.36, 0.7], [0.34, 1.06], [0.15, 1.2], [0, 1.2]]), W, 0, 0, 0);
    b.add(new THREE.SphereGeometry(0.39, 20, 10, 0, TAU, 0, 1.6), '#b3382c', 0.05, 0.86, 0, { sy: 0.92, rz: 0.4 });
    for (const [x, y, z] of [[0.2, 1.08, 0.25], [0.36, 0.92, 0.12], [0.05, 0.98, 0.35], [0.26, 0.82, 0.3], [0.3, 1.1, -0.1]]) for (let k = 0; k < 3; k++) b.ball(x + Math.sin(k * 2.1) * 0.045, y + Math.cos(k * 2.1) * 0.045, z + 0.02, 0.035, W);
    b.ball(0, 1.42, 0, 0.29, S); b.add(new THREE.SphereGeometry(0.305, 20, 8, 0, TAU, 0, 1.2), '#2a1c1a', 0, 1.43, -0.03, { rx: -0.25 });
    b.add(torus(0.285, 0.035), W, 0, 1.54, 0, { rx: Math.PI / 2 - 0.12 }); b.ball(0, 1.57, 0.29, 0.055, BRASS);
    b.add(new THREE.SphereGeometry(0.3, 20, 8, 0, TAU, 1.95, 0.8), '#2a1c1a', 0, 1.42, 0.02); b.ball(0, 1.39, 0.31, 0.08, '#754626'); eyes(b, 1.46, 0.25, 0.11, 0.07);
    return { arms: [S, S], tool: (t) => { t.box(0, -0.52, 0.12, 0.26, 0.14, 0.5, '#c1552f', { ch: 0.02 }); }, tall: 0.1 };
  },
  usher(b) {
    const S = '#d59a6e', RD = '#c8283a', A = '#c9ced8';
    b.add(lathe([[0, 0.34], [0.4, 0.34], [0.35, 0.66], [0, 0.68]]), RD, 0, 0, 0);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.box(Math.sin(a) * 0.4, 0.34, Math.cos(a) * 0.4, 0.16, 0.34, 0.05, i % 2 ? '#8a5a2b' : '#a56c36', { ry: a, ch: 0.02 }); }
    b.add(lathe([[0, 0.62], [0.34, 0.64], [0.38, 0.9], [0.34, 1.12], [0.14, 1.2], [0, 1.2]]), A, 0, 0, 0);
    for (const y of [0.78, 0.94]) b.add(torus(0.37, 0.03), '#8d95a5', 0, y, 0, { rx: Math.PI / 2 });
    b.ball(0, 1.42, 0, 0.28, S); b.add(new THREE.SphereGeometry(0.33, 20, 9, 0, TAU, 0, 1.35), BRASS, 0, 1.45, 0);
    for (const s of [-1, 1]) b.box(s * 0.27, 1.22, 0.1, 0.07, 0.28, 0.22, BRASS, { ch: 0.03 });
    b.box(0, 1.5, 0.3, 0.5, 0.07, 0.14, '#c88b1c', { ch: 0.03 });
    for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.32; b.box(0, 1.33 + Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.13, 0.24, 0.15, RD, { rx: a, ch: 0.03 }); }
    b.ball(0, 1.38, 0.3, 0.085, '#bd7f55'); eyes(b, 1.43, 0.25, 0.11, 0.065); b.box(0, 1.27, 0.27, 0.26, 0.06, 0.08, '#6b4226', { ch: 0.02 });
    return { arms: [S, S], tool: (t) => { t.box(0, -0.5, 0.06, 0.06, 0.5, 0.06, '#8a5a2b', { ch: 0.01 }); t.cyl(0, 0.08, 0.06, 0.2, 0.2, 0.05, CREAM, { rx: Math.PI / 2 }); t.box(0, 0.05, 0.1, 0.2, 0.06, 0.03, RD, { ch: 0.01 }); }, tall: 0.16 };
  },
  worker(b) {
    const S = '#8a5231';
    b.ball(0, 0.72, 0, 0.3, S, { sz: 0.85 }); b.add(lathe([[0, 0.28], [0.34, 0.28], [0.3, 0.56], [0, 0.58]]), '#f3ead5', 0, 0, 0);
    b.ball(0, 1.14, 0, 0.26, S); b.add(new THREE.SphereGeometry(0.275, 18, 8, 0, TAU, 0, 1.2), '#f3ead5', 0, 1.15, -0.02); eyes(b, 1.15, 0.22, 0.1, 0.055);
    return { arms: [S, S] };
  },
  lion(b) {
    const F = '#e8a13c', D = '#a8571f';
    b.box(0, 0.36, -0.25, 0.5, 0.46, 0.95, F, { ch: 0.13 });
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; b.leaf(Math.sin(a) * 0.32, 0.84 + Math.cos(a) * 0.32, 0.22, 0.2, D, { j: 0.06 }); }
    b.box(0, 0.6, 0.34, 0.46, 0.44, 0.36, F, { ch: 0.12 }); b.box(0, 0.62, 0.55, 0.27, 0.2, 0.18, '#fbe3b4', { ch: 0.06 }); b.ball(0, 0.82, 0.65, 0.065, INK);
    eyes(b, 0.93, 0.5, 0.12, 0.06);
    b.cyl(0, 0.62, -0.78, 0.04, 0.04, 0.5, F, { rx: -0.7 }); b.leaf(0, 1.06, -0.95, 0.13, D);
    return { quad: [F, D, 0.17, 0.12, -0.6, 0.24, 0.09] };
  },
};

export const YOUS = ['jar', 'shrub', 'goat', 'statue', 'chicken'];

const cache = {};
function parts(kind) {
  if (cache[kind]) return cache[kind];
  noClock = kind.startsWith('fake-'); const real = kind.replace('fake-', ''), b = new Batch(7), s = SPEC[real](b), you = kind === 'thief' || YOUS.includes(real);
  const out = { spec: s, body: b.mesh().geometry };
  if (s.quad) out.leg = limb(s.quad[0], s.quad[1], s.quad[5], s.quad[6], true).mesh().geometry;
  else out.leg = limb(you ? NAVY : (s.leg || (s.robe ? '#4a2f52' : '#8a5231')), you ? BOOT : '#6b4226', you ? 0.2 : 0.26, 0.085, true).mesh().geometry;
  if (s.arms) out.arm = limb(s.arms[0], s.arms[1], s.wing ? 0.26 : 0.3, s.wing ? 0.12 : 0.08).mesh().geometry;
  if (s.tool) { const t = new Batch(); s.tool(t); out.tool = t.mesh().geometry; }
  return (cache[kind] = out);
}

export function makeActor(kind) {
  const p = parts(kind), s = p.spec, g = new THREE.Group(), rig = new THREE.Group();
  const mk = (geo, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, matte); m.castShadow = m.receiveShadow = true; m.position.set(x, y, z); rig.add(m); return m; };
  g.add(rig); mk(p.body);
  const hip = (YOUS.includes(kind.replace('fake-', '')) || kind === 'thief') ? 0.34 : 0.4;
  const q = s.quad, legs = q ? [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, k]) => mk(p.leg, x * q[2], q[5] + 0.13, q[3 + k])) : [mk(p.leg, -0.15, hip, s.four ? 0.05 : 0), mk(p.leg, 0.15, hip, s.four ? 0.05 : 0)];
  const shY = 0.84 + (s.tall || 0);
  const arms = p.arm ? [mk(p.arm, -0.36, shY, 0), mk(p.arm, 0.36, shY, 0)] : [];
  if (p.tool) { const t = new THREE.Mesh(p.tool, matte); t.castShadow = true; t.position.set(0, 0, 0); arms[1].add(t); }
  const phase = kind.length * 1.7;
  g.userData.pose = (t, mode) => {
    const k = t * 9 + phase, sw = Math.sin(k);
    rig.position.y = 0; rig.rotation.set(0, 0, 0);
    if (mode === 'walk') {
      if (legs[0]) { legs[0].rotation.x = sw * 0.85; legs[1].rotation.x = -sw * 0.85; if (legs[2]) { legs.forEach((l) => (l.rotation.x *= 0.6)); legs[2].rotation.x = sw * 0.5; legs[3].rotation.x = -sw * 0.5; } }
      arms.forEach((a, i) => { a.rotation.x = (i ? 1 : -1) * sw * 0.7; a.rotation.z = (i ? 1 : -1) * 0.35; });
      rig.position.y = Math.abs(Math.cos(k)) * 0.06; rig.rotation.z = sw * 0.05; rig.rotation.x = 0.07;
    } else if (mode === 'climb') {
      if (legs[0]) { legs[0].rotation.x = -0.4 + sw * 0.4; legs[1].rotation.x = -0.4 - sw * 0.4; }
      arms.forEach((a, i) => { a.rotation.x = -2.5 + (i ? 1 : -1) * sw * 0.35; a.rotation.z = (i ? 1 : -1) * 0.15; });
      rig.rotation.z = sw * 0.06;
    } else if (mode === 'hop') {
      legs.forEach((l) => (l.rotation.x = -1.5)); arms.forEach((a, i) => { a.rotation.x = -1.3; a.rotation.z = (i ? 1 : -1) * 0.1; });
    } else if (mode === 'wedged') {
      // Shoulders level with the floor, arms resting on it.
      legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 11 + i * 3) * 0.5)); arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * (1.62 + Math.max(0, Math.sin(t * 8 + i * 3.1)) * 0.55); });
      rig.rotation.y = Math.sin(t * 9) * 0.14; rig.position.y = Math.abs(Math.sin(t * 5)) * 0.05;
    } else if (mode === 'stuck') {
      arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * (2.3 + Math.sin(t * 7 + i) * 0.45); });
      rig.rotation.z = Math.sin(t * 5) * 0.06;
    } else {
      legs.forEach((l) => (l.rotation.x = 0));
      arms.forEach((a, i) => { a.rotation.x = Math.sin(t * 2 + phase) * 0.06; a.rotation.z = (i ? 1 : -1) * (0.32 + Math.sin(t * 2 + phase) * 0.05); });
      rig.position.y = Math.abs(Math.sin(t * 2 + phase)) * 0.02;
    }
  };
  g.userData.pose(0, 'idle');
  return g;
}

// Runs an actor back and forth along a path of { p: [x, y, z], r?: facing while climbing }.
export class Runner {
  constructor(actor, path, { speed = 1.7, offset = 0 } = {}) {
    this.a = actor; this.path = path; this.speed = speed; this.off = offset; this.cum = [0]; this.rot = null;
    for (let i = 1; i < path.length; i++) { const a = path[i - 1].p, b = path[i].p; this.cum.push(this.cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
    this.len = this.cum.at(-1);
  }
  tick(t, dt) {
    const L = this.len, m = (t * this.speed + this.off) % (2 * L), fwd = m < L, s = fwd ? m : 2 * L - m;
    let i = 1; while (i < this.cum.length - 1 && this.cum[i] < s) i++;
    const A = this.path[i - 1], B = this.path[i], k = (s - this.cum[i - 1]) / ((this.cum[i] - this.cum[i - 1]) || 1);
    const d = [0, 1, 2].map((j) => B.p[j] - A.p[j]);
    this.a.position.set(A.p[0] + d[0] * k, A.p[1] + d[1] * k, A.p[2] + d[2] * k);
    const flat = Math.hypot(d[0], d[2]), climb = Math.abs(d[1]) > flat * 2;
    const want = climb ? (B.r ?? 0) : Math.atan2(d[0], d[2]) + (fwd ? 0 : Math.PI);
    if (this.rot === null) this.rot = want;
    let e = (want - this.rot) % TAU; if (e > Math.PI) e -= TAU; if (e < -Math.PI) e += TAU;
    this.rot += e * Math.min(1, dt * 11); this.a.rotation.y = this.rot;
    this.a.userData.pose(t, climb ? 'climb' : 'walk');
  }
}
