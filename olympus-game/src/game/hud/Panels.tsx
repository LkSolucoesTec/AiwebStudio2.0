import { useEffect, useState } from 'react';
import { useGame } from '../store';
import type { Station, GameContent } from '../content';

export function GaragePanel({ station, open }: { station: Station | null; open: boolean }) {
  const dismiss = useGame((s) => s.dismissPanel);
  const dismissed = useGame((s) => s.panelDismissed);
  const [render, setRender] = useState(open);

  useEffect(() => {
    if (open) {
      setRender(true);
      return;
    }
    const t = setTimeout(() => setRender(false), 500);
    return () => clearTimeout(t);
  }, [open]);

  if (!render || !station) return null;
  const shown = open && !dismissed;

  return (
    <div
      className={`absolute inset-x-3 bottom-3 transition-all duration-500 ease-out md:inset-x-auto md:bottom-auto md:right-6 md:top-1/2 md:w-[400px] ${
        shown
          ? 'opacity-100 translate-y-0 md:translate-y-[-50%] md:translate-x-0'
          : 'pointer-events-none opacity-0 translate-y-8 md:translate-y-[-46%] md:translate-x-10'
      }`}
    >
      <div className="glass-panel overflow-hidden">
        <div className="relative h-44" style={{ background: station.gradient }}>
          <img
            src={station.imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1233]/80 via-[#1A1233]/10 to-transparent" />
          <button
            type="button"
            onClick={dismiss}
            aria-label="Fechar"
            className="pointer-events-auto absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#1A1233]/60 text-white/90 backdrop-blur transition hover:bg-[#1A1233]/85 active:scale-95"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="absolute bottom-4 left-5 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#E8C170]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10 12 4l9 6M5 10v9M19 10v9M9 10v9M15 10v9M3 21h18" />
            </svg>
            Templo descoberto
          </div>
        </div>
        <div className="p-5">
          <h2 className="font-display text-[28px] leading-tight text-white">{station.title}</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[#E9E2F5]/85">{station.text}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {station.cta && (
              <a href={station.cta.href} target="_blank" rel="noreferrer" className="btn-primary pointer-events-auto">
                {station.cta.label}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
            )}
            <button type="button" onClick={dismiss} className="btn-ghost pointer-events-auto">
              Continuar dirigindo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Celebration({ content }: { content: GameContent }) {
  const close = useGame((s) => s.closeCelebration);
  const visited = useGame((s) => s.visited.length);
  const asset = (name: string) => `${import.meta.env.BASE_URL}assets/${name}`;
  return (
    <div className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#09070D]/85 p-3 backdrop-blur-sm" data-lenis-prevent>
      <section role="dialog" aria-modal="true" aria-labelledby="olympus-victory-title" className="glass-panel motion-safe:celebration-in relative isolate max-h-full w-full max-w-[680px] overflow-y-auto rounded-2xl border border-[#E8C170]/50 bg-[#171020] text-center shadow-2xl">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-35" style={{ backgroundImage: `url(${asset('olympus-victory-bg.webp')})` }} />
        <div className="p-4 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E8C170]">Conquista desbloqueada · {visited}/{content.stations.length} templos</p>
          <img src={asset('olympus-master.webp')} alt="Medalha Master of Olympus" className="mx-auto my-3 h-[clamp(100px,25vh,220px)] w-auto rounded-xl object-contain" />
          <h2 id="olympus-victory-title" className="font-display text-3xl leading-tight text-white sm:text-4xl">Master of Olympus</h2>
          <p className="mt-2 text-sm text-[#E9E2F5]">{content.aura.allDone}</p>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/15 bg-[#171020]/90 p-3 text-left">
            <img src={asset('aura-completion.webp')} alt="AURA" className="h-20 w-16 shrink-0 rounded-lg object-cover object-top" />
            <div><p className="text-xs font-semibold tracking-widest text-[#E8C170]">AURA</p><p className="mt-1 text-sm leading-relaxed text-white">Você descobriu nosso universo. Agora imagine o que podemos criar juntos. Toda grande criação começa com a curiosidade.</p></div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" className="btn-primary btn-gold w-full justify-center" onClick={() => { if (window.parent !== window) window.parent.postMessage({type:"olympus:complete"}, window.location.origin); else close(); }}>Receber conquista e voltar ao site</button>
            <button type="button" onClick={close} className="btn-ghost w-full justify-center">Continuar dirigindo</button>
          </div>
        </div>
      </section>
    </div>
  );
}
