import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Language } from '../../types/site';
import './olympus-lab.css';

export function LabSection({ language }: { language: Language }) {
  const pt = language === 'pt';

  const [open, setOpen] = useState(false);
  const [won, setWon] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const launch = useRef<HTMLButtonElement>(null);
  const exit = useRef<HTMLButtonElement>(null);

  /* =========================================
     OLYMPUS LAB — MODO IMERSIVO
  ========================================= */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        document.body.classList.toggle(
          'olympus-immersive',
          entry.isIntersecting
        );
      },
      {
        root: null,
        rootMargin: '-20% 0px -20% 0px',
        threshold: 0
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      document.body.classList.remove('olympus-immersive');
    };
  }, []);

  /* =========================================
     CONTROLE DO JOGO
  ========================================= */

  useEffect(() => {
    if (!open) return;

    const old = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    document.body.classList.add('olympus-playing');

    exit.current?.focus();

    const receive = (e: MessageEvent) => {
      if (
        e.origin !== window.location.origin ||
        e.source !== frame.current?.contentWindow
      ) return;

      if (e.data?.type === 'olympus:complete') {
        setWon(true);
        setOpen(false);
      }

      if (e.data?.type === 'olympus:exit') {
        setOpen(false);
      }
    };

    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('message', receive);
    window.addEventListener('keydown', key);

    return () => {
      document.body.style.overflow = old;

      document.body.classList.remove('olympus-playing');

      window.removeEventListener('message', receive);
      window.removeEventListener('keydown', key);

      launch.current?.focus({
        preventScroll: true
      });
    };
  }, [open]);

  /* =========================================
     INTERFACE DO LABORATÓRIO
  ========================================= */

  return (
    <section
      id="lab"
      ref={sectionRef}
      className="panel olympus-lab"
    >
      <div className="olympus-stage">
        <div className="olympus-intro">

          <span>
            AIWEBSTUDIO / 06 — INTERACTIVE EXPERIENCE
          </span>

          <h2>
            OLYMPUS <em>LAB</em>
          </h2>

          <p>
            {pt
              ? 'Seis templos. Uma jornada. Infinitas possibilidades.'
              : 'Six temples. One journey. Infinite possibilities.'}
          </p>

          <button
            ref={launch}
            type="button"
            onClick={() => setOpen(true)}
          >
            {pt
              ? 'Entrar no Olympus Lab'
              : 'Enter Olympus Lab'} ↗
          </button>

          {won && (
            <p role="status">
              🏆 Master of Olympus —{' '}
              {pt
                ? 'Conquista desbloqueada!'
                : 'Achievement unlocked!'}
            </p>
          )}

          {won && (
            <a href="#builder">
              {pt
                ? 'Iniciar meu projeto'
                : 'Start my project'} →
            </a>
          )}

          <small>
            {pt
              ? 'Experiência 3D • Teclado ou toque • Prêmio simbólico'
              : '3D experience • Keyboard or touch • Symbolic reward'}
          </small>

        </div>
      </div>

      {/* JOGO EM TELA CHEIA */}

      {open && createPortal(
        <div
          className="olympus-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Olympus Lab"
          data-lenis-prevent
        >
          <div className="olympus-bar">

            <strong>
              OLYMPUS LAB / PEGASUS X1
            </strong>

            <button
              ref={exit}
              type="button"
              onClick={() => setOpen(false)}
            >
              {pt
                ? 'Continuar no site'
                : 'Return to website'} ×
            </button>

          </div>

          <iframe
            ref={frame}
            title="Olympus Lab — 3D game"
            src={`${import.meta.env.BASE_URL}olympus/index.html`}
            allow="fullscreen"
          />

        </div>,
        document.body
      )}
    </section>
  );
}