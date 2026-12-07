import { useEffect, useRef, useState } from 'react';
import { input, markInput, setJoystick, setTouchButton } from '../input';
import { audio } from '../audio';

type Action = 'left' | 'right' | 'forward' | 'back' | 'drift' | 'boost';
export function MobileControls() {
  const held = useRef(new Map<number, Action>());
  const [pressed, setPressed] = useState<Action[]>([]);
  const sync = () => {
    const a = [...held.current.values()];
    setJoystick(Number(a.includes('right')) - Number(a.includes('left')), Number(a.includes('forward')) - Number(a.includes('back')));
    setTouchButton('drift', a.includes('drift'));
    setTouchButton('boost', a.includes('boost'));
    setPressed(a);
  };
  useEffect(() => {
    const clear = () => { held.current.clear(); setJoystick(0,0); setTouchButton('drift',false); setTouchButton('boost',false); setPressed([]); };
    const visibility = () => { if (document.hidden) clear(); };
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', visibility);
    return () => { window.removeEventListener('blur', clear); document.removeEventListener('visibilitychange', visibility); held.current.clear(); setJoystick(0,0); setTouchButton('drift',false); setTouchButton('boost',false); };
  }, []);
  const button = (action: Action, label: string, symbol: string) => (
    <button type="button" aria-label={label} aria-pressed={pressed.includes(action)} className={`olympus-touch-button ${action} ${pressed.includes(action) ? 'is-held' : ''}`}
      onPointerDown={e => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); held.current.set(e.pointerId, action); sync(); audio.start(); }}
      onPointerUp={e => { held.current.delete(e.pointerId); sync(); }}
      onPointerCancel={e => { held.current.delete(e.pointerId); sync(); }}
      onLostPointerCapture={e => { held.current.delete(e.pointerId); sync(); }}
      onContextMenu={e => e.preventDefault()}><strong>{symbol}</strong><small>{label}</small></button>
  );
  return <div className="olympus-touch-controls">
    <div className="olympus-touch-left">{button('left','Esquerda','◀')}{button('right','Direita','▶')}</div>
    <div className="olympus-touch-right">{button('drift','Drift','↝')}{button('boost','Turbo','⚡')}{button('back','Freio / ré','▼')}{button('forward','Acelerar','▲')}</div>
    <button type="button" className="olympus-touch-reset" onClick={() => { input.resetRequested = true; markInput(); }}>↻ Reset</button>
  </div>;
}

export function Loader({ ready }: { ready: boolean }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 700);
    return () => clearTimeout(t);
  }, [ready]);
  if (gone) return null;
  return (
    <div
      className={`absolute inset-0 z-[80] flex flex-col items-center justify-center bg-[#1A1233] transition-opacity duration-700 ${
        ready ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="loader-ring" />
      <div className="font-display mt-6 text-[28px] tracking-[0.2em] text-white">OLIMPO</div>
      <div className="mt-1 text-[12px] uppercase tracking-[0.25em] text-[#C4ABE4]/70">Despertando a ilha</div>
    </div>
  );
}

export function ControlsHint({ visible, isTouch }: { visible: boolean; isTouch: boolean }) {
  const [render, setRender] = useState(true);
  useEffect(() => {
    if (visible) return;
    const t = setTimeout(() => setRender(false), 900);
    return () => clearTimeout(t);
  }, [visible]);
  if (!render) return null;
  return (
    <div
      className={`absolute bottom-5 left-1/2 -translate-x-1/2 transition-all duration-700 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      } ${isTouch ? 'hidden' : ''}`}
    >
      <div className="hud-chip gap-3 whitespace-nowrap text-[13px]">
        <Key>W A S D</Key>
        <span className="text-white/70">ou</span>
        <Key>← ↑ ↓ →</Key>
        <span className="text-white/70">dirigir</span>
        <Sep />
        <Key>Espaço</Key>
        <span className="text-white/70">drift</span>
        <Sep />
        <Key>Shift</Key>
        <span className="text-white/70">turbo</span>
        <Sep />
        <Key>R</Key>
        <span className="text-white/70">reset</span>
      </div>
    </div>
  );
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-md border border-white/25 bg-white/10 px-2 py-0.5 font-sans text-[12px] font-semibold text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]">
      {children}
    </kbd>
  );
}
const Sep = () => <span className="h-4 w-px bg-white/15" />;

export function ParkRing({ progress, title }: { progress: number; title: string }) {
  const R = 18;
  const C = 2 * Math.PI * R;
  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 md:bottom-10">
      <div className="hud-chip gap-3">
        <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
          <circle cx="22" cy="22" r={R} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="4" />
          <circle
            cx="22"
            cy="22"
            r={R}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 80ms linear', filter: 'drop-shadow(0 0 6px rgba(139,92,246,0.8))' }}
          />
        </svg>
        <div className="leading-tight">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#C4ABE4]">Estacionando</div>
          <div className="text-[14px] font-semibold text-white">{title}</div>
        </div>
      </div>
    </div>
  );
}
