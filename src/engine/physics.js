// Rapier 物理世界：靜態碰撞、剛體、射線查詢。所有單位為公尺、公斤、秒。
import RAPIER from 'rapier';
import * as THREE from 'three';

export const GROUP = { WORLD: 1, PLAYER: 2, PROP: 4, SENSOR: 8, NPC: 16, DOOR: 32 };
const groups = (member, filter) => ((member & 0xffff) << 16) | (filter & 0xffff);
const ALL = 0xffff;
export const STEP = 1 / 60;

export async function makePhysics() {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = STEP;
  const info = new Map();      // collider.handle → {surface, target, zone, node}
  const dynamics = new Set();  // {body, obj, onHit}
  const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpM = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1);
  const rot = q => ({ x: q.x, y: q.y, z: q.z, w: q.w });
  const events = new RAPIER.EventQueue(true);

  function register(collider, meta) { info.set(collider.handle, meta || {}); return collider; }
  const api = {
    RAPIER, world, info, dynamics, GROUP,
    /** 固定不動的盒子。center/half 為公尺；quat 選填 */
    box(center, half, quat, meta = {}) {
      const d = RAPIER.ColliderDesc.cuboid(Math.max(half[0], .005), Math.max(half[1], .005), Math.max(half[2], .005))
        .setTranslation(center[0], center[1], center[2]).setFriction(.8).setCollisionGroups(groups(meta.group || GROUP.WORLD, ALL));
      if (quat) d.setRotation(rot(quat));
      return register(world.createCollider(d), meta);
    },
    trimesh(positions, indices, meta = {}) { return register(world.createCollider(RAPIER.ColliderDesc.trimesh(positions, indices).setCollisionGroups(groups(GROUP.WORLD, ALL))), meta); },
    /** 可動剛體。kind: 'kinematic' | 'dynamic' */
    body(kind, obj, { mass, ccd, damping = [.2, .6] } = {}) {
      obj.updateWorldMatrix(true, false); obj.matrixWorld.decompose(tmpV, tmpQ, new THREE.Vector3());
      const d = (kind === 'dynamic' ? RAPIER.RigidBodyDesc.dynamic() : RAPIER.RigidBodyDesc.kinematicPositionBased())
        .setTranslation(tmpV.x, tmpV.y, tmpV.z).setRotation(rot(tmpQ)).setLinearDamping(damping[0]).setAngularDamping(damping[1]);
      if (ccd) d.setCcdEnabled(true);
      const b = world.createRigidBody(d);
      if (kind === 'dynamic') { const rec = { body: b, obj, mass, lastV: 0 }; dynamics.add(rec); b.userData = rec; }
      return b;
    },
    /** 掛在剛體上的碰撞盒，座標為剛體局部座標 */
    attach(body, center, half, quat, meta = {}, { sensor = false, density = 300, friction = .7, restitution = .15, shape = 'box' } = {}) {
      const h = half.map(v => Math.max(v, .005));
      const d = (shape === 'cyl' ? RAPIER.ColliderDesc.cylinder(h[1], h[0]) : shape === 'ball' ? RAPIER.ColliderDesc.ball(h[0]) : RAPIER.ColliderDesc.cuboid(h[0], h[1], h[2]))
        .setTranslation(center[0], center[1], center[2]).setFriction(friction).setRestitution(restitution).setDensity(density)
        .setSensor(sensor).setCollisionGroups(groups(meta.group || (sensor ? GROUP.SENSOR : GROUP.DOOR), ALL));
      if (quat) d.setRotation(rot(quat));
      if (!sensor) d.setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(12);
      return register(world.createCollider(d, body), meta);
    },
    sensor(center, half, quat, meta = {}) {
      const d = RAPIER.ColliderDesc.cuboid(Math.max(half[0], .01), Math.max(half[1], .01), Math.max(half[2], .01)).setTranslation(...center).setSensor(true).setCollisionGroups(groups(GROUP.SENSOR, ALL));
      if (quat) d.setRotation(rot(quat));
      return register(world.createCollider(d), meta);
    },
    /** 讓 kinematic 剛體跟上 Object3D 的世界矩陣 */
    sync(body, obj, teleport = false) {
      obj.updateWorldMatrix(true, false); tmpM.copy(obj.matrixWorld).decompose(tmpV, tmpQ, one); one.set(1, 1, 1);
      if (teleport) { body.setTranslation(tmpV, true); body.setRotation(rot(tmpQ), true); }
      else { body.setNextKinematicTranslation(tmpV); body.setNextKinematicRotation(rot(tmpQ)); }
    },
    removeCollider(c) { if (!c) return; info.delete(c.handle); world.removeCollider(c, true); },
    removeBody(b) { if (!b) return; for (let i = 0; i < b.numColliders(); i++) info.delete(b.collider(i).handle); if (b.userData) dynamics.delete(b.userData); world.removeRigidBody(b); },
    enable(c, on) { c.setEnabled(on); },
    /** 射線。mask 預設：世界＋門＋可動物＋NPC（不含感應區與玩家）。回傳 {point, normal, dist, collider, meta} 或 null */
    ray(origin, dir, max = 50, { mask = GROUP.WORLD | GROUP.DOOR | GROUP.PROP | GROUP.NPC, sensors = false, ignore, predicate } = {}) {
      const r = new RAPIER.Ray(origin, dir);
      const hit = world.castRayAndGetNormal(r, max, true, sensors ? undefined : RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, groups(ALL, mask), undefined, undefined, c => c !== ignore && (!predicate || predicate(info.get(c.handle) || {}, c)));
      if (!hit) return null;
      const t = hit.timeOfImpact;
      return { dist: t, point: new THREE.Vector3(origin.x + dir.x * t, origin.y + dir.y * t, origin.z + dir.z * t), normal: new THREE.Vector3(hit.normal.x, hit.normal.y, hit.normal.z), collider: hit.collider, meta: info.get(hit.collider.handle) || {} };
    },
    /** a 到 b 之間是否被擋住（視線判定） */
    blocked(a, b, { mask = GROUP.WORLD | GROUP.DOOR, slack = .05, predicate } = {}) {
      const d = new THREE.Vector3().subVectors(b, a), len = d.length(); if (len < .001) return null; d.divideScalar(len);
      return api.ray(a, d, len - slack, { mask, predicate });
    },
    capsuleFree(p, height, radius, ignoreBody) {
      const half = Math.max(.01, height / 2 - radius);
      let free = true;
      world.intersectionsWithShape({ x: p.x, y: p.y + height / 2, z: p.z }, { x: 0, y: 0, z: 0, w: 1 }, new RAPIER.Capsule(half, radius * .92), () => { free = false; return false; }, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, groups(ALL, GROUP.WORLD | GROUP.DOOR), undefined, ignoreBody);
      return free;
    },
    groups, events, hits: [],
    step() {
      world.step(events);
      api.hits.length = 0;
      events.drainContactForceEvents(e => { const c = world.getCollider(e.collider1()), d = world.getCollider(e.collider2()); const b = [c, d].find(x => x?.parent()?.userData?.obj); if (b) api.hits.push({ rec: b.parent().userData, force: e.maxForceMagnitude(), other: info.get((b === c ? d : c)?.handle) || {} }); });
    },
    /** 把剛體位置寫回 Object3D（只處理醒著的） */
    writeBack() {
      for (const rec of dynamics) {
        if (rec.body.isSleeping() && !rec.moving) continue;
        rec.moving = !rec.body.isSleeping();
        const p = rec.body.translation(), q = rec.body.rotation(), o = rec.obj;
        if (o.parent) { o.parent.updateWorldMatrix(true, false); tmpM.compose(tmpV.set(p.x, p.y, p.z), tmpQ.set(q.x, q.y, q.z, q.w), one.set(1, 1, 1)); tmpM.premultiply(o.parent.matrixWorld.clone().invert()); tmpM.decompose(o.position, o.quaternion, o.scale); }
        if (p.y < -30) { rec.body.setTranslation({ x: rec.home?.x ?? 0, y: (rec.home?.y ?? 1) + .3, z: rec.home?.z ?? 0 }, true); rec.body.setLinvel({ x: 0, y: 0, z: 0 }, true); }
      }
    },
  };
  return api;
}
