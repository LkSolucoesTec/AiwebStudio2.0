export interface InputState {
  throttle: number;
  steer: number;
  drift: boolean;
  boost: boolean;
  lastInputAt: number;
  resetRequested: boolean;
}

export const input: InputState = {
  throttle: 0,
  steer: 0,
  drift: false,
  boost: false,
  lastInputAt: typeof performance !== 'undefined' ? performance.now() : 0,
  resetRequested: false,
};

const GAME_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'ShiftLeft',
  'ShiftRight',
]);

const keys = new Set<string>();
const touch = { steer: 0, throttle: 0, drift: false, boost: false };
let onFirstInput: (() => void) | null = null;
let firstInputFired = false;

function recompute() {
  let t = 0;
  let s = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) t += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) t -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) s += 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) s -= 1;
  if (t === 0) t = touch.throttle;
  if (s === 0) s = touch.steer;
  input.throttle = Math.max(-1, Math.min(1, t));
  input.steer = Math.max(-1, Math.min(1, s));
  input.drift = keys.has('Space') || touch.drift;
  input.boost = keys.has('ShiftLeft') || keys.has('ShiftRight') || touch.boost;
}

export function markInput() {
  input.lastInputAt = performance.now();
  if (!firstInputFired && onFirstInput) {
    firstInputFired = true;
    onFirstInput();
  }
}

/** Register a callback for the first real user input (used to start audio). */
export function onFirstUserInput(cb: () => void) {
  onFirstInput = cb;
  if (firstInputFired) cb();
}

export function bindInput(): () => void {
  const onKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (GAME_KEYS.has(code)) {
      e.preventDefault();
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && focused !== document.body) focused.blur();
      if (!e.repeat) {
        keys.add(code);
        markInput();
        recompute();
      }
    } else if (code === 'KeyR') {
      if (!e.repeat) {
        input.resetRequested = true;
        markInput();
      }
    } else if (code === 'Escape') {
      if (window.parent !== window) window.parent.postMessage({type:'olympus:exit'}, window.location.origin);
      const el = document.activeElement as HTMLElement | null;
      if (el && typeof el.blur === 'function') el.blur();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (keys.delete(e.code)) recompute();
  };
  const onBlur = () => {
    keys.clear();
    Object.assign(touch, { steer: 0, throttle: 0, drift: false, boost: false });
    recompute();
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  const onVisibility = () => { if (document.hidden) onBlur(); };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('blur', onBlur);
  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', onVisibility);
    onBlur();
  };
}

export function setJoystick(x: number, y: number) {
  touch.steer = -x;
  touch.throttle = y;
  recompute();
  if (Math.abs(x) > 0.05 || Math.abs(y) > 0.05) markInput();
}

export function setTouchButton(which: 'drift' | 'boost', down: boolean) {
  touch[which] = down;
  recompute();
  if (down) markInput();
}
