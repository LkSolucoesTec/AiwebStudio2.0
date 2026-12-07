import { useEffect, useState } from 'react';
import { useGame, type Mood } from '../store';

function Avatar({ mood }: { mood: Mood }) { return <div className="aura-avatar" data-mood={mood}><img src="./assets/aura-avatar.webp" alt="AURA" style={{width:60,height:60,borderRadius:'50%',objectFit:'cover'}}/></div>; }

export function Aura() {
  const aura = useGame((s) => s.aura);
  const hasMoved = useGame((s) => s.hasMoved);
  const isTouch = useGame((s) => s.isTouch);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!aura) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 9000);
    return () => clearTimeout(t);
  }, [aura]);

  const mobileText = aura?.text
    .replace(/Dirija com WASD ou as setas, derrape com Espaço e acelere com Shift\./i, "Use os botões na tela para dirigir, derrapar e ativar o turbo. Se puder, jogue na horizontal.")
    .replace(/Segure Espaço/i, "Segure DRIFT")
    .replace(/aperte R/i, "toque em Reset")
    .replace(/\(Shift\)/gi, "(TURBO)");
  const show = !!aura && (visible || !hasMoved);
  return (
    <div
      className={`absolute left-4 ${isTouch ? 'olympus-aura-touch' : 'bottom-5'} flex max-w-[min(420px,calc(100vw-32px))] items-end gap-3 transition-all duration-500 ${
        show ? 'opacity-100 translate-y-0' : 'pointer-events-none opacity-0 translate-y-3'
      }`}
    >
      {aura && <Avatar mood={aura.mood} />}
      {aura && (
        <div key={aura.id} className="aura-bubble aura-in">
          <div className="aura-name">
            <span className="aura-dot" /> AURA
          </div>
          <p className="aura-text">{isTouch ? mobileText : aura.text}</p>
        </div>
      )}
    </div>
  );
}
