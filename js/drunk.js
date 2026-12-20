// What the room looks like when you have had a few. One full-screen pass over the finished picture.
import * as THREE from '../vendor/three.webgpu.js';
const { pass, uniform, screenUV, vec2, vec3, vec4, float, sin, length, smoothstep, mix, Fn } = THREE.TSL;

// Each effect starts at one inebriation level and reaches full strength at another
const STAGES = { wobble: [12, 100], edges: [25, 90], smear: [35, 85], double: [40, 95], haze: [55, 100], fringe: [55, 95], tunnel: [72, 105] };
const TAPS = 18;

// `clear` is a second scene that drink doesn't touch. It only costs anything while `sober` is on.
export function drunkVision(renderer, scene, camera, clear) {
  const u = Object.fromEntries(Object.keys(STAGES).map(k => [k, uniform(0)])), time = uniform(0), aspect = uniform(1.8), turn = uniform(new THREE.Vector2()), apart = uniform(new THREE.Vector2()), color = uniform(1);
  const roomPass = pass(scene, camera), room = roomPass.getTextureNode(), roomDepth = roomPass.getTextureNode('depth'), clearPass = pass(clear, camera), crisp = clearPass.getTextureNode(), crispDepth = clearPass.getTextureNode('depth'), texel = uniform(new THREE.Vector2(0.001, 0.001));
  const see = withClear => Fn(() => {
    const c = screenUV.sub(0.5), r = length(c.mul(vec2(aspect, 1))).toVar(), edge = smoothstep(0.08, 0.85, r).toVar();      // 0 where you are looking, 1 in the corners
    const wave = vec2(sin(screenUV.y.mul(7).add(time.mul(1.3))).add(sin(screenUV.y.mul(13).sub(time.mul(0.9))).mul(0.5)), sin(screenUV.x.mul(8).sub(time.mul(1.1)))).mul(u.wobble).mul(0.011).mul(edge.mul(0.75).add(0.25));
    const at = screenUV.add(wave).toVar(), blur = u.edges.mul(edge).mul(0.026).add(u.haze.mul(0.009).mul(edge.mul(0.7).add(0.3))).toVar(), ghost = apart.mul(u.double).mul(edge.mul(0.55).add(0.45)).toVar();
    const sum = vec3(0).toVar(), weight = vec3(0).toVar();
    for (let i = 0; i < TAPS; i++) {
      const a = i * 2.39996, d = Math.sqrt((i + 0.5) / TAPS), t = (i + 0.5) / TAPS * 2 - 1, eye = i % 2 ? 1 : -1;
      const p = at.add(vec2(float(Math.cos(a) * d).div(aspect), Math.sin(a) * d).mul(blur)).add(ghost.mul(eye)).add(turn.mul(t)).add(c.mul(u.fringe.mul(0.03 * t)));
      const w = u.fringe.greaterThan(0).select(vec3(1 + t * 0.85, 1.3 - Math.abs(t) * 0.6, 1 - t * 0.85), vec3(1)); sum.addAssign(room.sample(p.clamp(0.001, 0.999)).rgb.mul(w)); weight.addAssign(w);
    }
    const seen = sum.div(weight), grey = seen.dot(vec3(0.3, 0.59, 0.11));
    const drunk = mix(vec3(grey), seen, color).mul(float(1).sub(u.tunnel.mul(smoothstep(0.35, 1, r)).mul(0.85))).toVar(); if (!withClear) return vec4(drunk, 1);
    // Laid over the top where it was, unbent and unblurred, and hidden only by what is really in front of it
    const near = crispDepth.sample(screenUV).r.toVar(); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) near.assign(near.min(crispDepth.sample(screenUV.add(texel.mul(vec2(x, y)))).r));
    const c2 = crisp.sample(screenUV), open = roomDepth.sample(screenUV).r.add(0.00002).greaterThanEqual(near).select(float(1), float(0));
    return vec4(drunk.mul(float(1).sub(c2.a.mul(open))).add(c2.rgb.mul(open)), 1);
  })();
  const pipeline = new THREE.RenderPipeline(renderer, see(false)), both = new THREE.RenderPipeline(renderer, see(true));
  let level = 0, clock = 0, last = null, surge = 0; const vx = { x: 0, y: 0 };
  return {
    u, sober: false, get surge() { return surge; },
    // amount: 0 turns everything off (Steady HUD), 1 is the full experience
    look(ineb, amount, yaw, pitch, dt) {
      level += (ineb - level) * Math.min(1, dt * 1.5); clock += dt; time.value = clock; aspect.value = camera.aspect;
      const k = ([a, b]) => Math.max(0, Math.min(1, (level - a) / (b - a)));
      // Every so often the whole room comes at you, and then lets go
      const beat = Math.max(0, Math.sin(clock * 0.62) + Math.sin(clock * 0.37 + 1) - 0.95); surge = Math.min(1, beat) * k([60, 90]); const more = 1 + surge * 0.9;
      for (const n in STAGES) u[n].value = k(STAGES[n]) * amount * (n === 'tunnel' || n === 'fringe' ? 1 + surge * 0.5 : more);
      apart.value.set((0.013 + 0.015 * (0.5 + 0.5 * Math.sin(clock * 0.7))), 0.009 * Math.sin(clock * 0.43)); color.value = 1 + 0.45 * k([30, 90]) * amount;
      const dy = last ? Math.atan2(Math.sin(yaw - last.yaw), Math.cos(yaw - last.yaw)) : 0, dp = last ? pitch - last.pitch : 0; last = { yaw, pitch }; const f = Math.min(1, dt * 9), s = 0.055 / Math.max(dt, 0.004) * u.smear.value;
      vx.x += (Math.max(-0.07, Math.min(0.07, dy * s)) - vx.x) * f; vx.y += (Math.max(-0.05, Math.min(0.05, dp * s)) - vx.y) * f; turn.value.set(vx.x, vx.y);
    },
    render() { if (this.sober) { const s = renderer.getDrawingBufferSize(new THREE.Vector2()); texel.value.set(1 / s.x, 1 / s.y); both.render(); } else pipeline.render(); },
  };
}
