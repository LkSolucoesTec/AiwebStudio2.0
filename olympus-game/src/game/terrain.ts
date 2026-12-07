import * as THREE from 'three';
import { smoothstep, lerp, segDist2, clamp } from './utils';
import { ISLAND_RADIUS, TEMPLE, VIEW_HILL, LAGOON } from './layout';

export interface Flat {
  x: number;
  z: number;
  r: number;
  h: number;
}
export interface RoadSeg {
  ax: number;
  az: number;
  bx: number;
  bz: number;
}

let flats: Flat[] = [];
export const setFlats = (f: Flat[]) => {
  flats = f;
};

const gauss = (x: number, z: number, cx: number, cz: number, s: number) => {
  const dx = x - cx;
  const dz = z - cz;
  return Math.exp(-(dx * dx + dz * dz) / (2 * s * s));
};

/** Hills before flattening. */
export function baseHeight(x: number, z: number) {
  let h =
    2.4 +
    9.5 * gauss(x, z, TEMPLE.x, TEMPLE.z, 20) +
    VIEW_HILL.amp * gauss(x, z, VIEW_HILL.x, VIEW_HILL.z, VIEW_HILL.sigma) +
    5 * gauss(x, z, 55, -55, 18) +
    15 * gauss(x, z, -65, -86, 20) +
    13 * gauss(x, z, 82, 10, 20) +
    11 * gauss(x, z, -70, 75, 18) +
    4 * gauss(x, z, -60, -60, 16) -
    LAGOON.depth * gauss(x, z, LAGOON.x, LAGOON.z, LAGOON.sigma);
  h += 1.2 * Math.sin(x * 0.09 + 0.5) * Math.cos(z * 0.08 - 0.3);
  h += 0.6 * Math.sin(x * 0.21 + 1.3) * Math.sin(z * 0.19 + 0.7);
  return h;
}

function rawHeight(x: number, z: number) {
  let h = baseHeight(x, z);
  for (let i = 0; i < flats.length; i++) {
    const f = flats[i];
    const dx = x - f.x;
    const dz = z - f.z;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d < f.r) h = lerp(h, f.h, smoothstep(f.r, f.r * 0.45, d));
  }
  return h;
}

export function islandMask(x: number, z: number) {
  const d = Math.sqrt(x * x + z * z) / ISLAND_RADIUS;
  return 1 - smoothstep(0.76, 0.97, d);
}

/** Final terrain height (sea level = 0). */
export function terrainHeight(x: number, z: number) {
  const m = islandMask(x, z);
  return rawHeight(x, z) * m - 10 * (1 - m);
}

export function terrainNormalY(x: number, z: number, eps = 1) {
  const hx = terrainHeight(x + eps, z) - terrainHeight(x - eps, z);
  const hz = terrainHeight(x, z + eps) - terrainHeight(x, z - eps);
  const nx = -hx / (2 * eps);
  const nz = -hz / (2 * eps);
  return 1 / Math.sqrt(nx * nx + 1 + nz * nz);
}

const C = (hex: string) => new THREE.Color(hex);
const PAL = {
  grassLow: C('#5F8C58'),
  grassHigh: C('#A0A668'),
  dry: C('#C2B07A'),
  cliff: C('#EEE7F5'),
  sand: C('#EAD9B2'),
  road: C('#4A4160'),
  roadEdge: C('#8E80AA'),
  marble: C('#F3EFF9'),
  seaFloor: C('#9C8C78'),
};
const tmp = new THREE.Color();

export function terrainColor(
  x: number,
  z: number,
  h: number,
  ny: number,
  roads: RoadSeg[],
  out: Float32Array,
  i: number,
) {
  const n = 0.5 + 0.5 * Math.sin(x * 0.37 + z * 0.21) * Math.cos(z * 0.41 - x * 0.13);
  tmp
    .copy(PAL.grassLow)
    .lerp(PAL.grassHigh, clamp((h - 3) / 12 + (n - 0.5) * 0.5, 0, 1));
  tmp.lerp(PAL.dry, smoothstep(11, 15, h) * 0.55);
  const slope = 1 - ny;
  tmp.lerp(PAL.cliff, smoothstep(0.2, 0.4, slope));
  tmp.lerp(PAL.sand, smoothstep(2.3, 0.8, h) * (1 - smoothstep(0.3, 0.5, slope)));
  if (h < 0.3) tmp.lerp(PAL.seaFloor, smoothstep(0.3, -2.5, h));
  const dt = Math.hypot(x - TEMPLE.x, z - TEMPLE.z);
  tmp.lerp(PAL.marble, smoothstep(10, 6.5, dt));

  let rf = 0;
  for (let k = 0; k < roads.length; k++) {
    const s = roads[k];
    const d2 = segDist2(x, z, s.ax, s.az, s.bx, s.bz);
    if (d2 < 20) {
      const d = Math.sqrt(d2);
      const v = 1 - smoothstep(2.1, 3.1, d);
      if (v > rf) rf = v;
    }
  }
  if (rf > 0) {
    const edge = smoothstep(0.02, 0.3, rf) * (1 - smoothstep(0.35, 0.7, rf));
    tmp.lerp(PAL.roadEdge, edge);
    tmp.lerp(PAL.road, smoothstep(0.3, 0.8, rf));
  }
  out[i] = tmp.r;
  out[i + 1] = tmp.g;
  out[i + 2] = tmp.b;
}

export function buildTerrainGeometry(roads: RoadSeg[]) {
  const SIZE = ISLAND_RADIUS * 2 + 32;
  const SEG = Math.round(SIZE / 2.4);
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const n = pos.count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos.setY(i, terrainHeight(pos.getX(i), pos.getZ(i)));
  }
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) {
    terrainColor(pos.getX(i), pos.getZ(i), pos.getY(i), nrm.getY(i), roads, colors, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeBoundingSphere();
  return geo;
}
