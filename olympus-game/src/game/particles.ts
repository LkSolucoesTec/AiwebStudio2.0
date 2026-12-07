import * as THREE from 'three';

const SMOKE_VERT = /* glsl */ `
attribute float aSize;
attribute float aAlpha;
attribute vec3 aColor;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vAlpha = aAlpha;
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * (330.0 / max(1.0, -mv.z));
  gl_Position = projectionMatrix * mv;
}`;

const SMOKE_FRAG = /* glsl */ `
varying float vAlpha;
varying vec3 vColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.12, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Pooled soft particles (smoke, splashes, confetti). CPU-simulated, 240 points. */
export class SmokeSystem {
  readonly count = 240;
  readonly points: THREE.Points;
  private geo: THREE.BufferGeometry;
  private pos: Float32Array;
  private col: Float32Array;
  private size: Float32Array;
  private alpha: Float32Array;
  private vel: Float32Array;
  private life: Float32Array;
  private maxLife: Float32Array;
  private baseSize: Float32Array;
  private next = 0;

  constructor() {
    const n = this.count;
    this.pos = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.size = new Float32Array(n);
    this.alpha = new Float32Array(n);
    this.vel = new Float32Array(n * 3);
    this.life = new Float32Array(n);
    this.maxLife = new Float32Array(n);
    this.baseSize = new Float32Array(n);
    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3));
    this.geo.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    this.geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: SMOKE_VERT,
      fragmentShader: SMOKE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    this.points = new THREE.Points(this.geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }

  emit(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    size: number,
    life: number,
    r: number,
    g: number,
    b: number,
  ) {
    const i = this.next;
    this.next = (i + 1) % this.count;
    this.pos[i * 3] = x;
    this.pos[i * 3 + 1] = y;
    this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx;
    this.vel[i * 3 + 1] = vy;
    this.vel[i * 3 + 2] = vz;
    this.col[i * 3] = r;
    this.col[i * 3 + 1] = g;
    this.col[i * 3 + 2] = b;
    this.baseSize[i] = size;
    this.size[i] = size * 0.6;
    this.alpha[i] = 1;
    this.life[i] = life;
    this.maxLife[i] = life;
  }

  update(dt: number) {
    const n = this.count;
    for (let i = 0; i < n; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        this.alpha[i] = 0;
        this.size[i] = 0;
        continue;
      }
      const t = 1 - this.life[i] / this.maxLife[i];
      const j = i * 3;
      this.pos[j] += this.vel[j] * dt;
      this.pos[j + 1] += this.vel[j + 1] * dt;
      this.pos[j + 2] += this.vel[j + 2] * dt;
      this.vel[j + 1] += 1.4 * dt;
      const drag = 1 - 2.4 * dt;
      this.vel[j] *= drag;
      this.vel[j + 1] *= drag;
      this.vel[j + 2] *= drag;
      this.size[i] = this.baseSize[i] * (0.6 + t * 2.0);
      this.alpha[i] = (1 - t) * (1 - t) * 0.6;
    }
    (this.geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (this.geo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;
    (this.geo.attributes.aAlpha as THREE.BufferAttribute).needsUpdate = true;
    (this.geo.attributes.aColor as THREE.BufferAttribute).needsUpdate = true;
  }
}

export const smoke = new SmokeSystem();

const _c = new THREE.Color();
export const SMOKE_LILAC = _c.set('#E9DDF8').clone();
export const SMOKE_VIOLET = new THREE.Color('#8B5CF6');
export const SMOKE_SAND = new THREE.Color('#D8C6A3');
export const SMOKE_WATER = new THREE.Color('#BFE3F5');
export const SMOKE_GOLD = new THREE.Color('#FFD27A');

export function burst(
  x: number,
  y: number,
  z: number,
  n: number,
  color: THREE.Color,
  speed: number,
  size: number,
  life: number,
) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const u = Math.random();
    const sp = speed * (0.4 + 0.6 * Math.random());
    smoke.emit(
      x + (Math.random() - 0.5) * 0.6,
      y + 0.2 + Math.random() * 0.4,
      z + (Math.random() - 0.5) * 0.6,
      Math.cos(a) * sp * (1 - u * 0.5),
      sp * u * 0.9 + 0.8,
      Math.sin(a) * sp * (1 - u * 0.5),
      size * (0.7 + Math.random() * 0.6),
      life * (0.7 + Math.random() * 0.6),
      color.r,
      color.g,
      color.b,
    );
  }
}

/** Glowing tire marks: instanced additive quads that fade to black. */
export class TireMarks {
  readonly count = 256;
  readonly mesh: THREE.InstancedMesh;
  private alpha: Float32Array;
  private next = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private sc = new THREE.Vector3(1, 1, 1);
  private color = new THREE.Color();
  private anyAlive = false;

  constructor() {
    const geo = new THREE.PlaneGeometry(0.34, 0.8);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, this.count);
    this.mesh.frustumCulled = false;
    this.alpha = new Float32Array(this.count);
    this.m.makeScale(0, 0, 0);
    for (let i = 0; i < this.count; i++) {
      this.mesh.setMatrixAt(i, this.m);
      this.mesh.setColorAt(i, this.color.setRGB(0, 0, 0));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  add(x: number, y: number, z: number, qx: number, qy: number, qz: number, qw: number) {
    const i = this.next;
    this.next = (i + 1) % this.count;
    this.p.set(x, y, z);
    this.q.set(qx, qy, qz, qw);
    this.m.compose(this.p, this.q, this.sc);
    this.mesh.setMatrixAt(i, this.m);
    this.alpha[i] = 1;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.anyAlive = true;
  }

  update(dt: number) {
    if (!this.anyAlive) return;
    let any = false;
    for (let i = 0; i < this.count; i++) {
      const a = this.alpha[i];
      if (a <= 0) continue;
      const na = a - dt / 7;
      this.alpha[i] = na > 0 ? na : 0;
      if (na > 0) any = true;
      const k = Math.max(0, na);
      this.mesh.setColorAt(i, this.color.setRGB(0.75 * k, 0.42 * k, 1.3 * k));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.anyAlive = any;
  }
}

export const tireMarks = new TireMarks();
