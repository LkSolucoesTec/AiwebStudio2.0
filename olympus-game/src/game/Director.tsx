import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { car, events, stepCar, resetCar, shake, cameraSnap, MAX_SPEED } from './carSim';
import { groundInfo, resetKnockables, type WorldData } from './world';
import { input } from './input';
import { useGame, type Mood } from './store';
import { audio } from './audio';
import { smoke, tireMarks, burst, SMOKE_LILAC, SMOKE_VIOLET, SMOKE_SAND, SMOKE_WATER, SMOKE_GOLD } from './particles';
import { clamp, pick, dist2 } from './utils';
import { PAD_RADIUS, DWELL_TIME } from './layout';
import type { GameContent } from './content';
import * as THREE from 'three';

const _euler = new THREE.Euler();
const _q = new THREE.Quaternion();

interface Refs {
  dwell: number;
  speedPush: number;
  lastSay: Record<string, number>;
  lastAnySay: number;
  hintIdx: number;
  driftTime: number;
  padHintAt: number;
  boostSaid: boolean;
  markX: number;
  markZ: number;
  first: boolean;
}

export function Director({ content, world }: { content: GameContent; world: WorldData }) {
  const r = useRef<Refs>({
    dwell: 0,
    speedPush: 0,
    lastSay: {},
    lastAnySay: 0,
    hintIdx: 0,
    driftTime: 0,
    padHintAt: 0,
    boostSaid: false,
    markX: 0,
    markZ: 0,
    first: true,
  }).current;

  useEffect(() => {
    resetCar(world);
    cameraSnap.requested = true;
    const t = setTimeout(() => useGame.getState().say(content.aura.welcome, 'happy'), 600);
    return () => clearTimeout(t);
  }, [content, world]);

  const say = (text: string | undefined, mood: Mood, urgent = false, key?: string, cooldown = 0) => {
    if (!text) return;
    const now = performance.now();
    if (!urgent) {
      if (now - r.lastAnySay < 2600) return;
      if (key) {
        const last = r.lastSay[key] ?? -1e9;
        if (now - last < cooldown) return;
        r.lastSay[key] = now;
      }
    }
    r.lastAnySay = now;
    useGame.getState().say(text, mood);
  };

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const now = performance.now();
    const g = useGame.getState();
    const s = car;

    if (input.resetRequested) {
      input.resetRequested = false;
      resetCar(world);
      resetKnockables(world);
      cameraSnap.requested = true;
      g.setActive(null);
      r.dwell = 0;
      g.say(content.aura.reset, 'neutral');
    }
    if (r.first) {
      r.first = false;
      resetCar(world);
    }

    events.land = 0;
    events.airTime = 0;
    events.crash = 0;
    events.driftStart = false;
    events.water = false;
    const steps = dt > 1 / 55 ? 2 : 1;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) stepCar(h, world, input);

    const sinY = Math.sin(s.yaw);
    const cosY = Math.cos(s.yaw);
    const rxL = s.x - sinY * 1.15 - cosY * 0.86;
    const rzL = s.z - cosY * 1.15 + sinY * 0.86;
    const rxR = s.x - sinY * 1.15 + cosY * 0.86;
    const rzR = s.z - cosY * 1.15 - sinY * 0.86;

    // ---- feedback: landings, crashes
    if (events.land > 0) {
      shake.add(clamp(events.land * 0.11, 0.06, 0.9));
      audio.thump(events.land / 14);
      if (events.land > 5) {
        burst(rxL, s.y, rzL, 5, SMOKE_SAND, 3, 1.3, 0.8);
        burst(rxR, s.y, rzR, 5, SMOKE_SAND, 3, 1.3, 0.8);
      }
    }
    if (events.crash > 0) {
      shake.add(clamp(events.crash * 0.07, 0.12, 0.85));
      audio.thump(0.9);
      burst(s.x + sinY * 1.6, s.y + 0.5, s.z + cosY * 1.6, 8, SMOKE_LILAC, 4, 1.0, 0.6);
    }

    // ---- drift smoke + glowing tire marks
    if (s.grounded && s.drifting && Math.abs(s.vR) > 2.2) {
      const n = Math.abs(s.vR) > 5 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        for (const [wx, wz] of [
          [rxL, rzL],
          [rxR, rzR],
        ]) {
          smoke.emit(
            wx + (Math.random() - 0.5) * 0.3,
            s.y + 0.25,
            wz + (Math.random() - 0.5) * 0.3,
            -s.vx * 0.12 + (Math.random() - 0.5) * 1.5,
            0.9 + Math.random() * 0.8,
            -s.vz * 0.12 + (Math.random() - 0.5) * 1.5,
            1.4 + Math.random() * 0.6,
            0.75 + Math.random() * 0.4,
            SMOKE_LILAC.r,
            SMOKE_LILAC.g,
            SMOKE_LILAC.b,
          );
        }
      }
      if (dist2(s.x, s.z, r.markX, r.markZ) > 0.3) {
        r.markX = s.x;
        r.markZ = s.z;
        _euler.set(s.pitch, s.yaw, s.roll, 'YXZ');
        _q.setFromEuler(_euler);
        const up = 0.045;
        tireMarks.add(rxL, groundAt(rxL, rzL) + up, rzL, _q.x, _q.y, _q.z, _q.w);
        tireMarks.add(rxR, groundAt(rxR, rzR) + up, rzR, _q.x, _q.y, _q.z, _q.w);
      }
    }

    // ---- boost exhaust
    if (s.boostAmt > 0.5 && Math.random() < 0.8) {
      const side = Math.random() < 0.5 ? -0.42 : 0.42;
      smoke.emit(
        s.x - sinY * 1.8 + cosY * side,
        s.y + 0.4,
        s.z - cosY * 1.8 - sinY * side,
        -sinY * 6 + (Math.random() - 0.5) * 2,
        0.6 + Math.random(),
        -cosY * 6 + (Math.random() - 0.5) * 2,
        0.9,
        0.35,
        SMOKE_VIOLET.r,
        SMOKE_VIOLET.g,
        SMOKE_VIOLET.b,
      );
    }

    // ---- water splash
    if (s.inWater && s.speed > 2 && Math.random() < 0.7) {
      smoke.emit(
        s.x + sinY * 1.2 + (Math.random() - 0.5) * 1.5,
        -0.6,
        s.z + cosY * 1.2 + (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 2,
        2.5 + Math.random() * 2,
        (Math.random() - 0.5) * 2,
        1.1,
        0.6,
        SMOKE_WATER.r,
        SMOKE_WATER.g,
        SMOKE_WATER.b,
      );
    }

    smoke.update(dt);
    tireMarks.update(dt);

    // ---- garages
    let padId: string | null = null;
    for (const gr of world.garages) {
      if (dist2(s.x, s.z, gr.x, gr.z) < PAD_RADIUS * PAD_RADIUS) {
        padId = gr.id;
        break;
      }
    }
    if (padId) {
      if (s.speed < 3) r.dwell += dt;
      else r.dwell = 0;
    } else r.dwell = 0;
    const progress = clamp(r.dwell / DWELL_TIME, 0, 1);
    if (progress !== g.parkProgress || padId !== g.inPadId) g.setParkProgress(progress, padId);
    if (padId && !g.visited.includes(padId) && s.speed >= 3 && now - r.padHintAt > 12000) {
      r.padHintAt = now;
      say(content.aura.parked, 'neutral', true);
    }
    if (padId && progress >= 1 && g.activeStationId !== padId) {
      g.setActive(padId);
      const st = useGame.getState();
      if (!st.visited.includes(padId)) {
        st.visit(padId);
        const station = content.stations.find((x) => x.id === padId);
        say(station?.aura, 'happy', true);
        audio.chime();
        burst(s.x, s.y + 1, s.z, 26, SMOKE_GOLD, 5, 1.2, 1.4);
        if (useGame.getState().visited.length >= content.stations.length) {
          setTimeout(() => {
            const gg = useGame.getState();
            if (gg.celebrationShown) return;
            gg.openCelebration();
            gg.say(content.aura.allDone, 'wow');
            audio.fanfare();
          }, 1800);
        }
      }
    }
    if (!padId && g.activeStationId) g.setActive(null);

    // ---- AURA reactions
    if (g.visited.length < content.stations.length && !g.activeStationId && !g.celebrationOpen && now - input.lastInputAt > 10000 && now - r.lastAnySay > 11000 && now - input.lastInputAt > r.lastAnySay) {
      const hints = content.aura.hints;
      if (hints.length) say(hints[r.hintIdx++ % hints.length], 'neutral');
    }
    if (events.land > 0 && events.airTime > 0.35) {
      say(pick(events.airTime > 0.8 ? content.aura.bigJumps : content.aura.jumps, Math.random), 'wow', false, 'jump', 4000);
    }
    if (events.crash > 6) say(pick(content.aura.crashes, Math.random), 'concerned', false, 'crash', 6000);
    if (s.drifting && s.grounded) r.driftTime += dt;
    else if (!s.drifting) {
      if (r.driftTime > 0.9) say(pick(content.aura.drifts, Math.random), 'happy', false, 'drift', 7000);
      r.driftTime = 0;
    }
    if (s.boostAmt > 0.6 && !r.boostSaid) {
      r.boostSaid = true;
      say(pick(content.aura.boost, Math.random), 'happy', false, 'boost', 20000);
      audio.whoosh();
    }
    if (s.boostAmt < 0.1) r.boostSaid = false;
    if (events.water) say(pick(content.aura.water, Math.random), 'concerned', false, 'water', 8000);

    // ---- audio + HUD speed
    audio.update(s.speed / MAX_SPEED, input.throttle, s.drifting, s.boostAmt, s.grounded);
    if (now - r.speedPush > 100) {
      r.speedPush = now;
      g.setSpeed(Math.round(s.speed * 3.6));
    }
  });
  return null;
}

function groundAt(x: number, z: number) {
  return Math.max(groundInfo(x, z).h, -0.9);
}
