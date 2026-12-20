// The bartender's lighter and cigarette: the things themselves, the hands that hold them, and the smoke.
import * as THREE from '../vendor/three.webgpu.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const soft = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [k, s] of stops) g.addColorStop(k, s); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function buildSmoke(person, scene, audio) {
  const g = new THREE.Group(), std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.35, ...o }), glowing = (color, o = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, fog: false, ...o }), put = (to, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  const chrome = std(0xd9dde2, { metalness: 0.35, emissive: 0x3a3430 }), dark = std(0x54565c, { metalness: 0.3 }), skin = std(0xb98360, { roughness: 0.8, emissive: 0x3a2010 });
  // Lighter: a steel case, a lid on a hinge, a chimney, and a flame with a blue foot
  const lighter = new THREE.Group(), lid = new THREE.Group(), fire = new THREE.Group(); put(lighter, new THREE.BoxGeometry(0.058, 0.066, 0.024), chrome, 0, 0.033); put(lighter, new THREE.BoxGeometry(0.034, 0.024, 0.017), dark, 0, 0.077); lid.position.set(-0.029, 0.067, 0); put(lid, new THREE.BoxGeometry(0.058, 0.032, 0.024), chrome, 0.029, 0.016); lighter.add(lid, fire);
  const drop = (r, h) => new THREE.LatheGeometry([[0, 0], [0.55, 0.1], [0.95, 0.26], [1, 0.36], [0.78, 0.55], [0.42, 0.76], [0.14, 0.92], [0, 1]].map(([a, b]) => new THREE.Vector2(a * r, b * h)), 14);
  fire.position.y = 0.084; put(fire, drop(0.019, 0.1), glowing(0xff8a1e, { opacity: 0.85 })); put(fire, drop(0.0125, 0.072), glowing(0xffe08a), 0, 0.006).renderOrder = 1; put(fire, new THREE.SphereGeometry(0.0105, 10, 8), glowing(0x4a78ff, { opacity: 0.8 }), 0, 0.006).renderOrder = 2;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft([[0, 'rgba(255,170,70,.55)'], [0.35, 'rgba(255,120,30,.16)'], [1, 'rgba(255,90,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); halo.position.y = 0.045; halo.scale.setScalar(0.42); fire.add(halo);
  // Cigarette, pointing along +z from the lips
  const cig = new THREE.Group(), along = (r, l) => new THREE.CylinderGeometry(r, r, l, 12).rotateX(Math.PI / 2); put(cig, along(0.0095, 0.034), std(0xd08a3c, { roughness: 0.9 }), 0, 0, 0.017); put(cig, along(0.0092, 0.075), std(0xfaf6ee, { roughness: 0.9, emissive: 0x4a4238 }), 0, 0, 0.0715); put(cig, along(0.0094, 0.01), std(0x77706a, { roughness: 1 }), 0, 0, 0.113); const ember = put(cig, along(0.0098, 0.008), glowing(0xff4a12), 0, 0, 0.121);
  const spark = new THREE.Sprite(halo.material.clone()); spark.position.z = 0.124; cig.add(spark);
  const hands = [0, 1].map(() => put(g, new THREE.SphereGeometry(0.052, 12, 10), skin)); g.add(lighter, cig); g.visible = false; person.group.add(g);
  const map = soft([[0, 'rgba(255,255,255,.75)'], [0.45, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']]), puffs = Array.from({ length: 44 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xb9b2aa, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.v = V3(); s.t = s.life = 0; scene.add(s); return s; });
  const puff = (at, v, size, grow, life, dense) => { const s = puffs.find(p => !p.visible); if (!s) return; s.visible = true; s.position.copy(at); s.v.copy(v); Object.assign(s, { t: 0, life, size, grow, dense }); };
  const arm = (i, to) => { const a = person.group.userData.arms[i], from = V3(i ? 0.29 : -0.29, 1.36, 0.03), d = to.clone().sub(from), l = d.length(); d.normalize(); a.scale.y = l / 0.6; a.position.copy(from).addScaledVector(d, l / 2); a.quaternion.setFromUnitVectors(UP, d); hands[i].position.copy(to); hands[i].visible = true; };
  const free = i => { const a = person.group.userData.arms[i]; a.scale.y = 1; a.rotation.set(0, 0, 0); a.position.set(i ? 0.31 : -0.31, 1.08, 0.03); hands[i].visible = false; };
  let t = 0, lit = 0, drag = -1, wisp = 0, shut = true;
  return {
    start() { t = lit = wisp = 0; drag = -1; shut = true; lid.rotation.z = 0; g.visible = true; },
    drag() { drag = 0; }, get done() { return drag > 3.3; },
    off() { if (g.visible) { free(0); free(1); } g.visible = false; for (const p of puffs) p.visible = false; },
    // on: is the lighter lit. up: is he holding it over his head so you can find him
    step(dt, on, up) {
      for (const p of puffs) if (p.visible) { p.t += dt; const k = p.t / p.life; if (k >= 1) { p.visible = false; continue; } p.v.multiplyScalar(1 - dt * 1.3); p.v.y += dt * 0.1; p.position.addScaledVector(p.v, dt); p.scale.setScalar(p.size + p.grow * k); p.material.opacity = p.dense * Math.min(1, k * 8) * (1 - k); }
      if (!g.visible) return 0; t += dt; if (drag >= 0) drag += dt; const burn = on && (up || drag < 1); if (burn === shut) { shut = !burn; audio.noise(0.04, burn ? 4200 : 2600, 0.3); audio.tone(burn ? 2500 : 1700, 0.05, 'triangle', 0.12); } lit += ((burn ? 1 : 0) - lit) * Math.min(1, dt * 14);
      const flick = 1 + Math.sin(t * 23) * 0.07 + Math.sin(t * 37.3) * 0.06; lid.rotation.z = lit * 2.1; fire.visible = lit > 0.05; fire.scale.set(lit, lit * flick, lit); fire.rotation.z = Math.sin(t * 7) * 0.07; halo.scale.setScalar(0.42 * flick);
      const taken = drag < 0 ? 0 : ease((drag - 1.1) / 0.35) * (1 + ease((drag - 1.6) / 0.4)), down = drag < 0 ? 0 : ease((drag - 1.05) / 0.5), lips = V3(0.012, 1.572, 0.128), pull = drag >= 0 && drag < 1 ? ease(drag * 3) : 0;
      const out = V3(-0.24, 1.43, 0.36), at = lips.clone().lerp(out, Math.max(0, taken - 1)); cig.position.copy(at); cig.rotation.set(0.14 - 0.5 * Math.max(0, taken - 1), 0.1 - 0.5 * Math.max(0, taken - 1), 0);
      if (taken > 0) arm(0, V3(-0.31, 0.8, 0.05).lerp(at.clone().add(V3(-0.035, -0.035, 0.012)), Math.min(1, taken))); else free(0);
      const tip = lips.clone().add(V3(0.03, -0.018, 0.13)), hand = up ? V3(0.4, 1.93, 0.16) : tip.clone().add(V3(0.012, -0.165, 0)).lerp(V3(0.31, 0.8, 0.05), down); if (!up && down >= 1) free(1); else arm(1, hand); lighter.visible = up || down < 1; lighter.position.copy(hand).add(V3(0, 0.022, 0.028));
      const heat = on || drag >= 0 ? 0.5 + pull * 0.9 + Math.sin(t * 3) * 0.08 : 0; ember.material.color.setRGB(0.35 + heat, 0.1 + heat * 0.28, 0.03); spark.scale.setScalar(0.05 + heat * 0.09); spark.visible = heat > 0;
      g.updateWorldMatrix(true, true); if (heat && (wisp -= dt) < 0) { wisp = 0.16; puff(cig.localToWorld(V3(0, 0, 0.125)), V3(Math.sin(t * 2) * 0.03, 0.2, 0), 0.015, 0.1, 1.7, 0.3); }
      if (drag > 1.75 && drag < 2.75 && Math.random() < dt * 34) { const a = g.localToWorld(V3(0.01, 1.56, 0.15)), v = g.localToWorld(V3((Math.random() - 0.5) * 0.16, 1.52 + Math.random() * 0.12, 0.85)).sub(a); puff(a, v, 0.04, 0.42, 1.9, 0.34); }
      return flick * lit;
    },
  };
}
