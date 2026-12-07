import { Component, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import './styles.css';
import { PerformanceMonitor } from '@react-three/drei';
import { resolveContent, type GameContent, type Station } from './content';
import { buildWorld } from './world';
import { useGame } from './store';
import { bindInput } from './input';
import { audio } from './audio';
import { isTouchDevice } from './utils';
import { Lighting, Sky, Terrain, Sea, Clouds, AmbientParticles } from './Environment';
import { WorldProps } from './Props';
import { Garages, Gps } from './Garages';
import { Car } from './Car';
import { Director } from './Director';
import { CameraRig } from './CameraRig';
import { Effects } from './Effects';
import { smoke, tireMarks } from './particles';
import { HUD } from './hud/HUD';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#1A1233] p-6 text-center text-white">
          <div className="glass-panel max-w-[420px] p-7">
            <div className="font-display text-[26px]">A ilha desapareceu na névoa…</div>
            <p className="mt-2 text-[14px] text-[#E9E2F5]/80">
              Algo deu errado ao renderizar o jogo. Verifique se o navegador suporta WebGL e tente novamente.
            </p>
            <button type="button" className="btn-primary mt-5 justify-center" onClick={() => window.location.reload()}>
              Recarregar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Particles() {
  return (
    <>
      <primitive object={smoke.points} />
      <primitive object={tireMarks.mesh} />
    </>
  );
}

function Ready() {
  const frames = useMemo(() => ({ n: 0 }), []);
  useFrame(() => {
    if (frames.n < 3) {
      frames.n++;
      if (frames.n === 3) useGame.getState().setReady();
    }
  });
  return null;
}

export interface OlimpoGameProps {
  content?: Station[] | GameContent;
}

export function OlimpoGame({ content }: OlimpoGameProps) {
  const resolved = useMemo(() => resolveContent(content), [content]);
  const world = useMemo(() => buildWorld(resolved), [resolved]);
  const isTouch = useGame((s) => s.isTouch);
  useEffect(() => {
    const sync = () => useGame.getState().setIsTouch(isTouchDevice());
    const queries = [window.matchMedia("(any-pointer: coarse)"), window.matchMedia("(max-width: 900px)")];
    sync();
    window.addEventListener("resize", sync);
    queries.forEach(q => q.addEventListener("change", sync));
    return () => { window.removeEventListener("resize", sync); queries.forEach(q => q.removeEventListener("change", sync)); };
  }, []);
  const [hidden, setHidden] = useState(false);
  const quality = useGame((s) => s.quality);
  const setQuality = useGame((s) => s.setQuality);

  useEffect(() => {
    if (isTouchDevice() && (navigator.hardwareConcurrency ?? 8) <= 4) useGame.getState().setQuality('low');
    const unbind = bindInput();
    const startAudio = () => audio.start();
    window.addEventListener('pointerdown', startAudio, { once: true });
    window.addEventListener('keydown', startAudio, { once: true });
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    const t = setTimeout(() => useGame.getState().setReady(), 6000);
    return () => {
      unbind();
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
      document.removeEventListener('visibilitychange', onVis);
      clearTimeout(t);
    };
  }, []);

  const dpr: number | [number, number] = quality === 'high' ? (isTouch ? [1, 1.5] : [1, 2]) : 1;

  return (
    <ErrorBoundary>
      <div className="fixed inset-0 select-none overflow-hidden bg-[#1A1233]">
        <Canvas
          dpr={dpr}
          frameloop={hidden ? 'never' : 'always'}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }}
          camera={{ fov: 60, near: 0.3, far: 1100, position: [0, 20, 80] }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.05;
          }}
        >
          <PerformanceMonitor
            onDecline={() => setQuality('low')}
            onIncline={() => setQuality('high')}
            onFallback={() => setQuality('low')}
            flipflops={3}
          />
          <Lighting />
          <Sky />
          <Terrain />
          <Sea />
          <Clouds />
          {quality === 'high' && <AmbientParticles />}
          <WorldProps />
          <Garages content={resolved} />
          <Gps content={resolved} />
          <Director content={resolved} world={world} />
          <Car />
          <Particles />
          <CameraRig />
          <Ready />
          {quality === 'high' && <Effects />}
        </Canvas>
        <HUD content={resolved} />
      </div>
    </ErrorBoundary>
  );
}

export default OlimpoGame;
