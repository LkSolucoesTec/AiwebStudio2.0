import { mulberry32, dist2, segDist2, TAU, clamp } from './utils';
import { terrainHeight, terrainNormalY, baseHeight, setFlats, type Flat, type RoadSeg } from './terrain';
import {
  RAMPS,
  VILLAGES,
  VIEW_HILL,
  SLALOM,
  LANDINGS,
  START_CONES,
  START_COLUMNS,
  TEMPLE,
  RING_ROAD_R,
  type RampDef,
} from './layout';
import type { GameContent } from './content';

export interface House {
  x: number;
  z: number;
  y: number;
  yaw: number;
  w: number;
  d: number;
  h: number;
  dome: 0 | 1 | 2;
  domeR: number;
}
export interface Tree {
  x: number;
  z: number;
  y: number;
  kind: 0 | 1;
  scale: number;
  rot: number;
}
export interface Column {
  x: number;
  z: number;
  y: number;
  h: number;
  r: number;
}
export interface Knockable {
  id: number;
  kind: 'cone' | 'column';
  x: number;
  z: number;
  y: number;
  yaw: number;
  hit: boolean;
  hitAt: number;
  dirX: number;
  dirZ: number;
  r: number;
  h: number;
}
export interface Obb {
  x: number;
  z: number;
  yaw: number;
  hw: number;
  hd: number;
  cos: number;
  sin: number;
}
export interface Circle {
  x: number;
  z: number;
  r: number;
}
export interface GarageSpot {
  id: string;
  x: number;
  z: number;
  yaw: number;
  baseY: number;
  fx: number;
  fz: number;
  rx: number;
  rz: number;
}
export interface RampInfo extends RampDef {
  baseY: number;
  dirX: number;
  dirZ: number;
  cx: number;
  cz: number;
}
export interface WorldData {
  flats: Flat[];
  ramps: RampInfo[];
  houses: House[];
  trees: Tree[];
  columns: Column[];
  knockables: Knockable[];
  obbs: Obb[];
  circles: Circle[];
  garages: GarageSpot[];
  roads: RoadSeg[];
  roadPolylines: number[][][];
  templeY: number;
  start: { x: number; z: number; y: number; yaw: number };
}

let current: WorldData | null = null;
export const getWorld = () => {
  if (!current) throw new Error('World not built');
  return current;
};
export const setWorld = (w: WorldData) => {
  current = w;
  setFlats(w.flats);
};

export interface GroundInfo {
  h: number;
  terrain: number;
  ramp: RampInfo | null;
}

/** Terrain + ramps. The car drives on whatever is higher. */
export function groundInfo(x: number, z: number): GroundInfo {
  const w = current;
  const t = terrainHeight(x, z);
  let h = t;
  let ramp: RampInfo | null = null;
  if (w) {
    for (let i = 0; i < w.ramps.length; i++) {
      const r = w.ramps[i];
      const dx = x - r.x;
      const dz = z - r.z;
      const along = dx * r.dirX + dz * r.dirZ;
      if (along < 0 || along > r.length) continue;
      const across = dx * r.dirZ - dz * r.dirX;
      if (across > r.width / 2 || across < -r.width / 2) continue;
      const rh = r.baseY + (along / r.length) * r.height;
      if (rh > h) {
        h = rh;
        ramp = r;
      }
    }
  }
  return { h, terrain: t, ramp };
}

const mkObb = (x: number, z: number, yaw: number, hw: number, hd: number): Obb => ({
  x,
  z,
  yaw,
  hw,
  hd,
  cos: Math.cos(yaw),
  sin: Math.sin(yaw),
});

function avoidRamps(poly: number[][], ramps: RampInfo[]): number[][] {
  for (const r of ramps) {
    const reach = r.length / 2 + 5;
    for (let i = 0; i < poly.length - 1; i++) {
      const [ax, az] = poly[i];
      const [bx, bz] = poly[i + 1];
      const dx = bx - ax;
      const dz = bz - az;
      const l2 = dx * dx + dz * dz || 1;
      const t = clamp(((r.cx - ax) * dx + (r.cz - az) * dz) / l2, 0, 1);
      const px = ax + dx * t;
      const pz = az + dz * t;
      const d = Math.hypot(r.cx - px, r.cz - pz);
      if (d < reach && t > 0.12 && t < 0.88) {
        let nx = -dz;
        let nz = dx;
        const nl = Math.hypot(nx, nz) || 1;
        nx /= nl;
        nz /= nl;
        const side = (r.cx - px) * nx + (r.cz - pz) * nz > 0 ? -1 : 1;
        const off = reach + 3;
        poly.splice(i + 1, 0, [px + nx * side * off, pz + nz * side * off]);
        i++;
      }
    }
  }
  return poly;
}

export function resetKnockables(world: WorldData) {
  for (const k of world.knockables) k.hit = false;
}

export function buildWorld(content: GameContent): WorldData {
  const rng = mulberry32(1337);
  const stations = content.stations;
  const [sx, sz] = content.start.position;

  const garages: GarageSpot[] = stations.map((st) => {
    const [gx, gz] = st.position;
    const len = Math.hypot(gx, gz) || 1;
    const fx = -gx / len;
    const fz = -gz / len;
    const yaw = Math.atan2(fx, fz);
    return {
      id: st.id,
      x: gx,
      z: gz,
      yaw,
      baseY: baseHeight(gx, gz),
      fx,
      fz,
      rx: Math.cos(yaw),
      rz: -Math.sin(yaw),
    };
  });

  const ramps: RampInfo[] = RAMPS.map((r) => {
    const dirX = Math.sin(r.yaw);
    const dirZ = Math.cos(r.yaw);
    return {
      ...r,
      baseY: baseHeight(r.x, r.z),
      dirX,
      dirZ,
      cx: r.x + (dirX * r.length) / 2,
      cz: r.z + (dirZ * r.length) / 2,
    };
  });

  const flats: Flat[] = [
    { x: TEMPLE.x, z: TEMPLE.z, r: TEMPLE.flatR, h: baseHeight(TEMPLE.x, TEMPLE.z) },
    { x: sx, z: sz, r: 10, h: baseHeight(sx, sz) },
    ...garages.map((g) => ({ x: g.x, z: g.z, r: 11, h: g.baseY })),
    ...ramps.map((r) => ({ x: r.x, z: r.z, r: 7, h: r.baseY })),
    ...LANDINGS.map((l) => ({ x: l.x, z: l.z, r: l.r, h: baseHeight(l.x, l.z) })),
    { x: SLALOM.x, z: SLALOM.z, r: 18, h: baseHeight(SLALOM.x, SLALOM.z) },
    { x: VIEW_HILL.x, z: VIEW_HILL.z, r: 7, h: baseHeight(VIEW_HILL.x, VIEW_HILL.z) },
  ];
  setFlats(flats);

  // ---------- roads ----------
  const polylines: number[][][] = [];
  const ring: number[][] = [];
  for (let i = 0; i <= 56; i++) {
    const a = (i / 56) * TAU;
    ring.push([Math.sin(a) * RING_ROAD_R, Math.cos(a) * RING_ROAD_R]);
  }
  polylines.push(ring);
  const sl = Math.hypot(sx, sz) || 1;
  polylines.push([[sx, sz], [(sx / sl) * RING_ROAD_R, (sz / sl) * RING_ROAD_R]]);
  for (const g of garages) {
    const len = Math.hypot(g.x, g.z) || 1;
    polylines.push(
      avoidRamps(
        [
          [(g.x / len) * RING_ROAD_R, (g.z / len) * RING_ROAD_R],
          [g.x, g.z],
        ],
        ramps,
      ),
    );
  }
  polylines.push(avoidRamps([[-20.1, -13.1], [-45, -30]], ramps));
  polylines.push([[-4.4, -23.2], [-8, -39]]);
  polylines.push([[52, -16], [41, -40]]);
  polylines.push([[-6, -30], [-8, -39]]);
  polylines.push([[-30, 40], [-46, 50]]);
  const outer: number[][] = [];
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * TAU;
    outer.push([Math.sin(a) * 105, Math.cos(a) * 105]);
  }
  polylines.push(outer);
  for (const g of garages) {
    const len = Math.hypot(g.x, g.z) || 1;
    polylines.push([[g.x + g.rx * 9, g.z + g.rz * 9], [g.x / len * 105, g.z / len * 105]]);
  }
  polylines.push([[-40, -65], [-55, -78], [-65, -86], [-78, -75], [-85, -65]]);
  polylines.push([[65, 18], [82, 10], [99, 22]]);
  polylines.push([[-45, 65], [-70, 75], [-85, 62]]);
  const roads: RoadSeg[] = [];
  for (const poly of polylines) {
    for (let i = 0; i < poly.length - 1; i++) {
      roads.push({ ax: poly[i][0], az: poly[i][1], bx: poly[i + 1][0], bz: poly[i + 1][1] });
    }
  }

  // ---------- helpers ----------
  const nearRoad = (x: number, z: number, d: number) => {
    for (const s of roads) if (segDist2(x, z, s.ax, s.az, s.bx, s.bz) < d * d) return true;
    return false;
  };
  const inFlat = (x: number, z: number, extra: number) => {
    for (const f of flats) if (dist2(x, z, f.x, f.z) < (f.r + extra) ** 2) return true;
    return false;
  };
  const nearRamp = (x: number, z: number, extra: number) => {
    for (const r of ramps) {
      if (dist2(x, z, r.cx, r.cz) < (r.length / 2 + extra) ** 2) return true;
      const lx = r.x + r.dirX * (r.length + 16);
      const lz = r.z + r.dirZ * (r.length + 16);
      if (dist2(x, z, lx, lz) < (12 + extra) ** 2) return true;
    }
    return false;
  };

  // ---------- houses ----------
  const houses: House[] = [];
  const obbs: Obb[] = [];
  const circles: Circle[] = [];
  const canPlaceHouse = (x: number, z: number, extra: number) => {
    const h = terrainHeight(x, z);
    if (h < 1.8) return false;
    const sl =
      Math.abs(terrainHeight(x + 1.5, z) - terrainHeight(x - 1.5, z)) +
      Math.abs(terrainHeight(x, z + 1.5) - terrainHeight(x, z - 1.5));
    if (sl > 1.9) return false;
    if (inFlat(x, z, extra)) return false;
    if (nearRoad(x, z, 4.0 + extra)) return false;
    if (nearRamp(x, z, extra)) return false;
    if (dist2(x, z, TEMPLE.x, TEMPLE.z) < 17 * 17) return false;
    return true;
  };
  for (const v of VILLAGES) {
    let placed = 0;
    let tries = 0;
    while (placed < v.n && tries < 300) {
      tries++;
      const a = rng() * TAU;
      const rr = Math.sqrt(rng()) * v.r;
      const x = v.x + Math.cos(a) * rr;
      const z = v.z + Math.sin(a) * rr;
      const w = 3.6 + rng() * 2.2;
      const d = 3.6 + rng() * 2.2;
      const h = 2.6 + rng() * 1.6;
      if (!canPlaceHouse(x, z, Math.max(w, d) / 2)) continue;
      if (houses.some((hh) => dist2(x, z, hh.x, hh.z) < 34)) continue;
      const yaw = Math.floor(rng() * 4) * (Math.PI / 2) + (rng() - 0.5) * 0.24;
      const roll = rng();
      const dome: 0 | 1 | 2 = roll < 0.45 ? 1 : roll < 0.72 ? 2 : 0;
      houses.push({ x, z, y: terrainHeight(x, z), yaw, w, d, h, dome, domeR: Math.min(w, d) * 0.42 });
      obbs.push(mkObb(x, z, yaw, w / 2 + 0.25, d / 2 + 0.25));
      placed++;
    }
  }

  // ---------- trees ----------
  const trees: Tree[] = [];
  const canPlaceTree = (x: number, z: number) => {
    const h = terrainHeight(x, z);
    if (h < 1.6 || h > 13.6) return false;
    if (terrainNormalY(x, z) < 0.8) return false;
    if (inFlat(x, z, 1)) return false;
    if (nearRoad(x, z, 3.6)) return false;
    if (nearRamp(x, z, 0)) return false;
    for (const hh of houses) if (dist2(x, z, hh.x, hh.z) < 22) return false;
    for (const t of trees) if (dist2(x, z, t.x, t.z) < 9) return false;
    if (dist2(x, z, TEMPLE.x, TEMPLE.z) < 18 * 18) return false;
    if (dist2(x, z, sx, sz) < 9 * 9) return false;
    return true;
  };
  const clusters = [
    { x: 100, z: 35, r: 13, n: 12 },
    { x: -55, z: -100, r: 14, n: 12 },
    { x: -105, z: 5, r: 10, n: 10 },
    { x: VIEW_HILL.x - 12, z: VIEW_HILL.z + 10, r: 16, n: 18 },
    { x: -32, z: 52, r: 12, n: 8 },
    { x: -72, z: 62, r: 14, n: 12 },
    { x: 72, z: 52, r: 12, n: 8 },
    { x: 20, z: 30, r: 10, n: 6 },
    { x: -70, z: -30, r: 12, n: 8 },
  ];
  const addTree = (x: number, z: number) => {
    const kind: 0 | 1 = rng() < 0.36 ? 0 : 1;
    const scale = 0.8 + rng() * 0.5;
    trees.push({ x, z, y: terrainHeight(x, z), kind, scale, rot: rng() * TAU });
    circles.push({ x, z, r: 0.62 * scale });
  };
  for (const c of clusters) {
    let placed = 0;
    let tries = 0;
    while (placed < c.n && tries < 200) {
      tries++;
      const a = rng() * TAU;
      const rr = Math.sqrt(rng()) * c.r;
      const x = c.x + Math.cos(a) * rr;
      const z = c.z + Math.sin(a) * rr;
      if (!canPlaceTree(x, z)) continue;
      addTree(x, z);
      placed++;
    }
  }
  for (let i = 0; i < 260 && trees.length < 195; i++) {
    const a = rng() * TAU;
    const rr = 8 + Math.sqrt(rng()) * 110;
    const x = Math.cos(a) * rr;
    const z = Math.sin(a) * rr;
    if (!canPlaceTree(x, z)) continue;
    addTree(x, z);
  }

  // ---------- columns (static) ----------
  const columns: Column[] = [];
  const templeY = flats[0].h;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + Math.PI / 8;
    const x = TEMPLE.x + Math.sin(a) * 6.6;
    const z = TEMPLE.z + Math.cos(a) * 6.6;
    columns.push({ x, z, y: templeY + 1.2, h: 5.2, r: 0.45 });
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const x = TEMPLE.x + Math.sin(a) * 11.5;
    const z = TEMPLE.z + Math.cos(a) * 11.5;
    columns.push({ x, z, y: terrainHeight(x, z) - 0.15, h: 4.2, r: 0.4 });
    circles.push({ x, z, r: 0.55 });
  }
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * 0.1 + (i / 5) * Math.PI * 0.8;
    const x = VIEW_HILL.x + Math.sin(a) * 5.2;
    const z = VIEW_HILL.z + Math.cos(a) * 5.2;
    columns.push({ x, z, y: terrainHeight(x, z) - 0.15, h: 3.6, r: 0.36 });
    circles.push({ x, z, r: 0.5 });
  }
  circles.push({ x: TEMPLE.x, z: TEMPLE.z, r: 7.4 });

  // Ruins: reusable instanced columns, away from the driving lanes.
  for (let i = 0; i < 10; i++) {
    const x = -18 + (i % 5) * 4;
    const z = 104 + Math.floor(i / 5) * 5;
    columns.push({ x, z, y: terrainHeight(x, z), h: 2 + (i % 3), r: 0.4 });
    circles.push({ x, z, r: 0.55 });
  }
  // ---------- garage obstacles ----------
  for (const g of garages) {
    for (const lx of [-4.5, 4.5]) {
      for (const lz of [-3.4, 3.4]) {
        const x = g.x + g.rx * lx + g.fx * lz;
        const z = g.z + g.rz * lx + g.fz * lz;
        circles.push({ x, z, r: 0.5 });
      }
    }
    const wx = g.x + g.fx * -3.9;
    const wz = g.z + g.fz * -3.9;
    obbs.push(mkObb(wx, wz, g.yaw, 5.3, 0.5));
  }

  // ---------- knockables ----------
  const knockables: Knockable[] = [];
  let kid = 0;
  for (const c of START_CONES) {
    knockables.push({ id: kid++, kind: 'cone', x: c.x, z: c.z, y: terrainHeight(c.x, c.z), yaw: 0, hit: false, hitAt: 0, dirX: 1, dirZ: 0, r: 0.45, h: 1.1 });
  }
  for (let i = 0; i < SLALOM.count; i++) {
    const x = SLALOM.x - ((SLALOM.count - 1) * SLALOM.gap) / 2 + i * SLALOM.gap;
    knockables.push({ id: kid++, kind: 'cone', x, z: SLALOM.z, y: terrainHeight(x, SLALOM.z), yaw: 0, hit: false, hitAt: 0, dirX: 1, dirZ: 0, r: 0.45, h: 1.1 });
  }
  for (let i = 0; i < 10; i++) {
    const x = 35 + i * 4;
    const z = -70 + (i % 2) * 4;
    if (nearRamp(x, z, 2) || inFlat(x, z, 1)) continue;
    knockables.push({ id: kid++, kind: 'cone', x, z, y: terrainHeight(x, z), yaw: 0, hit: false, hitAt: 0, dirX: 1, dirZ: 0, r: 0.45, h: 1.1 });
  }
  for (const c of START_COLUMNS) {
    knockables.push({ id: kid++, kind: 'column', x: c.x, z: c.z, y: terrainHeight(c.x, c.z), yaw: 0, hit: false, hitAt: 0, dirX: 1, dirZ: 0, r: 0.32, h: 2.3 });
  }

  const world: WorldData = {
    flats,
    ramps,
    houses,
    trees,
    columns,
    knockables,
    obbs,
    circles,
    garages,
    roads,
    roadPolylines: polylines,
    templeY,
    start: { x: sx, z: sz, y: terrainHeight(sx, sz), yaw: content.start.yaw },
  };
  setWorld(world);
  return world;
}
