// Building blocks: a batch that merges many small coloured shapes into one mesh.
import * as THREE from 'three';

export function rng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export const matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
export const shiny = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.15, emissive: 0x6b3d00, emissiveIntensity: 0.35 });

// A box with chamfered edges. Flat normals, 44 triangles.
export function chamfer(w, h, d, c = 0.06) {
  c = Math.min(c, w / 3, h / 3, d / 3);
  const H = [w / 2, h / 2, d / 2], out = [];
  const v = (s, ax) => s.map((k, i) => k * (H[i] - (i === ax ? 0 : c)));
  const tri = (a, b, e) => {
    const u = b.map((n, i) => n - a[i]), t = e.map((n, i) => n - a[i]);
    const n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]];
    const m = [a[0] + b[0] + e[0], a[1] + b[1] + e[1], a[2] + b[2] + e[2]];
    if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) out.push(...a, ...e, ...b); else out.push(...a, ...b, ...e);
  };
  const quad = (a, b, e, f) => { tri(a, b, e); tri(a, e, f); };
  const S = [-1, 1];
  for (let ax = 0; ax < 3; ax++) {
    const p = (ax + 1) % 3, q = (ax + 2) % 3;
    for (const s of S) {
      const k = (i, j) => { const r = [0, 0, 0]; r[ax] = s; r[p] = i; r[q] = j; return v(r, ax); };
      quad(k(-1, -1), k(1, -1), k(1, 1), k(-1, 1));
    }
    for (const i of S) for (const j of S) {
      const k = (e, f) => { const r = [0, 0, 0]; r[ax] = e; r[p] = i; r[q] = j; return v(r, f); };
      quad(k(-1, p), k(1, p), k(1, q), k(-1, q));
    }
  }
  for (const a of S) for (const b of S) for (const e of S) tri(v([a, b, e], 0), v([a, b, e], 1), v([a, b, e], 2));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3();
const N3 = new THREE.Matrix3(), V = new THREE.Vector3(), C = new THREE.Color(), HSL = {};

export class Batch {
  constructor(seed = 1) { this.p = []; this.n = []; this.c = []; this.r = rng(seed); }
  // o: rx ry rz (rotation), sx sy sz (scale), j (tone jitter), shade (darken toward the foot)
  add(geo, color, x = 0, y = 0, z = 0, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const pa = g.attributes.position, na = g.attributes.normal;
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), S1.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
    N3.getNormalMatrix(M);
    C.set(color);
    if (o.j) { C.getHSL(HSL); C.setHSL(HSL.h, HSL.s, Math.min(1, Math.max(0, HSL.l + (this.r() - 0.5) * o.j))); }
    g.computeBoundingBox();
    const y0 = g.boundingBox.min.y, dy = (g.boundingBox.max.y - y0) || 1, sh = o.shade ?? 0.14;
    for (let i = 0; i < pa.count; i++) {
      V.fromBufferAttribute(pa, i);
      const k = 1 - sh * (1 - (V.y - y0) / dy);
      V.applyMatrix4(M); this.p.push(V.x, V.y, V.z);
      V.fromBufferAttribute(na, i).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
      this.c.push(C.r * k, C.g * k, C.b * k);
    }
    return this;
  }
  // Boxes are placed by the centre of their foot, so y is the floor they stand on.
  box(x, y, z, w, h, d, color, o = {}) { return this.add(chamfer(w, h, d, o.ch ?? 0.06), color, x, y + h / 2, z, o); }
  cyl(x, y, z, r0, r1, h, color, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r0, h, o.seg || 14), color, x, y + h / 2, z, o); }
  ball(x, y, z, r, color, o = {}) { return this.add(new THREE.SphereGeometry(r, 18, 12), color, x, y, z, { shade: 0.1, ...o }); }
  leaf(x, y, z, r, color, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, 1), color, x, y, z, { j: 0.1, shade: 0.3, ry: this.r() * 6, ...o }); }
  mesh(mat = matte, cast = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, mat);
    m.castShadow = cast; m.receiveShadow = true;
    return m;
  }
  // A solid block faced with staggered stones or bricks.
  masonry(cx, y, cz, w, h, d, { bl = 1.2, bh = 0.6, cols, j = 0.07, skip = 0 }) {
    const T = 0.3, rows = Math.max(1, Math.round(h / bh)), rh = h / rows;
    this.box(cx, y, cz, w - 0.12, h - 0.03, d - 0.12, cols[0], { ch: 0.02 });
    const run = (len, put) => {
      const n = Math.max(1, Math.round(len / bl)), b = len / n;
      for (let r = 0; r < rows; r++) {
        let a = -len / 2;
        let first = r % 2 ? b / 2 : b;
        while (a < len / 2 - 0.01) {
          const e = Math.min(len / 2, a + first); first = b;
          if (this.r() >= skip) put((a + e) / 2, y + r * rh, e - a - 0.03, cols[Math.floor(this.r() * cols.length)]);
          a = e;
        }
      }
    };
    for (const s of [-1, 1]) {
      run(w, (t, yy, l, c) => this.box(cx + t, yy, cz + s * (d / 2 - T / 2), l, rh - 0.03, T, c, { j }));
      run(d - 2 * T, (t, yy, l, c) => this.box(cx + s * (w / 2 - T / 2), yy, cz + t, T, rh - 0.03, l, c, { j }));
    }
    return this;
  }
  // A ladder standing at (x, z), its front turned to `ry`.
  ladder(x, y, z, h, ry, wood = '#8a5a2b', vine = false) {
    const c = Math.cos(ry), s = Math.sin(ry), w = 0.32;
    const at = (k) => [x + c * k, z - s * k];
    for (const k of [-w, w]) { const [a, b] = at(k); this.box(a, y, b, 0.1, h + 0.35, 0.1, wood, { ry, ch: 0.02 }); }
    for (let i = 0.25; i < h + 0.2; i += 0.34) this.box(x, y + i, z, w * 2, 0.08, 0.09, wood, { ry, ch: 0.02, j: 0.08 });
    if (vine) for (let i = 0; i < h; i += 0.3) { const [a, b] = at((this.r() - 0.5) * 1.0); this.leaf(a, y + i + 0.2, b, 0.13 + this.r() * 0.08, vine); }
    return this;
  }
  arch(x, y, z, w, h, ry, color, depth = 0.1) {
    const s = new THREE.Shape(), r = w / 2;
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0);
    return this.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 8 }), color, x, y, z, { ry, shade: 0 });
  }
  palm(x, y, z, h, seed = 0) {
    let px = x, pz = z; const lean = (seed % 3 - 1) * 0.07;
    const n = 6;
    for (let i = 0; i < n; i++) { this.cyl(px, y + (h * i) / n, pz, 0.17 - i * 0.012, 0.13 - i * 0.01, h / n + 0.04, i % 2 ? '#9a6b3c' : '#87592f', { seg: 8 }); px += lean; pz += lean * 0.5; }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + seed;
      for (let i = 0; i < 4; i++) {
        const r = 0.25 + i * 0.36, dy = 0.12 + 0.16 * i - 0.13 * i * i;
        this.box(px + Math.sin(a) * r, y + h + dy, pz + Math.cos(a) * r, 0.34 - i * 0.05, 0.07, 0.46, k % 2 ? '#3f9b4a' : '#2f8542', { ry: a, rx: 0.05 + i * 0.28 - 0.2, ch: 0.02, j: 0.05 });
      }
    }
    for (let k = 0; k < 3; k++) this.ball(px + Math.sin(k * 2) * 0.17, y + h - 0.05, pz + Math.cos(k * 2) * 0.17, 0.11, '#7a4a22');
    return this;
  }
  tree(x, y, z, s, cols) {
    this.cyl(x, y, z, 0.12 * s, 0.08 * s, 0.7 * s, '#7c5230', { seg: 7 });
    const b = [[0, 1, 0, 0.5], [0.32, 0.8, 0.1, 0.36], [-0.3, 0.85, 0.12, 0.38], [0.05, 0.78, -0.32, 0.36], [0, 1.35, 0, 0.32]];
    b.forEach(([a, q, c, r], i) => this.leaf(x + a * s, y + q * s, z + c * s, r * s, cols[i % cols.length]));
    return this;
  }
}

let waterTex;
export function water(w, h, d, x, y, z, { flow = [0, -0.25], rep = [1, 1], color = '#38a9dd' } = {}) {
  if (!waterTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), r = rng(5);
    g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 26; i++) { g.fillStyle = r() > 0.45 ? '#ffffff' : '#c4ccd6'; const a = r() * 128, b = r() * 128, l = 18 + r() * 46; g.beginPath(); for (const o of [0, -128]) g.roundRect(a, b + o, 5 + r() * 5, l, 5); g.fill(); }
    waterTex = c;
  }
  const t = new THREE.CanvasTexture(waterTex); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.25, emissive: color, emissiveIntensity: 0.12 }));
  m.position.set(x, y, z); m.receiveShadow = true;
  m.userData.tick = (time) => t.offset.set(flow[0] * time % 1, -flow[1] * time % 1);
  return m;
}
