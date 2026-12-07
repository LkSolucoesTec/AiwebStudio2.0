import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getWorld, type House, type Tree, type Column, type Knockable } from './world';
import { TEMPLE, VIEW_HILL } from './layout';
import { terrainHeight } from './terrain';
import { clamp, easeOutBack } from './utils';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();
const _c = new THREE.Color();
const _axis = new THREE.Vector3();

export function compose(
  m: THREE.Matrix4,
  x: number,
  y: number,
  z: number,
  yaw: number,
  sx: number,
  sy: number,
  sz: number,
  pitch = 0,
  roll = 0,
) {
  _e.set(pitch, yaw, roll, 'YXZ');
  _q.setFromEuler(_e);
  _p.set(x, y, z);
  _s.set(sx, sy, sz);
  m.compose(_p, _q, _s);
  return m;
}

export function localToWorld(cx: number, cz: number, yaw: number, lx: number, lz: number): [number, number] {
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const rx = Math.cos(yaw);
  const rz = -Math.sin(yaw);
  return [cx + rx * lx + fx * lz, cz + rz * lx + fz * lz];
}

interface InstancedProps<T> {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: T[];
  place: (item: T, m: THREE.Matrix4, i: number) => void;
  color?: (item: T, i: number) => THREE.Color;
}

function Instanced<T>({ geometry, material, items, place, color }: InstancedProps<T>) {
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

const MARBLE = '#F1ECF8';

/** Triangular prism: ridge along X (length 1), apex at y=+1, base at y=-0.5 (z ± 0.866). */
export function pedimentGeometry() {
  const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1);
  g.rotateZ(Math.PI / 2);
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Wedge ramp: slope rises along +z from y=0 at z=0 to y=height at z=length. Bottom buried at -6. */
function wedgeGeometry(width: number, length: number, height: number) {
  const hw = width / 2;
  const b = -6;
  const v = [
    [hw, 0, 0], [-hw, 0, 0], [-hw, height, length],
    [hw, 0, 0], [-hw, height, length], [hw, height, length],
    [-hw, b, length], [hw, b, length], [hw, height, length],
    [-hw, b, length], [hw, height, length], [-hw, height, length],
    [-hw, 0, 0], [-hw, b, 0], [-hw, b, length],
    [-hw, 0, 0], [-hw, b, length], [-hw, height, length],
    [hw, 0, 0], [hw, b, length], [hw, b, 0],
    [hw, 0, 0], [hw, height, length], [hw, b, length],
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3));
  g.computeVertexNormals();
  return g;
}

function Houses() {
  const houses = getWorld().houses;
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const dome = useMemo(() => new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), []);
  const finial = useMemo(() => new THREE.CylinderGeometry(0.06, 0.11, 0.55, 6), []);
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), []);
  const domeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.15 }), []);
  const trimMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }), []);
  const goldMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#E8C170', metalness: 0.9, roughness: 0.3, emissive: '#E8C170', emissiveIntensity: 0.3 }), []);
  const shadowMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#1a1030', transparent: true, opacity: 0.28, depthWrite: false }),
    [],
  );
  const shadowGeo = useMemo(() => new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2), []);

  const domed = useMemo(() => houses.filter((h) => h.dome !== 0), [houses]);
  const windows = useMemo(() => houses.flatMap((h) => [h, h]), [houses]);

  const wallColor = (h: House) => _c.setHSL(0.74, 0.18, 0.94 + 0.04 * Math.sin(h.x * 12.9 + h.z * 7.1));
  const domeColor = (h: House) => _c.set(h.dome === 2 ? '#7C5CE0' : '#2F5FD0');
  const doorColor = (h: House) => _c.set(h.dome === 2 ? '#6D4BC2' : h.dome === 1 ? '#2F5FD0' : '#3B4FC9');
  const winColor = () => _c.set('#2E3A8C');

  return (
    <>
      <Instanced
        geometry={box}
        material={wallMat}
        items={houses}
        place={(h, m) => compose(m, h.x, h.y + h.h / 2 - 0.15, h.z, h.yaw, h.w, h.h, h.d)}
        color={wallColor}
      />
      <Instanced
        geometry={box}
        material={trimMat}
        items={domed}
        place={(h, m) => compose(m, h.x, h.y + h.h - 0.15, h.z, h.yaw, h.w + 0.3, 0.2, h.d + 0.3)}
      />
      <Instanced
        geometry={dome}
        material={domeMat}
        items={domed}
        place={(h, m) => compose(m, h.x, h.y + h.h - 0.05, h.z, h.yaw, h.domeR * 2, h.domeR * 1.7, h.domeR * 2)}
        color={domeColor}
      />
      <Instanced
        geometry={finial}
        material={goldMat}
        items={domed}
        place={(h, m) => compose(m, h.x, h.y + h.h - 0.05 + h.domeR * 1.7 + 0.2, h.z, 0, 1, 1, 1)}
      />
      <Instanced
        geometry={box}
        material={trimMat}
        items={houses}
        place={(h, m) => {
          const [x, z] = localToWorld(h.x, h.z, h.yaw, 0, h.d / 2 + 0.06);
          compose(m, x, h.y + 0.75, z, h.yaw, 0.95, 1.7, 0.12);
        }}
        color={doorColor}
      />
      <Instanced
        geometry={box}
        material={trimMat}
        items={windows}
        place={(h, m, i) => {
          const [x, z] = localToWorld(h.x, h.z, h.yaw, (i % 2 === 0 ? -1 : 1) * h.w * 0.3, h.d / 2 + 0.05);
          compose(m, x, h.y + h.h * 0.62, z, h.yaw, 0.6, 0.6, 0.1);
        }}
        color={winColor}
      />
      <Instanced
        geometry={shadowGeo}
        material={shadowMat}
        items={houses}
        place={(h, m) => compose(m, h.x, h.y + 0.05, h.z, h.yaw, h.w * 0.75, 1, h.d * 0.75)}
      />
    </>
  );
}

function Trees() {
  const trees = getWorld().trees;
  const trunk = useMemo(() => new THREE.CylinderGeometry(0.12, 0.2, 1, 6), []);
  const cone = useMemo(() => new THREE.ConeGeometry(1, 1, 7), []);
  const blob = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const trunkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5B4338', roughness: 0.9 }), []);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, flatShading: true }), []);
  const shadowGeo = useMemo(() => new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2), []);
  const shadowMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#1a1030', transparent: true, opacity: 0.26, depthWrite: false }),
    [],
  );
  const cypress = useMemo(() => trees.filter((t) => t.kind === 0), [trees]);
  const cypress2 = useMemo(() => cypress.flatMap((t) => [t, t]), [cypress]);
  const olive = useMemo(() => trees.filter((t) => t.kind === 1), [trees]);
  const olive2 = useMemo(() => olive.flatMap((t) => [t, t]), [olive]);
  const cypColor = (t: Tree) => _c.setHSL(0.36, 0.32, 0.22 + 0.06 * Math.sin(t.x * 3.1));
  const oliveColor = (t: Tree) => _c.setHSL(0.24, 0.18, 0.52 + 0.08 * Math.sin(t.z * 2.3));

  return (
    <>
      <Instanced
        geometry={trunk}
        material={trunkMat}
        items={trees}
        place={(t, m) => compose(m, t.x, t.y + (t.kind === 0 ? 0.5 : 0.85) * t.scale, t.z, 0, t.scale, (t.kind === 0 ? 1.0 : 1.7) * t.scale, t.scale)}
      />
      <Instanced
        geometry={cone}
        material={leafMat}
        items={cypress2}
        place={(t, m, i) => {
          if (i % 2 === 0) compose(m, t.x, t.y + 0.8 * t.scale + 2.3 * t.scale, t.z, t.rot, 1.1 * t.scale, 4.6 * t.scale, 1.1 * t.scale);
          else compose(m, t.x, t.y + 0.8 * t.scale + 4.1 * t.scale, t.z, t.rot, 0.75 * t.scale, 2.4 * t.scale, 0.75 * t.scale);
        }}
        color={cypColor}
      />
      <Instanced
        geometry={blob}
        material={leafMat}
        items={olive2}
        place={(t, m, i) => {
          if (i % 2 === 0) compose(m, t.x, t.y + 2.5 * t.scale, t.z, t.rot, 1.7 * t.scale, 1.35 * t.scale, 1.7 * t.scale);
          else {
            const [x, z] = localToWorld(t.x, t.z, t.rot, 0.9 * t.scale, 0.4 * t.scale);
            compose(m, x, t.y + 3.0 * t.scale, z, t.rot, 1.1 * t.scale, 0.9 * t.scale, 1.1 * t.scale);
          }
        }}
        color={oliveColor}
      />
      <Instanced
        geometry={shadowGeo}
        material={shadowMat}
        items={trees}
        place={(t, m) => compose(m, t.x, t.y + 0.05, t.z, 0, 1.5 * t.scale, 1, 1.5 * t.scale)}
      />
    </>
  );
}

function Columns() {
  const columns = getWorld().columns;
  const shaft = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 10), []);
  const cap = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: MARBLE, roughness: 0.8 }), []);
  return (
    <>
      <Instanced
        geometry={shaft}
        material={mat}
        items={columns}
        place={(c: Column, m) => compose(m, c.x, c.y + c.h / 2, c.z, 0, c.r, c.h, c.r)}
      />
      <Instanced
        geometry={cap}
        material={mat}
        items={columns}
        place={(c: Column, m) => compose(m, c.x, c.y + c.h + 0.12, c.z, 0, c.r * 2.9, 0.24, c.r * 2.9)}
      />
      <Instanced
        geometry={cap}
        material={mat}
        items={columns}
        place={(c: Column, m) => compose(m, c.x, c.y + 0.1, c.z, 0, c.r * 2.9, 0.2, c.r * 2.9)}
      />
    </>
  );
}

function Temple() {
  const world = getWorld();
  const y = world.templeY;
  const ped = useMemo(() => pedimentGeometry(), []);
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const orb = useRef<THREE.Mesh>(null);
  useFrame((st) => {
    const t = st.clock.elapsedTime;
    if (ring1.current) ring1.current.rotation.set(Math.PI / 2 + Math.sin(t * 0.4) * 0.25, t * 0.35, 0);
    if (ring2.current) ring2.current.rotation.set(Math.PI / 2 + Math.cos(t * 0.3) * 0.35, -t * 0.25, 0);
    if (orb.current) orb.current.position.y = 12.5 + Math.sin(t * 1.2) * 0.35;
  });
  return (
    <group position={[TEMPLE.x, y, TEMPLE.z]}>
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[20, 0.4, 20]} />
        <meshStandardMaterial color={MARBLE} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[17.5, 0.4, 17.5]} />
        <meshStandardMaterial color={MARBLE} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[15, 0.4, 15]} />
        <meshStandardMaterial color={MARBLE} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.2 + 3, 0]}>
        <boxGeometry args={[9, 6, 9]} />
        <meshStandardMaterial color="#F4F0F8" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.2 + 6.4, 0]} rotation-y={Math.PI / 4}>
        <boxGeometry args={[6.4, 0.8, 6.4]} />
        <meshStandardMaterial color="#E8C170" metalness={0.8} roughness={0.35} emissive="#E8C170" emissiveIntensity={0.35} />
      </mesh>
      <mesh position={[0, 1.2 + 6.8, 0]}>
        <boxGeometry args={[15.6, 0.7, 15.6]} />
        <meshStandardMaterial color={MARBLE} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.2 + 7.15 + 1.1, 6.9]} geometry={ped} scale={[15.6, 2.2, 1.6]}>
        <meshStandardMaterial color={MARBLE} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.2 + 7.15 + 1.1, -6.9]} geometry={ped} scale={[15.6, 2.2, 1.6]}>
        <meshStandardMaterial color={MARBLE} roughness={0.8} />
      </mesh>
      <mesh ref={orb} position={[0, 12.5, 0]}>
        <sphereGeometry args={[1.3, 18, 14]} />
        <meshStandardMaterial color="#E8C170" metalness={0.85} roughness={0.25} emissive="#E8C170" emissiveIntensity={1.1} />
      </mesh>
      <mesh ref={ring1} position={[0, 12.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.8, 0.12, 10, 48]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={2.6} />
      </mesh>
      <mesh ref={ring2} position={[0, 12.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.8, 0.08, 10, 48]} />
        <meshStandardMaterial color="#C4ABE4" emissive="#C4ABE4" emissiveIntensity={1.8} />
      </mesh>
      <pointLight position={[0, 12.5, 0]} color="#8B5CF6" intensity={30} distance={30} decay={1.8} />
    </group>
  );
}

function Ramps() {
  const ramps = getWorld().ramps;
  return (
    <>
      {ramps.map((r) => {
        const slopeLen = Math.hypot(r.length, r.height);
        const ang = Math.atan2(r.height, r.length);
        return (
          <group key={r.id} position={[r.x, r.baseY, r.z]} rotation-y={r.yaw}>
            <mesh geometry={wedgeGeometry(r.width, r.length, r.height)}>
              <meshStandardMaterial color={MARBLE} roughness={0.8} />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * (r.width / 2 - 0.18), r.height / 2 + 0.06, r.length / 2]}
                rotation-x={-ang}
              >
                <boxGeometry args={[0.26, 0.08, slopeLen]} />
                <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={2.2} />
              </mesh>
            ))}
            <mesh position={[0, 0.03, 0.35]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[r.width, 0.7]} />
              <meshStandardMaterial color="#E8C170" emissive="#E8C170" emissiveIntensity={1.2} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

function Belvedere() {
  const y = terrainHeight(VIEW_HILL.x, VIEW_HILL.z);
  return (
    <group position={[VIEW_HILL.x, y, VIEW_HILL.z]}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[6.2, 6.6, 0.35, 24]} />
        <meshStandardMaterial color={MARBLE} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[4.2, 4.5, 40]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#8B5CF6" emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
}

function Knockables() {
  const all = getWorld().knockables;
  const cones = useMemo(() => all.filter((k) => k.kind === 'cone'), [all]);
  const cols = useMemo(() => all.filter((k) => k.kind === 'column'), [all]);
  const coneGeo = useMemo(() => {
    const g = new THREE.ConeGeometry(0.45, 1.1, 10);
    g.translate(0, 0.55, 0);
    return g;
  }, []);
  const colGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.3, 0.35, 2.3, 10);
    g.translate(0, 1.15, 0);
    return g;
  }, []);
  const coneMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#F6F2FB', roughness: 0.5, emissive: '#8B5CF6', emissiveIntensity: 0.35 }), []);
  const colMat = useMemo(() => new THREE.MeshStandardMaterial({ color: MARBLE, roughness: 0.7, emissive: '#C4ABE4', emissiveIntensity: 0.15 }), []);
  const coneRef = useRef<THREE.InstancedMesh>(null);
  const colRef = useRef<THREE.InstancedMesh>(null);

  useFrame(() => {
    const now = performance.now();
    const place = (mesh: THREE.InstancedMesh | null, list: Knockable[]) => {
      if (!mesh) return;
      for (let i = 0; i < list.length; i++) {
        const k = list[i];
        if (!k.hit) {
          compose(_m, k.x, k.y, k.z, k.yaw, 1, 1, 1);
        } else {
          const t = clamp((now - k.hitAt) / 650, 0, 1);
          const ang = easeOutBack(t) * 1.5;
          _axis.set(k.dirZ, 0, -k.dirX).normalize();
          _q.setFromAxisAngle(_axis, ang);
          _p.set(k.x + k.dirX * t * 0.9, k.y, k.z + k.dirZ * t * 0.9);
          _s.set(1, 1, 1);
          _m.compose(_p, _q, _s);
        }
        mesh.setMatrixAt(i, _m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };
    place(coneRef.current, cones);
    place(colRef.current, cols);
  });

  useLayoutEffect(() => {
    const init = (mesh: THREE.InstancedMesh | null, list: Knockable[]) => {
      if (!mesh) return;
      list.forEach((k, i) => {
        compose(_m, k.x, k.y, k.z, k.yaw, 1, 1, 1);
        mesh.setMatrixAt(i, _m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    init(coneRef.current, cones);
    init(colRef.current, cols);
  }, [cones, cols]);

  return (
    <>
      {cones.length > 0 && <instancedMesh ref={coneRef} args={[coneGeo, coneMat, cones.length]} frustumCulled={false} />}
      {cols.length > 0 && <instancedMesh ref={colRef} args={[colGeo, colMat, cols.length]} frustumCulled={false} />}
    </>
  );
}

export function WorldProps() {
  return (
    <>
      <Houses />
      <Trees />
      <Columns />
      <Temple />
      <Ramps />
      <Belvedere />
      <Knockables />
    </>
  );
}
