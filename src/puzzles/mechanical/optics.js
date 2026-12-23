// 鏡廳光路：平面上的反射追跡（x–z 平面，角度 θ 的方向為 (cosθ, sinθ)）。不依賴繪圖，方便離線驗算。
const R = Math.PI / 180, EPS = 1e-4;
/** 鏡：{x, z, n(法線角度°), w(半寬), kind:'mirror'|'splitter'}；障礙：{x, z, r}；受光器：{x, z, r, n(開口朝向°), acc(可接受偏角°)}；box:[x0,z0,x1,z1] 牆 */
export function trace({ lamp, mirrors, discs = [], targets = [], box }, max = 26) {
  const segs = [], hit = {}, queue = [{ x: lamp.x, z: lamp.z, dx: Math.cos(lamp.a * R), dz: Math.sin(lamp.a * R), p: 1, from: null }];
  while (queue.length && segs.length < max) {
    const q = queue.shift(); let t = 60, end = null;
    if (box) { const tx = q.dx > EPS ? (box[2] - q.x) / q.dx : q.dx < -EPS ? (box[0] - q.x) / q.dx : 1e9, tz = q.dz > EPS ? (box[3] - q.z) / q.dz : q.dz < -EPS ? (box[1] - q.z) / q.dz : 1e9; t = Math.min(tx, tz); end = { wall: true }; }
    for (const m of mirrors) { if (m === q.from) continue; const nx = Math.cos(m.n * R), nz = Math.sin(m.n * R), dn = q.dx * nx + q.dz * nz; if (Math.abs(dn) < .02) continue; const k = ((m.x - q.x) * nx + (m.z - q.z) * nz) / dn; if (k < EPS || k >= t) continue; const hx = q.x + q.dx * k - m.x, hz = q.z + q.dz * k - m.z; if (Math.abs(-hx * nz + hz * nx) > m.w) continue; t = k; end = { m, dn, nx, nz }; }
    for (const [list, key] of [[discs, 'disc'], [targets, 'target']]) for (const d of list) { const ox = d.x - q.x, oz = d.z - q.z, b = ox * q.dx + oz * q.dz, c = ox * ox + oz * oz - d.r * d.r, D = b * b - c; if (D <= 0 || c < 0) continue; const k = b - Math.sqrt(D); if (k > EPS && k < t) { t = k; end = { [key]: d }; } }
    const x = q.x + q.dx * t, z = q.z + q.dz * t; segs.push({ ax: q.x, az: q.z, bx: x, bz: z, p: q.p, end });
    if (end?.target) { const d = end.target; if (-(q.dx * Math.cos(d.n * R) + q.dz * Math.sin(d.n * R)) > Math.cos(d.acc * R)) hit[d.id] = (hit[d.id] || 0) + q.p; }
    if (end?.m) { const { m, dn, nx, nz } = end, split = m.kind === 'splitter'; if (split) queue.push({ x, z, dx: q.dx, dz: q.dz, p: q.p * .48, from: m }); if (dn < 0 || split) { const p = q.p * (split ? .48 : .97); if (p > .06) queue.push({ x, z, dx: q.dx - 2 * dn * nx, dz: q.dz - 2 * dn * nz, p, from: m }); } }
  }
  return { segs, hit };
}
