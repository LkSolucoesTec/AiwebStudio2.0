import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { car } from './carSim';
import { groundInfo } from './world';
import { clamp } from './utils';

function radialTexture(inner: string, mid: string, outer: string) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.5, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

interface WheelProps {
  x: number;
  z: number;
  front: boolean;
}

function Wheel({ x, z, front }: WheelProps) {
  const pivot = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  useFrame(() => {
    if (pivot.current && front) pivot.current.rotation.y = car.steer * 0.45;
    if (spin.current) spin.current.rotation.x = car.wheelAngle;
  });
  const out = x > 0 ? 0.17 : -0.17;
  return (
    <group position={[x, 0.42, z]} ref={pivot}>
      <group ref={spin} rotation={[0, 0, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.42, 0.32, 16]} />
          <meshStandardMaterial color="#2A2438" roughness={0.9} />
        </mesh>
        <mesh position={[0, out, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.05, 12]} />
          <meshStandardMaterial color="#C4ABE4" metalness={0.7} roughness={0.3} emissive="#8B5CF6" emissiveIntensity={0.3} />
        </mesh>
      </group>
      {/* fender */}
      <mesh position={[x > 0 ? -0.02 : 0.02, 0.22, 0]}>
        <boxGeometry args={[0.44, 0.16, 1.1]} />
        <meshStandardMaterial color="#8B5CF6" emissive="#6D3FE0" emissiveIntensity={0.3} roughness={0.5} />
      </mesh>
    </group>
  );
}

const GOLD = { color: '#E8C170', metalness: 0.9, roughness: 0.3, emissive: '#E8C170', emissiveIntensity: 0.15 };

export function Car() {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const shadowMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);

  const glowTex = useMemo(() => radialTexture('rgba(190,150,255,0.95)', 'rgba(139,92,246,0.5)', 'rgba(139,92,246,0)'), []);
  const shadowTex = useMemo(() => radialTexture('rgba(10,6,24,0.8)', 'rgba(10,6,24,0.45)', 'rgba(10,6,24,0)'), []);
  const shadowGeo = useMemo(() => new THREE.PlaneGeometry(2.6, 4.6).rotateX(-Math.PI / 2), []);
  const glowGeo = useMemo(() => new THREE.PlaneGeometry(3.0, 5.0).rotateX(-Math.PI / 2), []);
  const spotTarget = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, -0.6, 16);
    return o;
  }, []);

  useFrame((state) => {
    const s = car;
    const g = root.current;
    if (!g) return;
    g.position.set(s.x, s.y, s.z);
    g.rotation.set(s.pitch, s.yaw, s.roll, 'YXZ');
    if (body.current) {
      body.current.position.y = clamp(s.bounce * 0.09, -0.25, 0.25);
      body.current.rotation.set(s.dynPitch, 0, s.dynRoll);
    }
    if (shadow.current && shadowMat.current) {
      const gi = groundInfo(s.x, s.z);
      const gy = Math.max(gi.h, -0.9);
      const hgt = clamp(s.y - gy, 0, 14);
      shadow.current.position.set(s.x, gy + 0.06, s.z);
      shadow.current.rotation.set(s.groundPitch, s.yaw, s.groundRoll, 'YXZ');
      const sc = 1 - hgt * 0.045;
      shadow.current.scale.set(sc, 1, sc);
      shadowMat.current.opacity = 0.75 * (1 - hgt / 14);
    }
    if (glowMat.current) {
      glowMat.current.opacity = 0.5 + 0.15 * Math.sin(state.clock.elapsedTime * 5) + s.boostAmt * 0.3;
    }
  });

  return (
    <>
      <mesh ref={shadow} geometry={shadowGeo}>
        <meshBasicMaterial ref={shadowMat} map={shadowTex} transparent depthWrite={false} />
      </mesh>
      <group ref={root}>
        <group ref={body}>
          <RoundedBox args={[1.65, 0.38, 3.4]} radius={0.16} position={[0,0.72,0]}><meshStandardMaterial color="#171020" metalness={0.75} roughness={0.25}/></RoundedBox>
          <RoundedBox args={[1.5,0.85,0.22]} radius={0.08} position={[0,1.15,0.75]}><meshStandardMaterial {...GOLD}/></RoundedBox>
          {[-1,1].map(side => <group key={side} position={[side*0.82,0.65,0]}>
            <mesh rotation={[0,0,Math.PI/2]}><torusGeometry args={[0.55,0.09,12,32]}/><meshStandardMaterial {...GOLD}/></mesh>
            <mesh rotation={[0,Math.PI/2,0]}><torusGeometry args={[0.42,0.07,12,32]}/><meshStandardMaterial color="#B74DFF" emissive="#763AFF" emissiveIntensity={3}/></mesh>
            <RoundedBox args={[0.14,0.55,2.2]} radius={0.06} position={[0,0.4,-0.3]}><meshStandardMaterial {...GOLD}/></RoundedBox>
            <mesh position={[0,0,-1.35]} rotation={[Math.PI/2,0,0]}><coneGeometry args={[0.24,0.65,8]}/><meshStandardMaterial color="#B74DFF" emissive="#763AFF" emissiveIntensity={3}/></mesh>
          </group>)}
          <mesh position={[0,1.38,1.05]}><octahedronGeometry args={[0.42]}/><meshStandardMaterial color="#D7B8FF" emissive="#763AFF" emissiveIntensity={2} metalness={0.5}/></mesh>
          <RoundedBox args={[1.05,0.55,0.6]} radius={0.12} position={[0,1.05,-0.65]}><meshStandardMaterial color="#34214D" metalness={0.4}/></RoundedBox>
          {/* underglow */}
          <mesh geometry={glowGeo} position={[0, 0.05, 0]}>
            <meshBasicMaterial ref={glowMat} map={glowTex} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} color="#8B5CF6" />
          </mesh>
          <pointLight position={[0, 0.45, 0]} color="#8B5CF6" intensity={7} distance={7} decay={2} />
          <spotLight position={[0, 1.1, 1.3]} target={spotTarget} angle={0.52} penumbra={0.65} intensity={70} distance={48} decay={1.6} color="#FFE7C2" />
          <primitive object={spotTarget} />
        </group>
      </group>
    </>
  );
}