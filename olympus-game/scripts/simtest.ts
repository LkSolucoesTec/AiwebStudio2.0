/* Headless physics smoke test (not shipped). */
import { buildWorld, groundInfo } from '../src/game/world';
import { resolveContent } from '../src/game/content';
import { car, events, stepCar, resetCar } from '../src/game/carSim';
import { terrainHeight } from '../src/game/terrain';
import { PAD_RADIUS, DWELL_TIME } from '../src/game/layout';

const content = resolveContent(undefined);
const t0 = Date.now();
const world = buildWorld(content);
console.log('world built in', Date.now() - t0, 'ms');
console.log({
  houses: world.houses.length,
  trees: world.trees.length,
  columns: world.columns.length,
  knockables: world.knockables.length,
  garages: world.garages.length,
  obbs: world.obbs.length,
  circles: world.circles.length,
});
console.log('start h', terrainHeight(0, 62).toFixed(2), 'temple', world.templeY.toFixed(2), 'lagoon', terrainHeight(38, -16).toFixed(2), 'lagoon edge', terrainHeight(46, -16).toFixed(2));
for (const g of world.garages) console.log(' garage', g.id.padEnd(12), 'baseY', g.baseY.toFixed(2), 'terrain', terrainHeight(g.x, g.z).toFixed(2));
for (const r of world.ramps) {
  const gx = r.x + r.dirX * (r.length - 0.1);
  const gz = r.z + r.dirZ * (r.length - 0.1);
  console.log(' ramp', r.id.padEnd(7), 'base', r.baseY.toFixed(2), 'top', groundInfo(gx, gz).h.toFixed(2), 'terrain+12 after', terrainHeight(r.x + r.dirX * (r.length + 12), r.z + r.dirZ * (r.length + 12)).toFixed(2));
}
for (const g of world.garages) {
  let minD = 1e9;
  for (const h of world.houses) minD = Math.min(minD, Math.hypot(h.x - g.x, h.z - g.z));
  if (minD < 11) console.log(' !! house too close to garage', g.id, minD.toFixed(1));
}

const input = { throttle: 0, steer: 0, drift: false, boost: false, lastInputAt: 0, resetRequested: false };
const dt = 1 / 60;

function place(x: number, z: number, yaw: number) {
  Object.assign(car, { x, z, y: Math.max(terrainHeight(x, z), -0.9), yaw, vx: 0, vz: 0, vy: 0, vF: 0, vR: 0, prevVF: 0, grounded: true, ramp: null, slopeVy: 0, drifting: false, airTime: 0, inWater: false, wasInWater: false });
}

function nearby(x: number, z: number, r: number) {
  const out: string[] = [];
  for (const o of world.obbs) if (Math.hypot(o.x - x, o.z - z) < r) out.push(`obb(${o.x.toFixed(1)},${o.z.toFixed(1)} hw${o.hw} hd${o.hd})`);
  for (const c of world.circles) if (Math.hypot(c.x - x, c.z - z) < r) out.push(`circle(${c.x.toFixed(1)},${c.z.toFixed(1)} r${c.r})`);
  return out.join(' ');
}

function driveTo(tx: number, tz: number, maxSeconds: number, opts: { boost?: boolean; park?: boolean } = {}) {
  let t = 0;
  let dwell = 0;
  let air = 0;
  let maxAir = 0;
  let maxSpeed = 0;
  let crashes = 0;
  let stuckT = 0;
  let reversing = 0;
  let episodes = 0;
  let detour = 0;
  let detourSign = 1;
  const log: string[] = [];
  while (t < maxSeconds) {
    const s = car;
    let dx = tx - s.x;
    let dz = tz - s.z;
    if (detour > 0) {
      detour -= dt;
      const d = Math.hypot(dx, dz);
      const px = -dz / d;
      const pz = dx / d;
      dx += px * 14 * detourSign;
      dz += pz * 14 * detourSign;
    }
    const d = Math.hypot(dx, dz);
    const dReal = Math.hypot(tx - s.x, tz - s.z);
    let diff = Math.atan2(dx, dz) - s.yaw;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    input.steer = Math.max(-1, Math.min(1, diff * 2.5));
    input.boost = !!opts.boost && d > 30 && Math.abs(diff) < 0.2 && detour <= 0;
    if (reversing > 0) {
      reversing -= dt;
      input.throttle = -1;
      input.steer = -input.steer * 0.6;
    } else {
      input.throttle = d < 16 ? (s.speed > 5 ? -1 : 0.3) : 1;
      if (dReal < 6) input.throttle = s.speed > 3 ? -1 : 0;
    }
    events.land = 0;
    events.crash = 0;
    stepCar(dt, world, input);
    if (!Number.isFinite(s.x) || !Number.isFinite(s.y) || !Number.isFinite(s.z)) throw new Error('NaN in car state');
    if (events.crash > 0) crashes++;
    if (events.land > 0) log.push(`land(${s.x.toFixed(1)},${s.z.toFixed(1)}) impact ${events.land.toFixed(1)} air ${events.airTime.toFixed(2)}`);
    if (!s.grounded) {
      air += dt;
      maxAir = Math.max(maxAir, s.airTime);
    }
    maxSpeed = Math.max(maxSpeed, s.speed);
    if (s.speed < 0.8 && dReal > PAD_RADIUS && reversing <= 0) {
      stuckT += dt;
      if (stuckT > 1.2) {
        stuckT = 0;
        reversing = 1.5;
        episodes++;
        detourSign = -detourSign;
        if (episodes % 3 === 0) detour = 2.5;
        if (episodes < 4) log.push(`stuck@(${s.x.toFixed(1)},${s.z.toFixed(1)}) [${nearby(s.x, s.z, 5)}] rev`);
      }
    } else stuckT = 0;
    if (opts.park) {
      if (dReal < PAD_RADIUS && s.speed < 3) dwell += dt;
      else dwell = 0;
      if (dwell >= DWELL_TIME) return { ok: true, t: +t.toFixed(1), crashes, episodes, air: +air.toFixed(2), maxAir: +maxAir.toFixed(2), maxSpeed: +maxSpeed.toFixed(1), log };
    } else if (dReal < 4) {
      return { ok: true, t: +t.toFixed(1), crashes, episodes, air: +air.toFixed(2), maxAir: +maxAir.toFixed(2), maxSpeed: +maxSpeed.toFixed(1), log };
    }
    t += dt;
  }
  return { ok: false, t: +t.toFixed(1), crashes, episodes, air: +air.toFixed(2), maxAir: +maxAir.toFixed(2), maxSpeed: +maxSpeed.toFixed(1), pos: [+car.x.toFixed(1), +car.z.toFixed(1)], dist: +Math.hypot(tx - car.x, tz - car.z).toFixed(1), log };
}

console.log('\n=== Garage tour (autopilot, in order) ===');
resetCar(world);
for (const st of content.stations) {
  const g = world.garages.find((x) => x.id === st.id)!;
  const r = driveTo(g.x, g.z, 90, { park: true, boost: true });
  console.log('→', st.id.padEnd(12), r.ok ? 'PARKED' : 'FAILED', `t=${r.t}s crashes=${r.crashes} stuckEpisodes=${r.episodes} air=${r.air} maxAir=${r.maxAir} vmax=${r.maxSpeed}`, r.ok ? '' : `pos=${r.pos} dist=${r.dist}`, r.log.length ? '\n     ' + r.log.join('\n     ') : '');
}

console.log('\n=== Wedge probe: drive head-on into a house, then reverse ===');
{
  const h = world.houses[0];
  place(h.x, h.z + 9, Math.PI);
  for (let i = 0; i < 150; i++) {
    input.throttle = 1; input.steer = 0; input.drift = false; input.boost = false;
    stepCar(dt, world, input);
    if (i % 30 === 0) console.log(` fwd t=${(i * dt).toFixed(1)} pos=(${car.x.toFixed(2)},${car.z.toFixed(2)}) speed=${car.speed.toFixed(1)} yaw=${car.yaw.toFixed(2)}`);
  }
  for (let i = 0; i < 150; i++) {
    input.throttle = -1; input.steer = 0; input.drift = false; input.boost = false;
    stepCar(dt, world, input);
    if (i % 30 === 0) console.log(` rev t=${(i * dt).toFixed(1)} pos=(${car.x.toFixed(2)},${car.z.toFixed(2)}) speed=${car.speed.toFixed(1)} yaw=${car.yaw.toFixed(2)}`);
  }
}

console.log('\n=== Big jump (boost) ===');
place(8, -16, Math.PI / 2);
let r = driveTo(72, -16, 30, { boost: true });
console.log(JSON.stringify(r), 'end', car.x.toFixed(1), car.y.toFixed(2), 'inWater', car.inWater);
console.log('=== Big jump (no boost) ===');
place(16, -16, Math.PI / 2);
r = driveTo(72, -16, 30, {});
console.log(JSON.stringify(r), 'end', car.x.toFixed(1), car.y.toFixed(2), 'inWater', car.inWater);
console.log('=== Lagoon dip (slow, water) ===');
place(38, -4, Math.PI);
r = driveTo(38, -16, 20, {});
console.log(JSON.stringify(r), 'y', car.y.toFixed(2), 'inWater', car.inWater);

console.log('=== Chain ramps ===');
place(-58, -30, Math.PI / 2);
r = driveTo(-5, -30, 30, { boost: true });
console.log(JSON.stringify(r), 'end', car.x.toFixed(1));
console.log('=== Medium ramp ===');
place(-8, -26, Math.PI);
r = driveTo(-8, -75, 30, { boost: true });
console.log(JSON.stringify(r), 'end', car.x.toFixed(1), car.z.toFixed(1));
console.log('=== Small ramp ===');
place(2, 55, Math.PI / 2);
r = driveTo(40, 55, 20, {});
console.log(JSON.stringify(r));
console.log('=== Barrier ===');
place(70, 0, Math.PI / 2);
r = driveTo(140, 0, 10, { boost: true });
console.log('end r=', Math.hypot(car.x, car.z).toFixed(1), 'crashes', r.crashes);
console.log('=== Ramp side hit (should not teleport up) ===');
{
  const rp = world.ramps.find((x) => x.id === 'big')!;
  const mx = rp.x + rp.dirX * (rp.length * 0.8);
  const mz = rp.z + rp.dirZ * (rp.length * 0.8);
  place(mx, mz + 8, 0);
  for (let i = 0; i < 120; i++) {
    input.throttle = 1; input.steer = 0; input.drift = false; input.boost = false;
    stepCar(dt, world, input);
    if (i % 20 === 0) console.log(` t=${(i * dt).toFixed(1)} pos=(${car.x.toFixed(1)},${car.z.toFixed(1)}) y=${car.y.toFixed(2)} ground=${groundInfo(car.x, car.z).h.toFixed(2)}`);
  }
}
