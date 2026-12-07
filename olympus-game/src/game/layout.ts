/** Static layout constants of the island (world units ≈ meters). */

export interface RampDef {
  id: string;
  x: number;
  z: number;
  yaw: number;
  length: number;
  width: number;
  height: number;
}

export const ISLAND_RADIUS = 160;
export const BARRIER_RADIUS = 124;
export const RING_ROAD_R = 24;

export const TEMPLE = { x: 0, z: 0, flatR: 14 };
export const VIEW_HILL = { x: -50, z: 52, sigma: 16, amp: 11 };
export const LAGOON = { x: 38, z: -16, sigma: 8, depth: 7.5 };
export const SLALOM = { x: 41, z: -45, count: 8, gap: 5 };

export const VILLAGES = [
  { x: 105, z: 15, r: 10, n: 5 },
  { x: -35, z: -105, r: 10, n: 5 },
  { x: 34, z: 42, r: 13, n: 13 },
  { x: -48, z: -12, r: 15, n: 11 },
  { x: -28, z: -70, r: 11, n: 8 },
  { x: 48, z: 62, r: 10, n: 6 },
  { x: 60, z: -66, r: 9, n: 5 },
  { x: -22, z: 18, r: 9, n: 5 },
  { x: 20, z: -38, r: 8, n: 4 },
];

/** Ramp yaw: forward direction = (sin yaw, cos yaw). Low edge sits at (x, z). */
export const GPS_RANGE = 30;
export const RAMPS: RampDef[] = [
  { id: 'arena1', x: 82, z: 65, yaw: -Math.PI / 2, length: 12, width: 8, height: 3 },
  { id: 'arena2', x: 53, z: 91, yaw: Math.PI / 2, length: 14, width: 8, height: 4 },
  { id: 'arena3', x: 90, z: -50, yaw: Math.PI, length: 12, width: 7, height: 3.5 },
  { id: 'arena4', x: -91, z: -50, yaw: 0, length: 13, width: 8, height: 4 },
  { id: 'arena5', x: -95, z: 25, yaw: 0, length: 10, width: 7, height: 2.5 },
  { id: 'arena6', x: -55, z: 90, yaw: Math.PI / 2, length: 12, width: 7, height: 3 },
  { id: 'arena7', x: 48, z: -93, yaw: -Math.PI / 2, length: 15, width: 8, height: 4.5 },
  { id: 'small', x: 12, z: 55, yaw: Math.PI / 2, length: 8, width: 5, height: 2 },
  { id: 'big', x: 22, z: -16, yaw: Math.PI / 2, length: 14, width: 7, height: 4.5 },
  { id: 'chainA', x: -46, z: -30, yaw: Math.PI / 2, length: 10, width: 6, height: 3 },
  { id: 'chainB', x: -30, z: -30, yaw: Math.PI / 2, length: 10, width: 6, height: 3 },
  { id: 'medium', x: -8, z: -42, yaw: Math.PI, length: 12, width: 6, height: 3.5 },
];

/** Flat zones where landings happen (so the car always lands on level ground). */
export const LANDINGS = [
  { x: 56, z: 65, r: 10 }, { x: 82, z: 91, r: 10 },
  { x: 90, z: -76, r: 10 }, { x: -91, z: -23, r: 10 },
  { x: -95, z: 49, r: 9 }, { x: -29, z: 90, r: 10 },
  { x: 19, z: -93, r: 10 },
  { x: 52, z: -16, r: 7 },
  { x: 26, z: 55, r: 6 },
  { x: -14, z: -30, r: 7 },
  { x: -8, z: -58, r: 7 },
];

export const START_CONES = [
  { x: 6, z: 50 },
  { x: 6, z: 44 },
  { x: 6, z: 38 },
  { x: 6, z: 32 },
];

export const START_COLUMNS = [
  { x: -8, z: 58 },
  { x: -11, z: 58 },
  { x: -14, z: 58 },
  { x: -17, z: 58 },
  { x: -20, z: 58 },
];

export const PAD_RADIUS = 4.3;
export const DWELL_TIME = 0.6;
