import { clamp, damp, smoothstep, dist2 } from './utils';
import { getWorld, groundInfo, type WorldData, type Obb, type Circle, type RampInfo } from './world';
import { BARRIER_RADIUS } from './layout';
import type { InputState } from './input';

export const MAX_SPEED = 26;
export const BOOST_SPEED = 36;
const GRAVITY = 30;

export interface CarState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  vy: number;
  yaw: number;
  vF: number;
  vR: number;
  prevVF: number;
  steer: number;
  turnRate: number;
  speed: number;
  grounded: boolean;
  airTime: number;
  ramp: RampInfo | null;
  slopeVy: number;
  drifting: boolean;
  driftAmt: number;
  boostAmt: number;
  inWater: boolean;
  wasInWater: boolean;
  longAccel: number;
  pitch: number;
  roll: number;
  groundPitch: number;
  groundRoll: number;
  dynPitch: number;
  dynRoll: number;
  bounce: number;
  bounceVel: number;
  wheelAngle: number;
}

function createCar(x: number, z: number, y: number, yaw: number): CarState {
  return {
    x,
    y,
    z,
    vx: 0,
    vz: 0,
    vy: 0,
    yaw,
    vF: 0,
    vR: 0,
    prevVF: 0,
    steer: 0,
    turnRate: 0,
    speed: 0,
    grounded: true,
    airTime: 0,
    ramp: null,
    slopeVy: 0,
    drifting: false,
    driftAmt: 0,
    boostAmt: 0,
    inWater: false,
    wasInWater: false,
    longAccel: 0,
    pitch: 0,
    roll: 0,
    groundPitch: 0,
    groundRoll: 0,
    dynPitch: 0,
    dynRoll: 0,
    bounce: 0,
    bounceVel: 0,
    wheelAngle: 0,
  };
}

export const car: CarState = createCar(0, 0, 0, 0);

export const events = { land: 0, airTime: 0, crash: 0, driftStart: false, water: false };

/** Camera shake requests (consumed by the camera rig). */
export const shake = { amount: 0, add(n: number) { this.amount = Math.min(1.5, this.amount + n); } };
export const cameraSnap = { requested: true };

export function resetCar(world: WorldData) {
  const s = world.start;
  Object.assign(car, createCar(s.x, s.z, s.y, s.yaw));
}

function pushOutRampSide(s: CarState, r: RampInfo) {
  const dx = s.x - r.x;
  const dz = s.z - r.z;
  const across = dx * r.dirZ - dz * r.dirX;
  const side = across >= 0 ? 1 : -1;
  const target = side * (r.width / 2 + 0.7);
  const shift = target - across;
  s.x += r.dirZ * shift;
  s.z += -r.dirX * shift;
  const vr = s.vx * r.dirZ - s.vz * r.dirX;
  if (vr * side < 0) {
    s.vx -= r.dirZ * vr;
    s.z += 0;
    s.vz -= -r.dirX * vr;
    if (-vr * side > 6) events.crash = Math.max(events.crash, -vr * side);
  }
}

function yawKick(s: CarState, wx: number, wz: number, impact: number, isFront: boolean) {
  const sinY = Math.sin(s.yaw);
  const cosY = Math.cos(s.yaw);
  const lat = wx * cosY - wz * sinY;
  s.yaw += (isFront ? 1 : -1) * lat * Math.min(impact, 12) * 0.018;
}

function resolveObb(s: CarState, o: Obb, radius: number, isFront: boolean): number {
  const sinY = Math.sin(s.yaw);
  const cosY = Math.cos(s.yaw);
  const off = isFront ? 0.95 : -0.95;
  const cx = s.x + sinY * off;
  const cz = s.z + cosY * off;
  const dx = cx - o.x;
  const dz = cz - o.z;
  const lx = dx * o.cos - dz * o.sin;
  const lz = dx * o.sin + dz * o.cos;
  const qx = clamp(lx, -o.hw, o.hw);
  const qz = clamp(lz, -o.hd, o.hd);
  const px = lx - qx;
  const pz = lz - qz;
  const d2 = px * px + pz * pz;
  if (d2 >= radius * radius) return 0;
  let nx: number;
  let nz: number;
  let pen: number;
  if (d2 < 1e-6) {
    const ox = o.hw - Math.abs(lx);
    const oz = o.hd - Math.abs(lz);
    if (ox < oz) {
      nx = lx >= 0 ? 1 : -1;
      nz = 0;
      pen = ox + radius;
    } else {
      nx = 0;
      nz = lz >= 0 ? 1 : -1;
      pen = oz + radius;
    }
  } else {
    const d = Math.sqrt(d2);
    nx = px / d;
    nz = pz / d;
    pen = radius - d;
  }
  const wx = o.cos * nx + o.sin * nz;
  const wz = -o.sin * nx + o.cos * nz;
  s.x += wx * pen;
  s.z += wz * pen;
  const vn = s.vx * wx + s.vz * wz;
  let impact = 0;
  if (vn < 0) {
    s.vx -= wx * vn * 1.3;
    s.vz -= wz * vn * 1.3;
    impact = -vn;
    yawKick(s, wx, wz, impact, isFront);
  }
  return impact;
}

function resolveCircle(s: CarState, c: Circle, radius: number, isFront: boolean): number {
  const sinY = Math.sin(s.yaw);
  const cosY = Math.cos(s.yaw);
  const off = isFront ? 0.95 : -0.95;
  const cx = s.x + sinY * off;
  const cz = s.z + cosY * off;
  const dx = cx - c.x;
  const dz = cz - c.z;
  const rr = radius + c.r;
  const d2 = dx * dx + dz * dz;
  if (d2 >= rr * rr) return 0;
  const d = Math.sqrt(d2) || 1e-4;
  const nx = dx / d;
  const nz = dz / d;
  const pen = rr - d;
  s.x += nx * pen;
  s.z += nz * pen;
  const vn = s.vx * nx + s.vz * nz;
  let impact = 0;
  if (vn < 0) {
    s.vx -= nx * vn * 1.3;
    s.vz -= nz * vn * 1.3;
    impact = -vn;
    yawKick(s, nx, nz, impact, isFront);
  }
  return impact;
}

function collide(s: CarState, world: WorldData) {
  let worst = 0;
  for (const o of world.obbs) {
    const dx = s.x - o.x;
    const dz = s.z - o.z;
    const reach = Math.max(o.hw, o.hd) + 2.3;
    if (dx * dx + dz * dz > reach * reach) continue;
    const a = resolveObb(s, o, 1.0, true);
    const b = resolveObb(s, o, 1.0, false);
    if (a > worst) worst = a;
    if (b > worst) worst = b;
  }
  for (const c of world.circles) {
    const dx = s.x - c.x;
    const dz = s.z - c.z;
    const reach = c.r + 2.3;
    if (dx * dx + dz * dz > reach * reach) continue;
    const a = resolveCircle(s, c, 1.0, true);
    const b = resolveCircle(s, c, 1.0, false);
    if (a > worst) worst = a;
    if (b > worst) worst = b;
  }
  for (const k of world.knockables) {
    if (k.hit) continue;
    const dx = s.x - k.x;
    const dz = s.z - k.z;
    const reach = k.r + 2.3;
    if (dx * dx + dz * dz > reach * reach) continue;
    const sinY = Math.sin(s.yaw);
    const cosY = Math.cos(s.yaw);
    const rr = k.r + 0.9;
    const hitFront = dist2(s.x + sinY * 0.95, s.z + cosY * 0.95, k.x, k.z) < rr * rr;
    const hitRear = dist2(s.x - sinY * 0.95, s.z - cosY * 0.95, k.x, k.z) < rr * rr;
    if (hitFront || hitRear) {
      k.hit = true;
      k.hitAt = performance.now();
      const len = Math.hypot(k.x - s.x, k.z - s.z) || 1;
      k.dirX = (k.x - s.x) / len;
      k.dirZ = (k.z - s.z) / len;
      s.vx *= 0.94;
      s.vz *= 0.94;
    }
  }
  if (worst > 6) events.crash = Math.max(events.crash, worst);
}

function updateVisual(s: CarState, dt: number) {
  const sinY = Math.sin(s.yaw);
  const cosY = Math.cos(s.yaw);
  let targetPitch: number;
  let targetRoll: number;
  if (s.grounded) {
    const hF = groundInfo(s.x + sinY * 1.3, s.z + cosY * 1.3).h;
    const hB = groundInfo(s.x - sinY * 1.3, s.z - cosY * 1.3).h;
    const rx = cosY;
    const rz = -sinY;
    const hL = groundInfo(s.x - rx * 0.9, s.z - rz * 0.9).h;
    const hR = groundInfo(s.x + rx * 0.9, s.z + rz * 0.9).h;
    targetPitch = -Math.atan2(hF - hB, 2.6);
    targetRoll = Math.atan2(hR - hL, 1.8);
    s.groundPitch = targetPitch;
    s.groundRoll = targetRoll;
  } else {
    targetPitch = clamp(-s.vy * 0.025, -0.3, 0.35) * 0.6 + s.groundPitch * 0.4;
    targetRoll = s.groundRoll * 0.5;
  }
  s.pitch = damp(s.pitch, targetPitch, 10, dt);
  s.roll = damp(s.roll, targetRoll, 10, dt);
  s.dynPitch = damp(s.dynPitch, -s.longAccel * 0.011, 5, dt);
  s.dynRoll = damp(s.dynRoll, s.turnRate * s.vF * 0.0065, 5, dt);
  const acc = -s.bounce * 70 - s.bounceVel * 9;
  s.bounceVel += acc * dt;
  s.bounce += s.bounceVel * dt;
  s.wheelAngle += (s.vF * dt) / 0.42;
  s.driftAmt = damp(s.driftAmt, s.grounded ? clamp(Math.abs(s.vR) / 7, 0, 1) : 0, 8, dt);
  s.speed = Math.abs(s.vF);
}

export function stepCar(dt: number, world: WorldData, inp: InputState) {
  const s = car;
  const sinY = Math.sin(s.yaw);
  const cosY = Math.cos(s.yaw);
  let vF = s.vx * sinY + s.vz * cosY;
  let vR = s.vx * cosY - s.vz * sinY;
  const absV = Math.abs(vF);

  // boost
  const wantBoost = inp.boost && inp.throttle > 0 && vF > 1;
  s.boostAmt = damp(s.boostAmt, wantBoost ? 1 : 0, 5, dt);
  const boosting = s.boostAmt > 0.5;
  const maxSpeed = boosting ? BOOST_SPEED : MAX_SPEED;

  // drift state
  if (!s.drifting && inp.drift && vF > 7 && s.grounded) {
    s.drifting = true;
    events.driftStart = true;
    vR += -s.steer * 2.5;
  }
  if (s.drifting && ((!inp.drift && Math.abs(vR) < 2) || absV < 3)) s.drifting = false;

  // longitudinal
  if (s.grounded) {
    if (inp.throttle > 0) vF = damp(vF, maxSpeed, boosting ? 2.0 : 1.5, dt);
    else if (inp.throttle < 0) {
      if (vF > 0.5) vF = damp(vF, 0, 4.5, dt);
      else vF = damp(vF, -9, 1.8, dt);
    } else vF = damp(vF, 0, 0.55, dt);
    if (s.drifting) vF = damp(vF, 0, 0.35, dt);
    if (s.inWater) vF = damp(vF, 0, 1.3, dt);
  }

  // steering
  s.steer = damp(s.steer, inp.steer, 7, dt);
  const turnFactor = smoothstep(0, 4, absV) * (1 - 0.42 * smoothstep(14, 36, absV));
  let turnRate = s.steer * 1.65 * turnFactor * (s.drifting ? 1.25 : 1);
  if (!s.grounded) turnRate *= 0.35;
  s.yaw += turnRate * dt * (vF < -0.5 ? -1 : 1);
  s.turnRate = turnRate;

  // lateral grip (velocity lags behind heading → slip)
  if (s.grounded) vR = damp(vR, 0, s.drifting ? 1.9 : 9.5, dt);

  s.vx = sinY * vF + cosY * vR;
  s.vz = cosY * vF - sinY * vR;
  s.longAccel = damp(s.longAccel, (vF - s.prevVF) / dt, 6, dt);
  s.prevVF = vF;
  s.vF = vF;
  s.vR = vR;

  // integrate
  s.x += s.vx * dt;
  s.z += s.vz * dt;

  // soft island barrier
  const r = Math.hypot(s.x, s.z);
  if (r > BARRIER_RADIUS) {
    const nx = s.x / r;
    const nz = s.z / r;
    const pen = r - BARRIER_RADIUS;
    s.x -= nx * pen;
    s.z -= nz * pen;
    const vn = s.vx * nx + s.vz * nz;
    if (vn > 0) {
      s.vx -= nx * vn * 1.5;
      s.vz -= nz * vn * 1.5;
    }
  }

  // ground / air
  const g = groundInfo(s.x, s.z);
  const ground = Math.max(g.h, -0.9);
  if (s.grounded && g.ramp && g.ramp !== s.ramp && g.h - s.y > 1.0) {
    pushOutRampSide(s, g.ramp);
  }
  const fallThreshold = 0.3 + Math.hypot(s.vx, s.vz) * dt * 0.7;
  if (s.grounded) {
    if (ground < s.y - fallThreshold) {
      s.grounded = false;
      s.vy = Math.max(0, s.slopeVy);
      s.airTime = 0;
      s.ramp = null;
    } else {
      const rise = ground - s.y;
      s.y = ground;
      const slopeVy = rise / dt;
      s.slopeVy = slopeVy > -2 ? damp(s.slopeVy, slopeVy, 14, dt) : damp(s.slopeVy, 0, 14, dt);
      s.ramp = g.ramp;
    }
  }
  if (!s.grounded) {
    s.vy -= GRAVITY * dt;
    s.y += s.vy * dt;
    s.airTime += dt;
    if (s.y <= ground + 0.02) {
      const impact = -s.vy;
      s.y = ground;
      s.vy = 0;
      s.grounded = true;
      s.ramp = g.ramp;
      s.slopeVy = 0;
      events.land = impact;
      events.airTime = s.airTime;
      s.bounceVel -= clamp(impact * 0.22, 0, 3.2);
      s.airTime = 0;
    }
  }
  s.inWater = s.grounded && g.h < -0.2;
  if (s.inWater && !s.wasInWater) events.water = true;
  s.wasInWater = s.inWater;

  collide(s, world);
  updateVisual(s, dt);
}

export const worldRef = getWorld;
