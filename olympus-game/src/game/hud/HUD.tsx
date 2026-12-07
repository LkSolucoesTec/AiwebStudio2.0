import { useGame } from '../store';
import { audio } from '../audio';
import type { GameContent } from '../content';
import { Minimap } from './Minimap';
import { Aura } from './Aura';
import { GaragePanel, Celebration } from './Panels';
import { MobileControls, Loader, ControlsHint, ParkRing } from './Controls';

export function HUD({ content }: { content: GameContent }) {
  const visited = useGame((s) => s.visited);
  const speed = useGame((s) => s.speed);
  const hasMoved = useGame((s) => s.hasMoved);
  const isTouch = useGame((s) => s.isTouch);
  const muted = useGame((s) => s.muted);
  const activeStationId = useGame((s) => s.activeStationId);
  const parkProgress = useGame((s) => s.parkProgress);
  const inPadId = useGame((s) => s.inPadId);
  const celebrationOpen = useGame((s) => s.celebrationOpen);
  const panelDismissed = useGame((s) => s.panelDismissed);
  const ready = useGame((s) => s.ready);
  const toggleMute = useGame((s) => s.toggleMute);

  const total = content.stations.length;
  const station = content.stations.find((s) => s.id === activeStationId) ?? null;
  const padStation = content.stations.find((s) => s.id === inPadId) ?? null;

  return (
    <div className="pointer-events-none absolute inset-0 z-[60] select-none">
      {/* top-left: title + progress + speed + mute */}
      <div className="olympus-hud-top absolute left-4 top-4 flex flex-wrap items-center gap-2">
        <div className="hud-chip">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E8C170" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" />
          </svg>
          <span className="font-display text-[15px] tracking-[0.18em] text-white">{content.title.toUpperCase()}</span>
        </div>
        <div className="hud-chip">
          <span className="h-2 w-2 rounded-full bg-[#8B5CF6] shadow-[0_0_8px_#8B5CF6]" />
          <span className="tabular-nums">
            {visited.length}/{total} templos
          </span>
        </div>
        <div className="hud-chip tabular-nums">
          {speed}
          <span className="text-[11px] uppercase tracking-wider text-white/60">km/h</span>
        </div>
        <button
          type="button"
          aria-label={muted ? 'Ativar som' : 'Silenciar'}
          onClick={() => {
            audio.start();
            const next = !muted;
            audio.setMuted(next);
            toggleMute();
          }}
          className="hud-chip pointer-events-auto cursor-pointer transition hover:bg-white/15 active:scale-95"
        >
          {muted ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H2v6h4l5 4z" />
              <path d="m23 9-6 6M17 9l6 6" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H2v6h4l5 4z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" />
            </svg>
          )}
        </button>
      </div>

      {/* top-right: GPS minimap */}
      <div className="absolute right-4 top-4">
        <Minimap content={content} />
      </div>

      {/* controls hint (fades after first move) */}
      <ControlsHint visible={!hasMoved} isTouch={isTouch} />

      {/* parking progress ring */}
      {padStation && !station && parkProgress > 0 && <ParkRing progress={parkProgress} title={padStation.title} />}

      {/* AURA assistant */}
      <Aura />

      {/* garage panel */}
      <GaragePanel station={station} open={!!station} />

      {/* all garages visited */}
      {celebrationOpen && <Celebration content={content} />}

      {isTouch && ready && (!station || panelDismissed) && !celebrationOpen && <MobileControls />}

      <Loader ready={ready} />
    </div>
  );
}
