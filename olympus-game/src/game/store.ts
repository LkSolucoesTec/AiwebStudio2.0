import { create } from 'zustand';

export type Mood = 'neutral' | 'happy' | 'wow' | 'concerned';
export interface AuraMessage {
  id: number;
  text: string;
  mood: Mood;
}
export type Quality = 'high' | 'low';

interface GameState {
  visited: string[];
  activeStationId: string | null;
  panelDismissed: boolean;
  parkProgress: number;
  inPadId: string | null;
  speed: number;
  aura: AuraMessage | null;
  hasMoved: boolean;
  muted: boolean;
  quality: Quality;
  isTouch: boolean;
  ready: boolean;
  celebrationOpen: boolean;
  celebrationShown: boolean;

  visit: (id: string) => void;
  setActive: (id: string | null) => void;
  dismissPanel: () => void;
  setParkProgress: (p: number, padId: string | null) => void;
  setSpeed: (n: number) => void;
  say: (text: string, mood?: Mood) => void;
  setHasMoved: () => void;
  toggleMute: () => void;
  setQuality: (q: Quality) => void;
  setReady: () => void;
  setIsTouch: (v: boolean) => void;
  openCelebration: () => void;
  closeCelebration: () => void;
}

let auraId = 0;

export const useGame = create<GameState>()((set) => ({
  visited: [],
  activeStationId: null,
  panelDismissed: false,
  parkProgress: 0,
  inPadId: null,
  speed: 0,
  aura: null,
  hasMoved: false,
  muted: false,
  quality: 'high',
  isTouch: false,
  ready: false,
  celebrationOpen: false,
  celebrationShown: false,

  visit: (id) =>
    set((s) => ({
      visited: s.visited.includes(id) ? s.visited : [...s.visited, id],
      panelDismissed: false,
    })),
  setActive: (id) =>
    set((s) => ({
      activeStationId: id,
      panelDismissed: id === null ? false : s.panelDismissed,
      parkProgress: id ? s.parkProgress : 0,
    })),
  dismissPanel: () => set({ panelDismissed: true }),
  setParkProgress: (p, padId) => set({ parkProgress: p, inPadId: padId }),
  setSpeed: (n) => set({ speed: n }),
  say: (text, mood = 'neutral') => set({ aura: { id: ++auraId, text, mood } }),
  setHasMoved: () => set({ hasMoved: true }),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
  setQuality: (q) => set({ quality: q }),
  setReady: () => set({ ready: true }),
  setIsTouch: (v) => set({ isTouch: v }),
  openCelebration: () => set({ celebrationOpen: true, celebrationShown: true }),
  closeCelebration: () => set({ celebrationOpen: false }),
}));
