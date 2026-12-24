// Guards for the ten later places, the story characters and the animals.
import * as THREE from 'three';
import { SPEC, torus, lathe, eyes, INK, BRASS, CREAM, PINK, TAU } from './cast.js';

const X = Math.PI / 2, ring = (b, r, t, c, y, o = {}) => b.add(torus(r, t), c, 0, y, 0, { rx: X, ...o });
const cap = (b, r, len, c, y, z = 0, rx = 0) => b.add(new THREE.SphereGeometry(r, 20, 9, 0, TAU, 0, len), c, 0, y, z, { rx });
// The shared body: a robe, a head, a nose and a pair of eyes.
function person(b, { skin, robe, trim, nose, hem = 0.16, w = 0.42, brows = INK }) {
  b.add(lathe([[0, hem], [w, hem], [w * 0.84, 0.7], [w * 0.77, 1.06], [0.14, 1.2], [0, 1.2]]), robe, 0, 0, 0);
  if (trim) ring(b, w, 0.045, trim, hem + 0.05);
  b.ball(0, 1.42, 0, 0.29, skin); b.ball(0, 1.38, 0.31, 0.08, nose); eyes(b, 1.46, 0.25, 0.11, 0.07);
  if (brows) for (const s of [-1, 1]) b.box(s * 0.11, 1.545, 0.26, 0.15, 0.045, 0.06, brows, { rz: s * 0.28, ch: 0.01 });
}
const beard = (b, c, long = 0) => { b.add(new THREE.SphereGeometry(0.3, 20, 8, 0, TAU, 1.95, 0.85), c, 0, 1.42, 0.03); if (long) b.add(new THREE.ConeGeometry(0.17, long, 9), c, 0, 1.2 - long / 2 + 0.06, 0.22, { rx: Math.PI - 0.12 }); };

Object.assign(SPEC, {
  leaper(b) {
    const S = '#a8562f';
    b.ball(0, 0.92, 0, 0.29, S, { sy: 1.2, sz: 0.8 });
    b.add(lathe([[0, 0.4], [0.36, 0.4], [0.3, 0.68], [0, 0.72]]), '#fff6e2', 0, 0, 0); ring(b, 0.345, 0.035, '#2f6fd0', 0.44); ring(b, 0.27, 0.05, BRASS, 0.72);
    b.ball(0, 1.42, 0, 0.28, S); cap(b, 0.305, 1.3, '#1f1626', 1.44, -0.03, -0.2); b.ball(0, 1.38, 0.3, 0.07, '#8b4424'); eyes(b, 1.45, 0.24, 0.11, 0.07);
    for (const s of [-1, 0, 1]) for (let i = 0; i < 4; i++) b.ball(s * 0.19 + Math.sin(i * 1.6) * 0.04, 1.36 - i * 0.15, -0.26 - i * 0.02, 0.085, '#1f1626');
    ring(b, 0.29, 0.03, BRASS, 1.55, { rx: X - 0.15 }); for (const s of [-1, 1]) ring(b, 0.05, 0.02, BRASS, 1.3, { rx: 0 });
    return { arms: [S, S], tall: 0.2, leg: S };
  },
  judge(b) {
    person(b, { skin: '#c98f66', robe: '#8a3fa8', trim: BRASS, nose: '#ad744d', brows: '#d9d6d0' }); beard(b, '#e6e2da', 0.3);
    b.box(0.08, 0.5, 0.32, 0.5, 0.09, 0.1, '#a75ac4', { rz: 0.7, ch: 0.02 }); b.box(0.02, 0.72, 0.3, 0.5, 0.09, 0.1, '#a75ac4', { rz: 0.7, ch: 0.02 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.leaf(Math.sin(a) * 0.29, 1.6, Math.cos(a) * 0.29, 0.075, i % 2 ? '#7da046' : '#5f8a3a'); }
    return { arms: ['#8a3fa8', '#c98f66'], tool: (t) => { t.box(0, -0.85, 0.08, 0.06, 1.3, 0.06, '#8a5a2b', { ch: 0.01 }); for (const s of [-1, 1]) t.box(s * 0.09, 0.42, 0.08, 0.05, 0.32, 0.05, '#8a5a2b', { rz: -s * 0.5, ch: 0.01 }); }, tall: 0.1, robe: true };
  },
  master(b) {
    const S = '#a86a42'; person(b, { skin: S, robe: '#f0dfb8', nose: '#8d5432' }); beard(b, '#2a1c1a');
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(Math.sin(a) * 0.385, 0.18, Math.cos(a) * 0.385, 0.09, 0.62, 0.05, i % 2 ? '#c9503c' : '#2f7f8c', { ry: a, rx: -0.12, ch: 0.02 }); }
    cap(b, 0.34, 1.55, '#d8432f', 1.44, -0.04, -0.25); b.box(0, 0.92, -0.27, 0.52, 0.52, 0.1, '#d8432f', { rx: 0.12, ch: 0.04 }); ring(b, 0.325, 0.035, INK, 1.6, { rx: X - 0.2 });
    b.ball(0, 0.72, 0.36, 0.13, '#8a5a2b'); b.ball(0, 0.82, 0.39, 0.05, BRASS);
    return { arms: ['#f0dfb8', S], tool: (t) => { t.box(0, -0.62, 0.16, 0.34, 0.42, 0.06, '#f7ecd0', { ch: 0.02 }); for (let i = 0; i < 4; i++) t.box(0, -0.54 + i * 0.08, 0.2, 0.22, 0.03, 0.02, INK, { ch: 0.005 }); }, tall: 0.1, robe: true };
  },
  keeper(b) {
    const S = '#dba673'; person(b, { skin: S, robe: '#c8283a', trim: INK, nose: '#c08a58', hem: 0.3 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) b.box(-0.24 + i * 0.12, 0.62 + r * 0.15, 0.31 - r * 0.015, 0.11, 0.13, 0.06, r % 2 ? '#4a4560' : '#5b5575', { ch: 0.02 });
    ring(b, 0.36, 0.045, BRASS, 0.56); cap(b, 0.32, 1.25, '#3a3550', 1.45); ring(b, 0.31, 0.04, '#3a3550', 1.54); b.cyl(0, 1.74, 0, 0.07, 0.05, 0.16, BRASS); b.leaf(0, 1.98, -0.03, 0.12, '#e63b32', { sy: 1.4 });
    for (const s of [-1, 1]) b.box(s * 0.1, 1.33, 0.29, 0.15, 0.04, 0.05, INK, { rz: -s * 0.4, ch: 0.01 });
    return { arms: ['#c8283a', S], tool: (t) => { t.box(0, -0.6, 0.1, 0.07, 0.62, 0.07, '#7b4c20', { ch: 0.01 }); t.leaf(0, 0.12, 0.1, 0.15, '#ff8a2b', { sy: 1.4 }); t.leaf(0, 0.18, 0.1, 0.09, '#ffd84a', { sy: 1.5 }); }, tall: 0.12 };
  },
  stargazer(b) {
    const S = '#a9633c', G = ['#1fa56b', '#2cc487', '#158a7b']; person(b, { skin: S, robe: '#fff1d6', trim: '#d8432f', nose: '#8c4d2c', hem: 0.24 });
    for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.3125; b.box(Math.sin(a) * 0.46, 1.6 + Math.cos(a) * 0.36 - 0.22, -0.1, 0.15, 0.66, 0.05, G[i % 3], { rz: -a, ch: 0.02 }); b.ball(Math.sin(a) * 0.78, 1.72 + Math.cos(a) * 0.5, -0.1, 0.06, i % 2 ? '#ff5a4d' : '#ffcb2e'); }
    b.box(0, 1.6, 0.13, 0.52, 0.17, 0.3, '#d8432f', { ch: 0.04 }); b.ball(0, 1.68, 0.3, 0.07, '#2cc487');
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3; b.ball(Math.sin(a) * 0.29, 1.12 - Math.cos(a) * 0.1, Math.cos(a) * 0.29, 0.06, '#2cc487'); }
    return { arms: [S, S], tool: (t) => { t.cyl(0, -0.48, 0.14, 0.24, 0.24, 0.07, '#e8c98a', { rx: X, seg: 20 }); t.add(torus(0.17, 0.025), '#d8432f', 0, -0.445, 0.19); t.cyl(0, -0.46, 0.18, 0.07, 0.07, 0.05, '#1fa56b', { rx: X }); }, tall: 0.1 };
  },
  runner(b) {
    const S = '#b3703f', C = ['#e0327a', '#ffcb2e', '#2f7fd0', '#e0327a']; b.ball(0, 0.72, 0, 0.3, S);
    C.forEach((c, i) => b.add(lathe([[0, 0.46 + i * 0.17], [0.47 - i * 0.075, 0.46 + i * 0.17], [0.4 - i * 0.075, 0.64 + i * 0.17], [0, 0.64 + i * 0.17]]), c, 0, 0, 0, { sz: 0.85, shade: 0.05 }));
    for (let i = 0; i < 7; i++) { const a = -1.1 + i * 0.37; b.box(Math.sin(a) * 0.45, 0.5, Math.cos(a) * 0.385, 0.08, 0.08, 0.03, CREAM, { ry: a, rz: 0.78, ch: 0.01 }); }
    b.ball(0, 1.42, 0, 0.28, S); b.ball(0, 1.38, 0.3, 0.08, '#955a30'); eyes(b, 1.45, 0.24, 0.11, 0.075);
    cap(b, 0.31, 1.3, '#e8502f', 1.44); ring(b, 0.305, 0.04, '#ffcb2e', 1.53); b.ball(0, 1.8, 0, 0.09, '#2f7fd0'); for (const s of [-1, 1]) { b.box(s * 0.28, 1.2, 0.02, 0.07, 0.3, 0.2, '#e8502f', { ch: 0.03 }); b.ball(s * 0.29, 1.12, 0.02, 0.06, '#ffcb2e'); }
    return { arms: [S, S], tool: (t) => { t.box(0, -0.44, 0.1, 0.42, 0.05, 0.05, '#8a5a2b', { ch: 0.01 }); for (let i = 0; i < 6; i++) { t.box(-0.17 + i * 0.07, -0.82, 0.1, 0.025, 0.38, 0.025, C[i % 3], { ch: 0.005 }); t.ball(-0.17 + i * 0.07, -0.62 - (i % 3) * 0.08, 0.1, 0.03, C[i % 3]); } }, tall: 0.12, leg: S };
  },
  captain(b) {
    const S = '#9a5c36'; b.ball(0, 0.94, 0, 0.32, S, { sy: 1.05, sz: 0.85 });
    b.add(lathe([[0, 0.2], [0.4, 0.2], [0.35, 0.68], [0.31, 0.76], [0, 0.78]]), '#6b3a1e', 0, 0, 0);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) { const a = (i + (r % 2) / 2) / 10 * TAU, q = 0.4 - r * 0.025; b.box(Math.sin(a) * q, 0.28 + r * 0.14, Math.cos(a) * q, 0.08, 0.08, 0.03, '#e9b95a', { ry: a, rz: 0.78, ch: 0.01 }); }
    ring(b, 0.33, 0.055, '#1f9c74', 0.76); b.box(0, 0.44, 0.36, 0.13, 0.34, 0.06, '#1f9c74', { ch: 0.02 });
    b.add(lathe([[0.16, 1.24], [0.29, 1.15], [0.33, 1.06], [0.14, 1.18]]), BRASS, 0, 0, 0);
    b.ball(0, 1.42, 0, 0.29, S); b.ball(0, 1.38, 0.31, 0.08, '#7e4726'); eyes(b, 1.46, 0.25, 0.11, 0.07);
    for (const s of [-1, 1]) { b.box(s * 0.11, 1.32, 0.28, 0.17, 0.05, 0.06, INK, { rz: s * 0.35, ch: 0.02 }); b.box(s * 0.11, 1.535, 0.27, 0.15, 0.045, 0.05, INK, { rz: s * 0.2, ch: 0.01 }); }
    cap(b, 0.31, 1.15, '#4a2614', 1.46); ring(b, 0.3, 0.045, '#e9b95a', 1.58, { rx: X - 0.1 }); b.add(new THREE.ConeGeometry(0.11, 0.32, 5), '#4a2614', 0.05, 1.82, 0.16, { rx: 0.25, rz: -0.2 });
    return { arms: [S, S], tool: (t) => { t.cyl(0, -0.47, 0.22, 0.3, 0.3, 0.05, '#ffc52e', { seg: 22 }); t.cyl(0, -0.42, 0.22, 0.13, 0.17, 0.05, '#ffd65c', { seg: 16 }); t.add(new THREE.ConeGeometry(0.13, 0.24, 14), '#fff3c4', 0, -0.26, 0.22); }, tall: 0.12 };
  },
  accountant(b) {
    const S = '#5b3520'; person(b, { skin: S, robe: '#2d62c9', trim: BRASS, nose: '#472817', w: 0.5, hem: 0.18 });
    b.box(0, 0.42, 0.4, 0.34, 0.62, 0.07, '#f7ecd0', { rx: -0.2, ch: 0.03 }); for (let i = 0; i < 4; i++) b.add(torus(0.05 + i * 0.03, 0.012), BRASS, 0, 0.78, 0.4, { rx: -0.2 });
    b.ball(0, 1.62, -0.02, 0.31, '#ffffff', { sy: 0.55 }); ring(b, 0.27, 0.085, '#f2efe6', 1.6, { rx: X - 0.1 }); b.ball(0, 1.66, 0.29, 0.06, '#2cc487');
    b.add(torus(0.09, 0.018), BRASS, -0.11, 1.46, 0.34); b.add(torus(0.09, 0.018), BRASS, 0.11, 1.46, 0.34);
    return { arms: ['#2d62c9', S], tool: (t) => { t.box(0, -0.44, 0.12, 0.5, 0.04, 0.04, BRASS, { ch: 0.01 }); for (const s of [-1, 1]) { t.box(s * 0.23, -0.7, 0.12, 0.015, 0.26, 0.015, INK, { ch: 0.003 }); t.cyl(s * 0.23, -0.75, 0.12, 0.08, 0.13, 0.05, BRASS); } t.box(0.23, -0.7, 0.12, 0.12, 0.07, 0.08, '#ffd65c', { ch: 0.02 }); }, tall: 0.1, robe: true };
  },
  skald(b) {
    const S = '#e7b28c', H = '#d8622b'; person(b, { skin: S, robe: '#3f7a5c', nose: '#d18f68', hem: 0.26, brows: H }); ring(b, 0.4, 0.05, '#6b4226', 0.6);
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; b.leaf(Math.sin(a) * 0.32, 1.1, Math.cos(a) * 0.29, 0.16, '#8b6a4c', { j: 0.12 }); }
    beard(b, H); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.ball(s * 0.1, 1.16 - i * 0.12, 0.33, 0.085 - i * 0.008, i % 2 ? '#c2531f' : H); for (const s of [-1, 1]) b.ball(s * 0.1, 0.7, 0.34, 0.045, BRASS);
    cap(b, 0.325, 1.35, '#aab2c2', 1.45); ring(b, 0.32, 0.035, '#7f889b', 1.5); b.box(0, 1.36, 0.315, 0.07, 0.24, 0.05, '#7f889b', { ch: 0.02 }); b.box(0, 1.74, 0, 0.07, 0.07, 0.5, '#7f889b', { ch: 0.02 });
    return { arms: ['#3f7a5c', S], tool: (t) => { for (const s of [-1, 1]) t.box(s * 0.13, -0.62, 0.18, 0.06, 0.56, 0.06, '#a5662e', { rz: -s * 0.12, ch: 0.02 }); t.box(0, -0.08, 0.18, 0.42, 0.06, 0.07, '#a5662e', { ch: 0.02 }); t.box(0, -0.72, 0.18, 0.3, 0.2, 0.09, '#8a5a2b', { ch: 0.04 }); for (let i = 0; i < 4; i++) t.box(-0.07 + i * 0.047, -0.56, 0.21, 0.012, 0.5, 0.012, CREAM, { ch: 0.002 }); }, tall: 0.12 };
  },
  ninja(b) {
    const N = '#3a3f6b', D = '#2a2e52'; b.ball(0, 0.76, 0, 0.33, N, { sy: 1.25, sz: 0.85 }); ring(b, 0.32, 0.055, '#e63b32', 0.62);
    b.box(0.13, 0.36, 0.3, 0.09, 0.28, 0.05, '#e63b32', { ch: 0.02 }); b.box(-0.02, 0.84, 0.25, 0.4, 0.07, 0.08, D, { rz: 0.7, ch: 0.02 }); b.box(0.02, 0.84, 0.25, 0.4, 0.07, 0.08, D, { rz: -0.7, ch: 0.02 });
    b.ball(0, 1.38, 0, 0.32, N); b.box(0, 1.33, 0.22, 0.46, 0.16, 0.12, '#e6b48c', { ch: 0.05 }); eyes(b, 1.41, 0.28, 0.11, 0.075); ring(b, 0.325, 0.045, '#e63b32', 1.55, { rx: X - 0.15 });
    b.box(0.1, 1.42, -0.42, 0.09, 0.09, 0.34, '#e63b32', { rx: 0.4, ry: 0.3, ch: 0.02 }); b.box(-0.08, 1.38, -0.42, 0.09, 0.09, 0.3, '#e63b32', { rx: 0.1, ry: -0.3, ch: 0.02 });
    b.box(0.02, 0.7, -0.33, 0.07, 0.95, 0.07, INK, { rz: 0.6, ch: 0.02 });
    return { arms: [N, D], tool: (t) => { t.box(0, -0.62, 0.12, 0.04, 0.6, 0.04, '#7c5230', { ch: 0.01 }); [[0, 0.06, 0.16], [0.13, -0.08, 0.13], [-0.13, -0.05, 0.13]].forEach(([x, y, r]) => t.leaf(x, y, 0.12, r, '#ff9fc6')); }, tall: 0.1, leg: D };
  },
  auntie(b) {
    const S = '#b97a4c'; person(b, { skin: S, robe: '#1d8f86', trim: PINK, nose: '#9d6138', w: 0.5, brows: null });
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, y = 0.42 + Math.floor(i / 2) * 0.22; b.cyl(s * 0.2, y, 0.42 - y * 0.12, 0.075, 0.075, 0.04, BRASS, { rx: X, seg: 16 }); b.cyl(s * 0.2, y, 0.44 - y * 0.12, 0.055, 0.055, 0.04, CREAM, { rx: X, seg: 16 }); }
    for (const [x, y, z] of [[0, 1.72, 0], [0.2, 1.64, 0.04], [-0.2, 1.64, 0.04], [0.12, 1.66, -0.18], [-0.12, 1.66, -0.18], [0, 1.68, 0.18]]) b.cyl(x, y - 0.05, z, 0.1, 0.1, 0.17, i2(x), { rz: X, seg: 10 });
    for (const s of [-1, 1]) b.add(torus(0.115, 0.025), PINK, s * 0.12, 1.46, 0.33); b.box(0, 1.24, 0.27, 0.16, 0.05, 0.06, '#d91f66', { ch: 0.02 });
    return { arms: ['#1d8f86', S], tool: (t) => { t.add(torus(0.13, 0.025), BRASS, 0, -0.5, 0.2); t.cyl(0, -0.86, 0.2, 0.025, 0.025, 0.24, '#8a5a2b'); }, tall: 0.1, robe: true };
  },
  tuesday(b) {
    const S = '#f0c39b', M = '#6fe3c4'; b.ball(0, 0.72, 0, 0.3, INK, { sy: 1.3, sz: 0.82 }); b.box(0, 0.46, 0.22, 0.08, 0.6, 0.1, M, { ch: 0.03 }); ring(b, 0.3, 0.05, M, 0.56);
    b.cyl(0.24, 0.5, 0.2, 0.1, 0.1, 0.06, BRASS, { rx: X }); b.cyl(0.24, 0.5, 0.23, 0.075, 0.075, 0.05, CREAM, { rx: X });
    b.ball(0, 1.3, 0, 0.3, S); b.add(new THREE.SphereGeometry(0.315, 24, 5, 0, TAU, 1.2, 0.5), M, 0, 1.3, 0, { shade: 0 }); eyes(b, 1.31, 0.25, 0.12, 0.085); b.ball(0, 1.2, 0.3, 0.05, '#dba27a');
    cap(b, 0.33, 1.25, '#f2f2f2', 1.31, -0.02, -0.15); b.box(0.13, 1.42, 0.24, 0.3, 0.12, 0.14, '#ffffff', { rz: -0.4, ch: 0.05 }); for (const s of [-1, 1]) b.add(new THREE.ConeGeometry(0.1, 0.24, 4), INK, s * 0.17, 1.66, 0, { rz: -s * 0.25 });
    b.box(0, 0.94, 0.16, 0.3, 0.14, 0.2, M, { ch: 0.05 });
    return { arms: [INK, M], tall: 0.06, leg: INK };
  },
  midnight(b) {
    const C = '#4b3f8f'; b.add(lathe([[0, 0.14], [0.47, 0.14], [0.34, 0.75], [0.36, 1.1], [0.16, 1.24], [0, 1.24]]), C, 0, 0, 0); b.box(0, 0.2, 0.4, 0.05, 0.86, 0.05, '#372d70', { rx: -0.14, ch: 0.01 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.ball(s * 0.1, 0.4 + i * 0.18, 0.43 - i * 0.03, 0.035, BRASS); ring(b, 0.36, 0.05, INK, 0.72);
    for (const s of [-1, 1]) b.box(s * 0.33, 1.06, 0, 0.24, 0.09, 0.28, BRASS, { rz: -s * 0.2, ch: 0.03 });
    b.cyl(0, 1.44, 0, 0.36, 0.36, 0.2, BRASS, { rx: X, seg: 28 }); b.cyl(0, 1.51, 0.1, 0.3, 0.3, 0.05, CREAM, { rx: X, seg: 28 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box(Math.sin(a) * 0.25, 1.535 + Math.cos(a) * 0.25 - 0.02, 0.14, 0.025, 0.04, 0.02, INK, { ch: 0.003 }); }
    eyes(b, 1.56, 0.14, 0.12, 0.065); b.box(0, 1.33, 0.15, 0.2, 0.035, 0.03, INK, { ch: 0.01 }); b.box(0.025, 1.535, 0.16, 0.03, 0.2, 0.02, INK, { ch: 0.003 });
    b.cyl(0, 1.88, 0, 0.26, 0.24, 0.12, INK); b.cyl(0, 1.98, 0, 0.3, 0.33, 0.12, C); b.box(0, 1.9, 0.22, 0.4, 0.05, 0.2, INK, { ch: 0.02 }); b.ball(0, 2.03, 0.31, 0.06, BRASS);
    return { arms: [C, CREAM], tool: (t) => { t.cyl(0, -0.72, 0.14, 0.14, 0.02, 0.18, CREAM); t.cyl(0, -0.54, 0.14, 0.02, 0.14, 0.18, '#ffd65c'); for (const y of [-0.76, -0.36]) t.cyl(0, y, 0.14, 0.17, 0.17, 0.05, '#8a5a2b'); }, tall: 0.14, robe: true };
  },
  bull(b) {
    const F = '#7a3b24', D = '#54271a'; b.box(0, 0.5, -0.2, 0.72, 0.72, 1.3, F, { ch: 0.18 }); b.box(0, 0.72, 0.3, 0.78, 0.66, 0.6, F, { ch: 0.2 }); b.box(0, 0.72, 0.72, 0.46, 0.5, 0.5, D, { ch: 0.13 }); b.box(0, 0.7, 0.98, 0.36, 0.26, 0.2, '#e3b59a', { ch: 0.07 });
    for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(0.06, 0.09, 0.32, 9), CREAM, s * 0.34, 1.2, 0.72, { rz: -s * 1.2 }); b.add(new THREE.ConeGeometry(0.062, 0.3, 9), CREAM, s * 0.52, 1.36, 0.72, { rz: -s * 0.2 }); b.ball(s * 0.09, 0.84, 1.09, 0.035, INK); }
    b.add(torus(0.08, 0.02), BRASS, 0, 0.72, 1.1); eyes(b, 1.1, 0.93, 0.13, 0.075); b.box(0, 0.6, -0.92, 0.06, 0.5, 0.06, F, { rx: 0.2, ch: 0.02 }); b.leaf(0, 0.55, -1, 0.1, INK);
    return { quad: [F, INK, 0.26, 0.42, -0.62, 0.38, 0.11] };
  },
  llama(b) {
    const W = '#fbf3e4'; for (const [x, y, z, r] of [[0, 0.82, 0.1, 0.36], [0, 0.84, -0.3, 0.37], [0.14, 0.9, -0.1, 0.28], [-0.14, 0.9, -0.1, 0.28], [0, 1.1, 0.34, 0.22], [0, 1.34, 0.4, 0.19]]) b.leaf(x, y, z, r, W, { j: 0.04, shade: 0.12 });
    b.box(0, 1.44, 0.44, 0.32, 0.32, 0.34, W, { ch: 0.1 }); b.box(0, 1.46, 0.66, 0.2, 0.17, 0.2, '#e8cdb0', { ch: 0.06 }); b.ball(0, 1.58, 0.77, 0.04, INK); eyes(b, 1.65, 0.58, 0.1, 0.065);
    for (const s of [-1, 1]) b.box(s * 0.11, 1.74, 0.38, 0.08, 0.24, 0.06, W, { rz: -s * 0.12, ch: 0.02 }); b.leaf(0, 1.8, 0.5, 0.1, W);
    b.box(0, 0.98, -0.16, 0.84, 0.32, 0.5, '#e0327a', { ch: 0.06 }); b.box(0, 1.02, -0.16, 0.87, 0.07, 0.52, '#ffcb2e', { ch: 0.02 }); b.box(0, 1.14, -0.16, 0.87, 0.07, 0.52, '#2f7fd0', { ch: 0.02 }); for (const s of [-1, 1]) b.ball(s * 0.17, 1.72, 0.32, 0.045, '#e0327a');
    return { quad: [W, '#6b4226', 0.17, 0.2, -0.42, 0.46, 0.075] };
  },
  camel(b) {
    const F = '#d9a868'; b.box(0, 0.95, -0.15, 0.56, 0.56, 1.2, F, { ch: 0.17 }); b.ball(0, 1.5, -0.2, 0.34, F, { sy: 1.1 }); b.box(0, 1.1, 0.5, 0.26, 0.34, 0.5, F, { ch: 0.08 });
    b.box(0, 1.25, 0.78, 0.22, 0.7, 0.24, F, { rx: 0.18, ch: 0.08 }); b.box(0, 1.84, 0.94, 0.28, 0.27, 0.42, F, { ch: 0.09 }); b.box(0, 1.84, 1.18, 0.22, 0.17, 0.18, '#efcf9f', { ch: 0.06 }); eyes(b, 2.06, 1, 0.11, 0.06); for (const s of [-1, 1]) b.box(s * 0.13, 2.08, 0.78, 0.06, 0.13, 0.08, F, { ch: 0.02 });
    b.box(0, 1.3, -0.2, 0.7, 0.16, 0.66, '#c8283a', { ch: 0.04 }); b.box(0, 1.18, -0.2, 0.73, 0.13, 0.7, '#2f7f8c', { ch: 0.04 });
    for (const s of [-1, 1]) { b.box(s * 0.44, 0.92, -0.2, 0.26, 0.42, 0.5, '#8a5a2b', { ch: 0.07 }); b.box(s * 0.44, 1.34, -0.26, 0.17, 0.09, 0.2, '#ffd65c', { ch: 0.03 }); b.box(s * 0.44, 1.34, -0.04, 0.17, 0.09, 0.16, '#ffc52e', { ch: 0.03 }); }
    b.box(0, 0.86, -0.78, 0.05, 0.42, 0.05, F, { rx: 0.2, ch: 0.02 });
    return { quad: [F, '#8a5a2b', 0.19, 0.34, -0.62, 0.8, 0.085] };
  },
});
function i2(x) { return x > 0.1 ? '#ff9fc6' : x < -0.1 ? '#c8a2ff' : '#ffcb2e'; }
