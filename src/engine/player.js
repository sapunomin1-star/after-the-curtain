// 第一人稱控制器：膠囊碰撞、重力、蹲下、奔跑、翻越、鏡頭晃動與腳步聲。
import * as THREE from 'three';
import { G, clamp, damp, lerp, smooth } from '../core/g.js';
import { STEP, GROUP } from './physics.js';

const R = .27, STAND = 1.72, CROUCH = .92, EYE = 1.6, EYE_C = .7;
const SNAP = .34;
const SPEED = { walk: 2.5, run: 4.7, crouch: 1.25 };

export function makePlayer(camera) {
  const { physics } = G, { world, RAPIER } = physics;
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, 1, 0)); body.isPlayer = true; physics.player = body;
  let half = STAND / 2 - R;
  const collider = world.createCollider(RAPIER.ColliderDesc.capsule(half, R).setCollisionGroups(physics.groups(GROUP.PLAYER, 0xffff)).setFriction(0), body);
  physics.info.set(collider.handle, { player: true });
  const kcc = world.createCharacterController(.015);
  kcc.enableAutostep(.36, .12, false); kcc.enableSnapToGround(.32); kcc.setMaxSlopeClimbAngle(50 * Math.PI / 180); kcc.setMinSlopeSlideAngle(60 * Math.PI / 180);
  kcc.setApplyImpulsesToDynamicBodies(true); kcc.setCharacterMass(55);
  const filter = physics.groups(GROUP.PLAYER, GROUP.WORLD | GROUP.DOOR | GROUP.PROP | GROUP.NPC);

  const p = {
    ready: true, collider, body,
    pos: new THREE.Vector3(0, 0, 0),         // 腳底位置（物理）
    prev: new THREE.Vector3(), view: new THREE.Vector3(),
    vel: new THREE.Vector3(), yaw: 0, pitch: 0, syaw: 0, spitch: 0,
    height: STAND, crouching: false, crouchWish: false, grounded: true, running: false, speed: 0,
    eye: EYE, bobT: 0, bob: 0, dip: 0, sway: 0, acc: 0, stride: 0, surface: 'wood',
    control: true, seat: null, tween: null, look: null, noise: 0, extraFov: 0, zoom: 1, shake: 0,
    forward: new THREE.Vector3(), ray: { origin: new THREE.Vector3(), dir: new THREE.Vector3() },
  };
  const setCollider = h => { p.height = h; half = Math.max(.02, h / 2 - R); collider.setHalfHeight(half); };
  p.teleport = (x, y, z, yaw = p.yaw, pitch = 0) => {
    p.pos.set(x, y, z); p.prev.copy(p.pos); p.vel.set(0, 0, 0); p.yaw = p.syaw = yaw; p.pitch = p.spitch = pitch; p.tween = null; p.seat = null;
    body.setTranslation({ x, y: y + p.height / 2, z }, true); body.setNextKinematicTranslation({ x, y: y + p.height / 2, z });
    p.view.copy(p.pos); applyCamera(0);
  };
  p.serialize = () => ({ p: p.pos.toArray().map(v => +v.toFixed(3)), yaw: +p.yaw.toFixed(3), pitch: +p.pitch.toFixed(3), crouch: p.crouching });
  p.restore = d => { if (d.crouch) { p.crouching = p.crouchWish = true; setCollider(CROUCH); p.eye = EYE_C; } else { p.crouching = p.crouchWish = false; setCollider(STAND); p.eye = EYE; } p.teleport(...d.p, d.yaw, d.pitch); };
  p.eyePos = () => new THREE.Vector3(p.view.x, p.view.y + p.eye, p.view.z);
  p.dir = () => new THREE.Vector3(-Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw) * Math.cos(p.pitch));
  p.sit = (x, y, z, yaw, limit = 1.2) => { p.teleport(x, y, z, yaw, 0); p.seat = { yaw, limit, eye: 1.12 }; };
  p.stand = (x, y, z) => { const s = p.seat; p.seat = null; if (x !== undefined) p.teleport(x, y, z, p.yaw, p.pitch); return s; };
  /** 平滑看向某點（劇情用） */
  p.lookAt = (v, time = .8) => { const e = p.eyePos(), dx = v.x - e.x, dy = v.y - e.y, dz = v.z - e.z; const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz)); let d = (yaw - p.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; p.look = { t: 0, time, y0: p.yaw, y1: p.yaw + d, p0: p.pitch, p1: clamp(pitch, -1.4, 1.4) }; };
  /** 沿路徑移動（梯子、翻越）。points: Vector3[] */
  p.moveAlong = (points, time, done) => { p.tween = { points: [p.pos.clone(), ...points], t: 0, time, done }; p.vel.set(0, 0, 0); };

  p.tryStand = () => { if (physics.capsuleFree({ x: p.pos.x, y: p.pos.y + .05, z: p.pos.z }, STAND - .05, R, body)) { p.crouching = false; setCollider(STAND); body.setTranslation({ x: p.pos.x, y: p.pos.y + STAND / 2, z: p.pos.z }, true); return true; } return false; };
  p.setCrouch = on => { p.crouchWish = on; if (on && !p.crouching) { p.crouching = true; setCollider(CROUCH); body.setTranslation({ x: p.pos.x, y: p.pos.y + CROUCH / 2, z: p.pos.z }, true); G.audio?.cloth?.(); } else if (!on && p.crouching) p.tryStand(); };

  function tryMantle() {
    const f = new THREE.Vector3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw));
    const o = p.pos.clone();
    let best = null;
    for (const d of [.5, .7, .9]) {
      const top = physics.ray({ x: o.x + f.x * d, y: o.y + 1.5, z: o.z + f.z * d }, { x: 0, y: -1, z: 0 }, 1.45, { mask: GROUP.WORLD | GROUP.DOOR | GROUP.PROP });
      if (!top || top.normal.y < .8 || top.dist < .06) continue;
      const h = top.point.y - o.y;
      if (h < .28 || h > 1.36) continue;
      const head = physics.ray({ x: o.x, y: top.point.y + .35, z: o.z }, f, d + R, { mask: GROUP.WORLD | GROUP.DOOR });
      if (head) continue;
      const target = new THREE.Vector3(o.x + f.x * (d + .12), top.point.y + .02, o.z + f.z * (d + .12));
      const stand = physics.capsuleFree(target, STAND, R, body), duck = stand || physics.capsuleFree(target, CROUCH, R, body);
      if (!duck) continue;
      best = { target, h, duck: !stand }; break;
    }
    if (!best) return false;
    if (best.duck) p.setCrouch(true);
    const mid = new THREE.Vector3(o.x + f.x * .12, best.target.y + .06, o.z + f.z * .12);
    p.moveAlong([mid, best.target], .26 + best.h * .3); p.dip = -.05; G.audio?.sfx?.('climb', { vol: .6 }); G.bus.emit('mantle', best);
    return true;
  }
  G.bus.on('press:jump', () => {
    if (!p.control || p.seat || p.tween || !G.input.active()) return;
    if (p.crouching && !tryMantle()) { p.crouchWish = false; p.tryStand(); return; }
    if (p.tween) return;
    if (p.grounded && !tryMantle()) { p.vel.y = 3.1; p.grounded = false; p.jumped = true; }
  });
  let crouchDown = 0;
  G.bus.on('press:crouch', () => { if (!p.control || p.seat || !G.input.active()) return; crouchDown = performance.now(); if (G.state.prefs.crouchToggle && p.crouchWish) { p.setCrouch(false); crouchDown = 0; } else p.setCrouch(true); });
  G.bus.on('release:crouch', () => { if (!crouchDown) return; const held = performance.now() - crouchDown; crouchDown = 0; if (!G.state.prefs.crouchToggle || held > 350) p.setCrouch(false); });

  function fixed(dt) {
    p.prev.copy(p.pos);
    if (p.tween) {
      const w = p.tween; w.t = Math.min(1, w.t + dt / w.time);
      const n = w.points.length - 1, s = smooth(w.t) * n, i = Math.min(n - 1, Math.floor(s));
      p.pos.lerpVectors(w.points[i], w.points[i + 1], s - i);
      body.setNextKinematicTranslation({ x: p.pos.x, y: p.pos.y + p.height / 2, z: p.pos.z });
      if (w.t >= 1) { p.tween = null; p.prev.copy(p.pos); w.done?.(); }
      return;
    }
    if (p.seat) return;
    const inp = G.input, on = p.control;
    let mx = 0, mz = 0;
    if (on) { mx = (inp.is('right') ? 1 : 0) - (inp.is('left') ? 1 : 0) + (inp.ax || 0); mz = (inp.is('back') ? 1 : 0) - (inp.is('forward') ? 1 : 0) + (inp.az || 0); }
    if (p.auto) { mx = p.auto.x; mz = p.auto.z; }       // 測試用自動行走（世界座標）
    const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
    p.running = !!(on && len && inp.is('run') && !p.crouching && mz <= .1) || !!p.auto?.run;
    if (!p.crouchWish && p.crouching) p.tryStand();
    let sp = p.crouching ? SPEED.crouch : p.running ? SPEED.run : SPEED.walk;
    if (mz > .1 && !p.auto) sp *= .8;
    if (G.interact?.carrying) sp *= .8;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    let wx = p.auto ? mx * sp : (mx * c + mz * s) * sp, wz = p.auto ? mz * sp : (-mx * s + mz * c) * sp;
    if (p.give) { if (!len) { wx = p.give.x * .9; wz = p.give.z * .9; } p.give = null; }       // 站太近時，順著打開的門扇退一步
    const k = p.grounded ? (len ? 11 : 14) : 2.2;
    p.vel.x = damp(p.vel.x, wx, k, dt); p.vel.z = damp(p.vel.z, wz, k, dt);
    p.vel.y = p.grounded && p.vel.y <= 0 ? -.12 : p.vel.y - 9.81 * dt;       // 只輕輕貼地；壓太重會在斜坡上抵消前進（蹲著上樓像卡住），下樓靠 snapToGround
    if (p.vel.y > 0) kcc.disableSnapToGround(); else kcc.enableSnapToGround(.32);
    kcc.computeColliderMovement(collider, { x: p.vel.x * dt, y: p.vel.y * dt, z: p.vel.z * dt }, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, filter);
    const m = kcc.computedMovement(), was = p.grounded, fall = p.vel.y;
    p.grounded = kcc.computedGrounded();
    if (Math.abs(m.y) < 1e-5 && p.vel.y > .5 && !p.grounded) p.vel.y = 0;      // 頭頂撞到
    p.pos.x += m.x; p.pos.y += m.y; p.pos.z += m.z;
    // 跑過樓梯頂端的稜線時會騰空一步，之後引擎就不再吸附地面：剛離地的這一步自己往下貼一次，底下沒有地面才算真的墜落
    if (was && !p.grounded && p.vel.y <= 0) { collider.setTranslation({ x: p.pos.x, y: p.pos.y + p.height / 2, z: p.pos.z }); kcc.computeColliderMovement(collider, { x: 0, y: -SNAP, z: 0 }, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, filter); const dy = kcc.computedMovement().y; if (kcc.computedGrounded() && dy > -SNAP + .01) { p.pos.y += dy; p.grounded = true; p.vel.y = -.12; } }
    const realV = Math.hypot(m.x, m.z) / dt;
    p.speed = damp(p.speed, realV, 12, dt);
    body.setNextKinematicTranslation({ x: p.pos.x, y: p.pos.y + p.height / 2, z: p.pos.z });
    if (p.grounded && !was && fall < -3.2) { p.dip = clamp(fall * .016, -.2, 0); G.audio?.footstep?.(p.surface, 1.2, p.pos); if (p.jumped) p.jumped = false; }
    // 腳步
    if (p.grounded && realV > .3) {
      p.stride += realV * dt; const gait = p.running ? 1.12 : p.crouching ? .62 : .74;
      p.bobT += realV * dt / gait * Math.PI;
      if (p.stride > gait) {
        p.stride = 0; G.state.S.stats.steps++;
        const g = physics.ray({ x: p.pos.x, y: p.pos.y + .3, z: p.pos.z }, { x: 0, y: -1, z: 0 }, .8, { mask: GROUP.WORLD | GROUP.DOOR });
        p.surface = g?.meta.surface || G.world?.current?.surface || 'wood';
        const vol = p.running ? 1 : p.crouching ? .16 : .5;
        p.noise = Math.max(p.noise, p.running ? 9 : p.crouching ? 1.2 : 4);       // 腳步聲可被 NPC 聽見的半徑
        G.audio?.footstep?.(p.surface, vol, p.pos); G.bus.emit('footstep', { surface: p.surface, vol });
      }
    } else p.stride *= .9;
    p.noise = Math.max(0, p.noise - dt * 8);
    if (p.pos.y < -25) { const z = G.world?.safe || [0, 0, -9]; p.teleport(z[0], z[1], z[2]); }
  }

  function applyCamera(dt) {
    const pr = G.state.prefs, amt = pr.reduced ? 0 : pr.bob;
    const moving = p.grounded && !p.seat && !p.tween ? clamp(p.speed / SPEED.walk, 0, 1.5) : 0;
    p.bob = damp(p.bob, moving, 8, dt);
    const by = Math.sin(p.bobT * 2) * .021 * p.bob * amt, bx = Math.cos(p.bobT) * .017 * p.bob * amt;
    p.dip = damp(p.dip, 0, 9, dt); p.shake = damp(p.shake, 0, 4, dt);
    const targetEye = p.seat ? p.seat.eye : p.crouching ? EYE_C : EYE;
    p.eye = damp(p.eye, targetEye, 11, dt);
    const s = Math.sin(p.syaw), c = Math.cos(p.syaw), sh = p.shake * (pr.reduced ? 0 : 1);
    camera.position.set(p.view.x + bx * c, p.view.y + p.eye + by + p.dip, p.view.z - bx * s);
    camera.rotation.set(p.spitch + (Math.random() - .5) * sh * .02, p.syaw + (Math.random() - .5) * sh * .02, -bx * .16 * amt, 'YXZ');
    const fov = (pr.fov + (p.running && p.speed > 3.4 && amt ? 4 : 0)) / p.zoom + p.extraFov;
    if (Math.abs(camera.fov - fov) > .02) { camera.fov = damp(camera.fov, fov, 10, dt || 1); camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
    camera.getWorldPosition(p.ray.origin); camera.getWorldDirection(p.ray.dir); p.forward.copy(p.ray.dir);
  }
  /** 每影格呼叫：處理視角、固定步長物理、插值 */
  p.update = dt => {
    const pr = G.state.prefs, [dx, dy] = G.input.take();
    if (p.look) { const L = p.look; L.t = Math.min(1, L.t + dt / L.time); const e = smooth(L.t); p.yaw = lerp(L.y0, L.y1, e); p.pitch = lerp(L.p0, L.p1, e); if (L.t >= 1) p.look = null; }
    else if (!G.ui?.blocking() && !G.interact?.captureLook) {
      const k = .0021 * pr.sensitivity / p.zoom;
      p.yaw -= dx * k; p.pitch = clamp(p.pitch - dy * k * (pr.invertY ? -1 : 1), -1.5, 1.5);
      if (p.seat) { let d = (p.yaw - p.seat.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; d = clamp(d, -p.seat.limit, p.seat.limit); p.yaw = p.seat.yaw + d; }
    } else if (G.interact?.captureLook) G.interact.captureLook(dx, dy);
    const sm = pr.smoothing <= .01 ? 1e4 : lerp(60, 13, pr.smoothing);
    p.syaw = damp(p.syaw, p.yaw, sm, dt); p.spitch = damp(p.spitch, p.pitch, sm, dt);
    p.acc = Math.min(p.acc + dt, STEP * 8);
    while (p.acc >= STEP) { p.acc -= STEP; G.bus.emit('fixed', STEP); fixed(STEP); physics.step(); G.bus.emit('hits', physics.hits); }
    p.view.lerpVectors(p.prev, p.pos, p.acc / STEP);
    applyCamera(dt);
  };
  p.applyCamera = applyCamera;
  return p;
}
