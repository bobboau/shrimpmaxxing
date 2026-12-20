// Fire. Each tongue is a flat card that turns to face you and always burns upward, whatever it is stuck to. The shader does the licking.
import * as THREE from '../vendor/three.webgpu.js';
const { Fn, attribute, texture, time, vec2, vec3, vec4, float, sin, fract, length, normalize, cross, smoothstep, mix, varying, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix } = THREE.TSL;

// Soft noise that tiles, so it can scroll forever
function noiseTexture(size = 128) {
  const out = new Uint8Array(size * size * 4), sum = new Float32Array(size * size); let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [cells, amount] of [[8, 0.55], [16, 0.3], [32, 0.15]]) {
    const grid = Array.from({ length: cells * cells }, rand), at = (x, y) => grid[(y % cells) * cells + x % cells], ease = t => t * t * (3 - 2 * t);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const u = x / size * cells, v = y / size * cells, i = Math.floor(u), j = Math.floor(v), a = ease(u - i), b = ease(v - j);
      sum[y * size + x] += amount * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b);
    }
  }
  sum.forEach((v, i) => { out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v * 255; out[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(out, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

let shared = null;
function material() {
  if (shared) return shared;
  const noise = noiseTexture(), m = shared = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  // shape: width, height, seed, and what it is: 0 a flame, 1 an ember, 2 the glow around it all
  const corner = attribute('corner', 'vec2'), shape = attribute('shape', 'vec4'), ember = shape.w.equal(1).select(float(1), float(0));
  const life = fract(time.mul(0.55).add(shape.z.mul(7.3))), at = varying(corner), kind = varying(shape.w), seed = varying(shape.z), age = varying(life);
  m.vertexNode = Fn(() => {
    const size = length(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz), world = modelWorldMatrix.mul(vec4(attribute('position', 'vec3'), 1)).xyz.toVar();
    world.addAssign(vec3(sin(time.mul(3).add(shape.z.mul(40))).mul(0.05), life.mul(0.6), 0).mul(ember).mul(size));
    const view = cameraViewMatrix.mul(vec4(world, 1)).xyz, up = normalize(cameraViewMatrix.mul(vec4(0, 1, 0, 0)).xyz.add(vec3(0, 0.3, 0))), right = normalize(cross(up, view.negate()));
    const shrink = mix(float(1), float(1).sub(life), ember);
    return cameraProjectionMatrix.mul(vec4(view.add(right.mul(corner.x.mul(shape.x)).add(up.mul(corner.y.mul(shape.y))).mul(size).mul(shrink)), 1));
  })();
  m.colorNode = Fn(() => {
    const y = at.y, t = time.add(seed.mul(17));
    const n = texture(noise, vec2(at.x.mul(0.16).add(seed.mul(3.7)), y.mul(0.22).sub(t.mul(0.5)))).r.mul(0.6).add(texture(noise, vec2(at.x.mul(0.34).add(seed.mul(9.1)), y.mul(0.42).sub(t.mul(0.95)))).r.mul(0.4)).sub(0.5).toVar();
    // Bends more the higher it gets, and its height comes and goes
    const tall = texture(noise, vec2(seed.mul(5.3), t.mul(0.33))).r.mul(0.75).add(0.5).min(1), h = y.div(tall).toVar();
    const x = at.x.add(n.mul(h).mul(2.4)).abs(), wide = smoothstep(-0.12, 0.2, h).mul(float(1).sub(h).max(0).pow(0.75)).mul(0.62).toVar();
    const body = wide.sub(x).add(n.mul(h).mul(0.9)).toVar(), a = smoothstep(0, 0.24, body).mul(smoothstep(1, 0.8, h)).mul(smoothstep(1, 0.8, at.x.abs())), heat = smoothstep(0.04, 0.5, body.add(float(0.22).mul(float(1).sub(h)))).toVar();
    const hot = mix(mix(vec3(0.95, 0.1, 0.01), vec3(1.35, 0.33, 0.02), smoothstep(0, 0.45, heat)), vec3(1.6, 0.86, 0.17), smoothstep(0.45, 1, heat));
    // Burning brandy: blue where it starts
    const foot = smoothstep(0.34, 0.04, h), flame = vec4(mix(hot, vec3(0.05, 0.2, 1.25), foot.mul(0.85)), a.mul(mix(float(0.92), float(0.5), foot)));
    const d = length(vec2(at.x, y.sub(0.5).mul(2))), spark = vec4(vec3(2, 0.75, 0.15), smoothstep(1, 0.2, d).mul(float(1).sub(age)));
    const glow = vec4(vec3(1.2, 0.36, 0.06), smoothstep(1, 0, d).pow(2).mul(0.26).mul(texture(noise, vec2(0.3, time.mul(0.4))).r.mul(0.8).add(0.6)));
    return kind.lessThan(0.5).select(flame, kind.lessThan(1.5).select(spark, glow));
  })();
  return m;
}

// cards: [x, y, z, width, height, kind]. Drawn in order, so the first ones are the last to go out.
export function fire(cards) {
  const pos = [], corner = [], shape = [], index = [];
  cards.forEach(([x, y, z, w, h, kind = 0], i) => { for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(x, y, z); corner.push(a, b); shape.push(w, h, (i * 0.618034) % 1, kind); } index.push(...[0, 1, 2, 0, 2, 3].map(k => i * 4 + k)); });
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['corner', corner, 2], ['shape', shape, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(index);
  const m = new THREE.Mesh(g, material()); m.frustumCulled = false; return m;
}
// One burning shrimp. Put it on the shrimp itself; `k` is how much of the fire is left.
let one = null;
export function burn(mesh, k) {
  let f = mesh.userData.fire; if (!f) { if (!(k > 0)) return; one ??= fire([[0, 0.034, 0, 0.026, 0.085], [0.03, 0.016, 0.004, 0.022, 0.07], [-0.028, 0.02, -0.004, 0.022, 0.075], [0.012, 0.03, 0.008, 0.018, 0.055], [0, 0.03, 0, 0.005, 0.008, 1], [0.02, 0.03, 0, 0.004, 0.007, 1]]).geometry; f = mesh.userData.fire = new THREE.Mesh(one, material()); f.frustumCulled = false; mesh.add(f); }
  f.visible = k > 0; if (k > 0) f.scale.setScalar(Math.min(1, 0.35 + k * 0.65));
}
