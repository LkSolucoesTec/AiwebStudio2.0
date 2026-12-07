import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { car, shake, cameraSnap } from './carSim';
import { terrainHeight } from './terrain';
import { useGame } from './store';
import { damp, dampAngle, lerp, smoothstep } from './utils';

const lookTarget = new THREE.Vector3();

export function CameraRig() {
  const { camera } = useThree();
  const st = useRef({
    yaw: 0,
    px: 0,
    py: 20,
    pz: 80,
    fov: 60,
    look: 0,
    garage: 0,
    init: false,
    snapNext: true,
  }).current;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = car;
    if (cameraSnap.requested || st.snapNext) {
      cameraSnap.requested = false;
      st.snapNext = false;
      st.yaw = s.yaw;
      st.px = s.x - Math.sin(s.yaw) * 11;
      st.py = s.y + 7;
      st.pz = s.z - Math.cos(s.yaw) * 11;
      st.init = true;
    }
    st.yaw = dampAngle(st.yaw, s.yaw, 3.2, dt);
    const spd = Math.hypot(s.vx, s.vz);
    const inGarage = useGame.getState().activeStationId ? 1 : 0;
    st.garage = damp(st.garage, inGarage, 2.2, dt);
    const targetFov = 58 + 14 * smoothstep(5, 34, spd) + 6 * s.boostAmt - 10 * st.garage;
    st.fov = damp(st.fov, targetFov, 4, dt);
    const dist = lerp(11, 7.5, st.garage);
    const height = lerp(7, 3.2, st.garage);
    const gy = st.yaw + st.garage * 0.95;
    let dx = s.x - Math.sin(gy) * dist;
    let dz = s.z - Math.cos(gy) * dist;
    let dy = s.y + height;
    const clearance = terrainHeight(dx, dz) + 2.2;
    if (dy < clearance) dy = clearance;
    st.px = damp(st.px, dx, 6, dt);
    st.py = damp(st.py, dy, 6, dt);
    st.pz = damp(st.pz, dz, 6, dt);
    st.look = damp(st.look, spd * 0.18 * (1 - st.garage), 4, dt);

    shake.amount = Math.max(0, shake.amount - dt * 2.6);
    const sh = shake.amount * shake.amount;
    const ox = (Math.random() - 0.5) * sh * 0.7;
    const oy = (Math.random() - 0.5) * sh * 0.5;
    const oz = (Math.random() - 0.5) * sh * 0.7;
    camera.position.set(st.px + ox, st.py + oy, st.pz + oz);
    lookTarget.set(
      s.x + Math.sin(s.yaw) * st.look,
      s.y + 1.2 - st.garage * 0.3,
      s.z + Math.cos(s.yaw) * st.look,
    );
    camera.lookAt(lookTarget);
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.isPerspectiveCamera) {
      cam.fov = st.fov;
      cam.updateProjectionMatrix();
    }
  });
  return null;
}
