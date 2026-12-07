import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { getWorld, groundInfo, type GarageSpot } from './world';
import { useGame } from './store';
import { car } from './carSim';
import { compose, localToWorld, pedimentGeometry } from './Props';
import { clamp } from './utils';
import { GPS_RANGE } from './layout';
import type { GameContent } from './content';

const VIOLET_GLOW = new THREE.Color(0.55 * 1.9, 0.36 * 1.9, 1.0 * 1.9);
const GOLD_GLOW = new THREE.Color(0.91 * 1.9, 0.76 * 1.9, 0.44 * 1.9);
const _c = new THREE.Color();

interface GarageItem {
  g: GarageSpot;
  visited: boolean;
  title: string;
}

function Instanced<T>({
  geometry,
  material,
  items,
  place,
  color,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: T[];
  place: (item: T, m: THREE.Matrix4, i: number) => void;
  color?: (item: T, i: number) => THREE.Color;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    items.forEach((it, i) => {
      place(it, m, i);
      mesh.setMatrixAt(i, m);
      if (color) mesh.setColorAt(i, color(it, i));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items, place, color]);
  if (!items.length) return null;
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} frustumCulled={false} />;
}

export function Garages({ content }: { content: GameContent }) {
  const world = getWorld();
  const visited = useGame((s) => s.visited);
  const items: GarageItem[] = world.garages.map((g) => ({
    g,
    visited: visited.includes(g.id),
    title: content.stations.find((s) => s.id === g.id)?.title ?? g.id,
  }));
  const columnItems = useMemo(() => items.flatMap((it) => [0, 1, 2, 3].map((n) => ({ it, n }))), [items]);

  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const ped = useMemo(() => pedimentGeometry(), []);
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const ring = useMemo(() => new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), []);
  const torus = useMemo(() => new THREE.TorusGeometry(0.55, 0.09, 8, 24), []);
  const shaft = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 10), []);

  const marbleMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), []);
  const glowMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
    [],
  );
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    [],
  );
  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#E8C170', metalness: 0.9, roughness: 0.3, emissive: '#E8C170', emissiveIntensity: 0.6 }),
    [],
  );

  const wallColor = (it: GarageItem) => _c.set(it.visited ? '#F3DFA6' : '#F1ECF8');
  const glowColor = (it: GarageItem) => (it.visited ? GOLD_GLOW : VIOLET_GLOW);

  return (
    <>
      {/* floor slab */}
      <Instanced
        geometry={box}
        material={marbleMat}
        items={items}
        place={(it, m) => compose(m, it.g.x, it.g.baseY + 0.06, it.g.z, it.g.yaw, 11.5, 0.12, 9.5)}
        color={wallColor}
      />
      {/* back wall */}
      <Instanced
        geometry={box}
        material={marbleMat}
        items={items}
        place={(it, m) => {
          const [x, z] = localToWorld(it.g.x, it.g.z, it.g.yaw, 0, -3.9);
          compose(m, x, it.g.baseY + 2.3, z, it.g.yaw, 10.6, 4.6, 0.5);
        }}
        color={wallColor}
      />
      {/* roof */}
      <Instanced
        geometry={box}
        material={marbleMat}
        items={items}
        place={(it, m) => compose(m, it.g.x, it.g.baseY + 4.85, it.g.z, it.g.yaw, 11.8, 0.5, 9.8)}
        color={wallColor}
      />
      {/* pediment */}
      <Instanced
        geometry={ped}
        material={marbleMat}
        items={items}
        place={(it, m) => {
          const [x, z] = localToWorld(it.g.x, it.g.z, it.g.yaw, 0, -2.5);
          compose(m, x, it.g.baseY + 5.95, z, it.g.yaw, 11.8, 1.7, 2.4);
        }}
        color={wallColor}
      />
      {/* gate */}
      <Instanced
        geometry={plane}
        material={glowMat}
        items={items}
        place={(it, m) => {
          const [x, z] = localToWorld(it.g.x, it.g.z, it.g.yaw, 0, -3.6);
          compose(m, x, it.g.baseY + 2.05, z, it.g.yaw, 6.6, 3.9, 1);
        }}
        color={glowColor}
      />
      {/* pad ring */}
      <Instanced
        geometry={ring}
        material={ringMat}
        items={items}
        place={(it, m) => compose(m, it.g.x, it.g.baseY + 0.14, it.g.z, 0, 4.3, 1, 4.3)}
        color={glowColor}
      />
      {/* laurel */}
      <Instanced
        geometry={torus}
        material={goldMat}
        items={items}
        place={(it, m) => {
          const [x, z] = localToWorld(it.g.x, it.g.z, it.g.yaw, 0, -0.34);
          compose(m, x, it.g.baseY + 5.75, z, it.g.yaw, 1, 1, 1);
        }}
      />
      {/* columns + capitals */}
      <Instanced
        geometry={shaft}
        material={marbleMat}
        items={columnItems}
        place={({ it, n }, m) => {
          const lx = n % 2 === 0 ? -4.5 : 4.5;
          const lz = n < 2 ? -3.4 : 3.4;
          const [x, z] = localToWorld(it.g.x, it.g.z, it.g.yaw, lx, lz);
          compose(m, x, it.g.baseY + 0.1 + 2.25, z, 0, 0.4, 4.5, 0.4);
        }}
        color={({ it }) => (it.visited ? _c.set('#E8C170') : _c.set('#F1ECF8'))}
      />
      <Instanced
        geometry={box}
        material={marbleMat}
        items={columnItems}
        place={({ it, n }, m) => {
          const lx = n % 2 === 0 ? -4.5 : 4.5;
          const lz = n < 2 ? -3.4 : 3.4;
          const [x, z] = localToWorld(it.g.x, it.g.z, it.g.yaw, lx, lz);
          compose(m, x, it.g.baseY + 0.1 + 4.62, z, 0, 1.1, 0.24, 1.1);
        }}
        color={({ it }) => (it.visited ? _c.set('#E8C170') : _c.set('#F1ECF8'))}
      />
      {/* labels */}
      {items.map((it) => (
        <Html
          key={it.g.id}
          position={[it.g.x, it.g.baseY + 9.6, it.g.z]}
          center
          zIndexRange={[40, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`garage-label ${it.visited ? 'is-visited' : ''}`}>
            {it.visited ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10 12 4l9 6M5 10v9M19 10v9M9 10v9M15 10v9M3 21h18" />
              </svg>
            )}
            <span>{it.title}</span>
          </div>
        </Html>
      ))}
    </>
  );
}

const DOT_COUNT = 24;
const _m2 = new THREE.Matrix4();
const _p2 = new THREE.Vector3();
const _q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
const _s2 = new THREE.Vector3();

export function Gps({ content }: { content: GameContent }) {
  const world = getWorld();
  const visited = useGame((s) => s.visited);
  const [targetId, setTargetId] = useState<string | null>(null);
  const target = content.stations.find((st) => st.id === targetId) ?? null;
  const garage = world.garages.find((g) => g.id === targetId);
  const targetRef = useRef<string | null>(null);
  const group = useRef<THREE.Group>(null);
  const dots = useRef<THREE.InstancedMesh>(null);
  const [dist, setDist] = useState(0);
  const lastDist = useRef(-1);
  const dotGeo = useMemo(() => new THREE.CircleGeometry(0.32, 10).rotateX(-Math.PI / 2), []);
  const dotMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.7, 0.42, 1.6), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }),
    [],
  );
  const arrowMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.8, 0.5, 1.9) }), []);

  useFrame((st) => {
    const g = group.current;
    const d = dots.current;
    if (!g || !d) return;
    const state = useGame.getState();
    let nearest: GarageSpot | undefined;
    let best = GPS_RANGE;
    if (!state.activeStationId && !state.celebrationOpen) {
      for (const candidate of world.garages) {
        if (visited.includes(candidate.id)) continue;
        const distance = Math.hypot(candidate.x - car.x, candidate.z - car.z);
        if (distance < best) { best = distance; nearest = candidate; }
      }
    }
    const next = nearest?.id ?? null;
    if (next !== targetRef.current) {
      targetRef.current = next;
      setTargetId(next);
    }
    if (!garage || !target || next !== targetId) {
      g.visible = false;
      d.visible = false;
      return;
    }
    g.visible = true;
    d.visible = true;
    const t = st.clock.elapsedTime;
    const dx = garage.x - car.x;
    const dz = garage.z - car.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    g.position.set(car.x, car.y + 3.5 + Math.sin(t * 2.5) * 0.15, car.z);
    g.rotation.y = Math.atan2(dx, dz);
    const m = Math.round(dist);
    if (m !== lastDist.current) {
      lastDist.current = m;
      setDist(m);
    }
    const ux = dx / dist;
    const uz = dz / dist;
    const reach = Math.min(dist, 70);
    const phase = (t * 5) % DOT_COUNT;
    for (let i = 0; i < DOT_COUNT; i++) {
      const f = ((i + phase) % DOT_COUNT) / DOT_COUNT;
      const dd = f * reach;
      if (dd > dist - 2) {
        _s2.set(0, 0, 0);
      } else {
        const sc = (1 - f * 0.75) * 0.95;
        _s2.set(sc, 1, sc);
      }
      const px = car.x + ux * dd;
      const pz = car.z + uz * dd;
      const gy = Math.max(groundInfo(px, pz).h, -0.9) + 0.12;
      _p2.set(px, gy, pz);
      _m2.compose(_p2, _q2, _s2);
      d.setMatrixAt(i, _m2);
    }
    d.instanceMatrix.needsUpdate = true;
  });


  return (
    <>
      <group ref={group} visible={!!target}>
        <mesh rotation-x={Math.PI / 2} material={arrowMat}>
          <coneGeometry args={[0.45, 1.15, 6]} />
        </mesh>
        <mesh position={[0, -0.8, 0]} rotation-x={Math.PI / 2} material={arrowMat}>
          <cylinderGeometry args={[0.14, 0.14, 0.5, 6]} />
        </mesh>
        <Html position={[0, 1.3, 0]} center zIndexRange={[40, 0]} style={{ pointerEvents: 'none' }}>
          <div className="gps-chip">
            <span className="gps-dot" />
            <span>{target?.title}</span>
            <span className="gps-dist">{dist} m</span>
          </div>
        </Html>
      </group>
      <instancedMesh ref={dots} args={[dotGeo, dotMat, DOT_COUNT]} frustumCulled={false} />
    </>
  );
}

export const padProgressOf = (p: number) => clamp(p, 0, 1);
