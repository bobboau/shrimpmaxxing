// Shrimp, seen from far too close: the flesh, the pieces that come off it, and the holes they leave.
import * as THREE from '../vendor/three.webgpu.js';

const hash = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
// Cooked flesh: pearly white, salmon bands that fade at the edges, and fine fibres running along it
function paint(bump) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), W = 512; g.fillStyle = bump ? '#808080' : '#ffe6da'; g.fillRect(0, 0, W, W);
  if (!bump) for (let i = 0; i < 7; i++) { const y = (i + 0.5) * W / 7; for (let x = 0; x < W; x += 2) { const w = 15 + 9 * Math.sin(x / W * Math.PI * 6 + i) + 7 * hash(x >> 3, i), mid = y + 6 * Math.sin(x / W * Math.PI * 4 + i * 2), f = g.createLinearGradient(0, mid - w, 0, mid + w), a = 0.55 + 0.3 * hash(x >> 4, i, 2); f.addColorStop(0, 'rgba(240,112,74,0)'); f.addColorStop(0.5, `rgba(238,104,68,${a})`); f.addColorStop(1, 'rgba(240,112,74,0)'); g.fillStyle = f; g.fillRect(x, mid - w, 2, w * 2); } }
  for (let i = 0; i < 1500; i++) { const x = hash(i) * W, y = hash(i, 1) * W, l = 24 + hash(i, 2) * 80, light = hash(i, 3) > 0.5, a = 0.05 + hash(i, 4) * 0.16; g.strokeStyle = bump ? light ? `rgba(255,255,255,${a * 2})` : `rgba(0,0,0,${a * 2})` : light ? `rgba(255,252,248,${a * 1.6})` : `rgba(214,110,92,${a})`; g.lineWidth = 0.7 + hash(i, 5) * 1.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (hash(i, 6) - 0.5) * 9, y + l / 2, x + (hash(i, 7) - 0.5) * 7, y + l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (!bump) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let skin = null;
export function fleshMaterial() { if (skin) return skin; const map = paint(false); return skin = new THREE.MeshStandardMaterial({ map, bumpMap: paint(true), bumpScale: 1.6, roughness: 0.24, emissive: 0xffa58c, emissiveMap: map, emissiveIntensity: 0.16 }); }
export const wet = (o = {}) => new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.28, emissive: 0x6e2f22, side: THREE.DoubleSide, ...o });

const A = new THREE.Color(0xe8603a), B = new THREE.Color(0xffb59a), P = new THREE.Color(0xfff0e6), R = new THREE.Color(0xd8564e);
function make(pos, col, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// A piece that has been torn off, about 1 across: orange skin on top, white inside, and ragged at the +z end
export function chunkGeometry() {
  const pos = [], col = [], idx = [], c = new THREE.Color(), rings = 12, sides = 14;
  for (let i = 0; i <= rings; i++) { const t = i / rings, z = -0.85 + t * 1.5, r = 0.16 + 0.5 * Math.sin(Math.min(1, t * 1.25 + 0.1) * Math.PI * 0.62) * (1 - 0.3 * t); for (let k = 0; k < sides; k++) { const a = k / sides * Math.PI * 2, n = 1 + 0.16 * Math.sin(a * 3 + t * 5) + 0.22 * (hash(i, k) - 0.5), up = Math.sin(a); pos.push(Math.cos(a) * r * n * 1.05, up * r * n * 0.72 + 0.16 * Math.sin(t * 3), z + (i === rings ? 0.4 * hash(k, 7) : 0.05 * hash(k, i))); const band = 0.5 + 0.5 * Math.cos(t * 19); c.copy(P).lerp(B, 0.5 * band * hash(k, i, 3)); if (up > 0.15) c.lerp(A, Math.min(1, (up - 0.15) * 1.6) * (0.45 + 0.5 * band)); if (t > 0.82) c.lerp(P, 0.8); if (hash(k, i, 5) > 0.88) c.lerp(R, 0.5); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < rings; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides; idx.push(a, a + sides, b, b, a + sides, b + sides); }
  for (const [i, z, s] of [[0, -0.95, 1], [rings, 0.6, -1]]) { const n = pos.length / 3; pos.push(0, 0, z); col.push(1, 0.8, 0.72); for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides; s > 0 ? idx.push(n, a, b) : idx.push(n, b, a); } }
  for (let f = 0; f < 12; f++) fibre(pos, col, idx, Math.sin(f * 2.4) * 0.3 * Math.sqrt(hash(f, 1)), Math.cos(f * 2.4) * 0.22, 0.5, (hash(f, 2) - 0.5) * 0.5, (hash(f, 3) - 0.5) * 0.4, 0.35 + hash(f, 4) * 0.45, 0.035);
  return make(pos, col, idx);
}
function fibre(pos, col, idx, x, y, z, dx, dy, dz, w) { const n = pos.length / 3; for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; pos.push(x + Math.cos(a) * w, y + Math.sin(a) * w, z); col.push(1, 0.78, 0.7); } pos.push(x + dx, y + dy, z + dz); col.push(1, 0.95, 0.92); for (let k = 0; k < 4; k++) idx.push(n + k, n + (k + 1) % 4, n + 4); }
// Where it came off, facing +z and about 1 in radius: a ragged white lip round a pink hollow, with threads standing up in it
export function woundGeometry() {
  const pos = [0, 0, 0.0], col = [R.r, R.g, R.b], idx = [], c = new THREE.Color(), rings = 9, sides = 26;
  for (let i = 1; i <= rings; i++) { const t = i / rings; for (let k = 0; k < sides; k++) { const a = k / sides * Math.PI * 2, n = 1 + 0.15 * Math.sin(a * 5 + 1) + 0.16 * (hash(k, 9) - 0.5), r = t * n, lip = Math.exp(-(((t - 0.78) / 0.15) ** 2)) * (0.07 + 0.08 * hash(k, 4)); pos.push(Math.cos(a) * r, Math.sin(a) * r, 0.02 + lip - 0.75 * Math.max(0, t - 0.6) ** 1.2 + 0.05 * (hash(k, i) - 0.5) * (t < 0.8 ? 1 : 0)); c.copy(R).lerp(B, Math.min(1, t * 1.15) * (0.55 + 0.45 * hash(k * 3, i))); if (t > 0.6) c.lerp(P, Math.min(0.8, (t - 0.6) * 3)); if (t > 0.9) c.lerp(B, 0.6); col.push(c.r, c.g, c.b); } }
  for (let k = 0; k < sides; k++) idx.push(0, 1 + k, 1 + (k + 1) % sides); for (let i = 0; i < rings - 1; i++) for (let k = 0; k < sides; k++) { const a = 1 + i * sides + k, b = 1 + i * sides + (k + 1) % sides; idx.push(a, a + sides, b, b, a + sides, b + sides); }
  for (let f = 0; f < 14; f++) { const a = f * 2.4, r = 0.2 + 0.6 * hash(f, 1); fibre(pos, col, idx, Math.cos(a) * r, Math.sin(a) * r, 0.02, Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.12 + 0.26 * hash(f, 2), 0.03); }
  return make(pos, col, idx);
}
// Serving tongs, the long kind. They point down -z from the hand; open(k) spreads them.
export function buildTongs() {
  const g = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 0.85, roughness: 0.2, emissive: 0x23262a }), arms = [-1, 1].map(s => {
    const a = new THREE.Group(); g.add(a); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.007, 0.36), steel); bar.position.set(s * 0.006, 0, -0.18); a.add(bar); const end = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), steel); end.scale.set(1, 0.4, 1.5); end.rotation.z = s * Math.PI / 2; end.position.set(s * 0.008, 0, -0.385); a.add(end);
    for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.014, 5), steel); t.position.set(0, 0, -0.35 - i * 0.02); t.rotation.z = s * Math.PI / 2; a.add(t); } return { a, s };
  }); const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.022, 14), steel); g.add(pin); return { g, length: 0.4, open(k) { for (const { a, s } of arms) a.rotation.y = -s * (0.035 + k * 0.17); } };
}
