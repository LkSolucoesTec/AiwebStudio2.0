import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Language } from "../../types/site";

gsap.registerPlugin(ScrollTrigger);

export function ManifestoSection({ language, reducedMotion }: { language: Language; reducedMotion: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = ref.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".manifesto-title .line",
        { yPercent: 100 },
        {
          yPercent: 0,
          duration: 0.95,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: section, start: "top 70%" },
        }
      );

      gsap.fromTo(
        ".manifesto-copy > *",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.08,
          scrollTrigger: { trigger: section, start: "top 68%" },
        }
      );

      gsap.fromTo(
        ".manifesto-image",
        { clipPath: "inset(12% 0 0 0)", scale: 1.08, opacity: 0.3 },
        {
          clipPath: "inset(0% 0 0 0)",
          scale: 1,
          opacity: 1,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 75%" },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="manifesto" ref={ref} className="manifesto-section panel panel-grid">
      <div className="section-index mono-label">02 / 10 — {language === "pt" ? "Manifesto" : "Manifesto"}</div>
      <h2 className="manifesto-title">
  <span className="line-wrap">
    <span className="line">
      {language === "pt" ? "Criatividade," : "Creativity,"}
    </span>
  </span>

  <span className="line-wrap">
    <span className="line">
      {language === "pt" ? "tecnologia e" : "technology and"}
    </span>
  </span>

  <span className="line-wrap">
    <span className="line is-accent">
      {language === "pt" ? "estratégia." : "strategy."}
    </span>
  </span>
</h2>
      <div className="manifesto-copy">
        <p>
          {language === "pt"
            ? "A AIWebStudio é um estúdio independente de tecnologia criativa. Combinamos design autoral, código criativo e inteligência artificial para transformar ideias em experiências digitais de alto impacto."
            : "AIWebStudio is an independent creative technology studio. We combine authorial design, creative code and artificial intelligence to transform ideas into high-impact digital experiences."}
        </p>
        <p>
          {language === "pt"
            ? "Acreditamos que cada marca possui uma história própria. Nosso trabalho é transformar essa identidade em uma presença digital que comunica, conecta e diferencia."
            : "We believe every brand has its own story. Our work is to transform that identity into a digital presence that communicates, connects and differentiates."}
        </p>
        <p>
          {language === "pt"
            ? "Não seguimos fórmulas prontas. Desenvolvemos soluções pensadas para cada desafio, unindo estética, funcionalidade e propósito."
            : "We do not follow ready-made formulas. We craft tailored solutions that unite aesthetics, functionality and purpose."}
        </p>
        <button type="button" className="ghost-link is-primary" data-scroll-target="studio">
          {language === "pt" ? "Conhecer o estúdio ↗" : "Meet the studio ↗"}
        </button>
      </div>
      <div className="manifesto-image-frame">
        <img className="manifesto-image" src="/assets/manifesto/manifesto-eye-detail.jpg" alt="Detalhe do olho de uma escultura clássica em textura mineral" loading="lazy" />
      </div>
    </section>
  );
}
