import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { buildTerrainGeometry } from './terrain';
import { getWorld } from './world';
import { mulberry32, TAU } from './utils';

export const SUN_DIR = new THREE.Vector3(-0.55, 0.25, -0.8).normalize();
export const FOG_COLOR = '#8E5F93';

export function Lighting() {
  return (
    <>
      <color attach="background" args={['#2A1C4E']} />
      <fog attach="fog" args={[FOG_COLOR, 110, 420]} />
      <hemisphereLight args={['#9B7BD6', '#E29A5C', 1.1]} />
      <directionalLight
        position={[SUN_DIR.x * 100, SUN_DIR.y * 100, SUN_DIR.z * 100]}
        color="#FFC08A"
        intensity={2.2}
      />
      <ambientLight color="#C4ABE4" intensity={0.3} />
    </>
  );
}

export function Terrain() {
  const world = getWorld();
  const geo = useMemo(() => buildTerrainGeometry(world.roads), [world]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors roughness={0.94} metalness={0} />
    </mesh>
  );
}

const SEA_VERT = /* glsl */ `
uniform float uTime;
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  wp.y += sin(wp.x * 0.25 + uTime * 0.9) * 0.12 + sin(wp.z * 0.2 - uTime * 0.7 + wp.x * 0.1) * 0.1;
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const SEA_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uFoam;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform vec3 uFogColor;
varying vec3 vWorld;
void main() {
  vec2 p = vWorld.xz;
  float d = length(p);
  float mask = 1.0 - smoothstep(121.6, 155.2, d);
  float h = mask * 2.6 - 10.0 * (1.0 - mask);
  float shallow = smoothstep(-3.0, 0.4, h);
  vec3 col = mix(uDeep, uShallow, shallow * shallow);
  float rip = sin(p.x * 0.9 + uTime * 1.4) * sin(p.y * 0.8 - uTime * 1.1);
  col += 0.05 * rip;
  vec2 sdir = normalize(uSunDir.xz);
  float along = dot(p, sdir);
  float cross_t = abs(p.x * (-sdir.y) + p.y * sdir.x);
  float streak = exp(-cross_t * cross_t / 70.0) * smoothstep(-10.0, 90.0, along) * (0.6 + 0.3 * sin(uTime * 1.3 + along * 0.5));
  col += uSunColor * streak * 0.75;
  float foamBand = smoothstep(-1.6, -0.3, h) * (1.0 - smoothstep(0.0, 0.5, h));
  float fn = sin(p.x * 1.7 + uTime * 1.6) * sin(p.y * 1.3 - uTime * 1.2) + 0.5 * sin(p.x * 3.1 - uTime * 2.0 + p.y * 2.2);
  float foam = foamBand * clamp(0.55 + 0.45 * fn, 0.0, 1.0);
  col = mix(col, uFoam, foam * 0.85);
  float fogF = smoothstep(160.0, 520.0, distance(vWorld, cameraPosition));
  col = mix(col, uFogColor, fogF);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function Sea() {
  const geo = useMemo(() => new THREE.PlaneGeometry(720, 720, 96, 96), []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SEA_VERT,
        fragmentShader: SEA_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color('#2A2058') },
          uShallow: { value: new THREE.Color('#6B6FD0') },
          uFoam: { value: new THREE.Color('#F6F0FF') },
          uSunColor: { value: new THREE.Color('#FFC48A') },
          uSunDir: { value: SUN_DIR },
          uFogColor: { value: new THREE.Color('#E8935A') },
        },
      }),
    [],
  );
  useFrame((st) => {
    mat.uniforms.uTime.value = st.clock.elapsedTime;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0} geometry={geo} material={mat} frustumCulled={false} />
  );
}

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float t = d.y;
  vec3 col = mix(uHorizon, uMid, smoothstep(-0.03, 0.2, t));
  col = mix(col, uZenith, smoothstep(0.15, 0.7, t));
  float sd = dot(d, normalize(uSunDir));
  float disk = smoothstep(0.978, 0.992, sd);
  float glow = pow(max(sd, 0.0), 12.0) * 0.55 + pow(max(sd, 0.0), 3.0) * 0.18;
  col += uSunColor * (disk * 1.6 + glow);
  col = mix(col, uHorizon * 0.85, smoothstep(0.0, -0.12, t));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function Sky() {
  const geo = useMemo(() => new THREE.SphereGeometry(520, 32, 16), []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZenith: { value: new THREE.Color('#2A1B5E') },
          uMid: { value: new THREE.Color('#8E4F9E') },
          uHorizon: { value: new THREE.Color('#F0974F') },
          uSunColor: { value: new THREE.Color('#FFE0B0') },
          uSunDir: { value: SUN_DIR },
        },
      }),
    [],
  );
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={-10} />;
}

export function Clouds() {
  const { geo, mat, clouds, count } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: '#F2E8FA',
      emissive: '#B892E6',
      emissiveIntensity: 0.35,
      roughness: 1,
      flatShading: true,
      transparent: true,
      opacity: 0.9,
    });
    const rng = mulberry32(99);
    const clouds: { x: number; y: number; z: number; speed: number; items: { ox: number; oy: number; oz: number; s: number }[] }[] = [];
    let count = 0;
    for (let i = 0; i < 15; i++) {
      const a = rng() * TAU;
      const r = 40 + rng() * 200;
      const puffs = 3 + Math.floor(rng() * 3);
      const items = [];
      for (let j = 0; j < puffs; j++) {
        items.push({ ox: (rng() - 0.5) * 16, oy: (rng() - 0.5) * 2.5, oz: (rng() - 0.5) * 8, s: 3 + rng() * 5.5 });
      }
      clouds.push({ x: Math.cos(a) * r, y: 42 + rng() * 26, z: Math.sin(a) * r, speed: 0.6 + rng() * 0.9, items });
      count += puffs;
    }
    return { geo, mat, clouds, count };
  }, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useFrame((st) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = st.clock.elapsedTime;
    let i = 0;
    for (const c of clouds) {
      const cx = ((c.x + t * c.speed + 260) % 520) - 260;
      for (const p of c.items) {
        m.makeScale(p.s, p.s * 0.55, p.s * 0.8);
        m.setPosition(cx + p.ox, c.y + p.oy, c.z + p.oz);
        mesh.setMatrixAt(i++, m);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}

const AMB_VERT = /* glsl */ `
attribute float aPhase;
uniform float uTime;
varying float vA;
void main() {
  vec3 p = position;
  p.x += sin(uTime * 0.3 + aPhase) * 2.0;
  p.y += sin(uTime * 0.5 + aPhase * 1.3) * 1.5;
  p.z += cos(uTime * 0.25 + aPhase) * 2.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (5.0 + 4.0 * sin(aPhase * 3.0)) * (120.0 / max(1.0, -mv.z));
  vA = 0.35 + 0.35 * sin(uTime * 1.5 + aPhase * 2.0);
  gl_Position = projectionMatrix * mv;
}`;

const AMB_FRAG = /* glsl */ `
varying float vA;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d) * vA;
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.75, 0.55, 1.2, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function AmbientParticles() {
  const { geo, mat } = useMemo(() => {
    const n = 220;
    const pos = new Float32Array(n * 3);
    const phase = new Float32Array(n);
    const rng = mulberry32(5);
    for (let i = 0; i < n; i++) {
      const a = rng() * TAU;
      const r = rng() * 95;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 2 + rng() * 28;
      pos[i * 3 + 2] = Math.sin(a) * r;
      phase[i] = rng() * TAU;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: AMB_VERT,
      fragmentShader: AMB_FRAG,
      uniforms: { uTime: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo, mat };
  }, []);
  useFrame((st) => {
    mat.uniforms.uTime.value = st.clock.elapsedTime;
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}
