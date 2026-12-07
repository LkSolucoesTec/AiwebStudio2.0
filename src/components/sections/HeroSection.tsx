
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Language } from "../../types/site";
import { EditorialButton } from "../ui/EditorialButton";

gsap.registerPlugin(ScrollTrigger);

type HeroSectionProps = {
  language: Language;
  reducedMotion: boolean;
  onShowreelOpen: () => void;
};

export function HeroSection({
  language,
  reducedMotion,
  onShowreelOpen,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const media = mediaRef.current;
    const content = contentRef.current;

    if (!section || !media || !content) return;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      // Entrada cinematográfica da arte

      timeline.fromTo(
        ".hero-media img",
        {
          scale: 1.08,
          opacity: 0.6,
        },
        {
          scale: 1,
          opacity: 1,
          duration: 1.8,
        }
      );

      // Revelação tipográfica

      timeline.fromTo(
        ".hero-title-line",
        {
          y: 70,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.16,
        },
        "-=1.35"
      );

      // Entrada do subtítulo

      timeline.fromTo(
        ".hero-copy",
        {
          y: 25,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
        },
        "-=0.65"
      );

      // Entrada dos CTAs

      timeline.fromTo(
        ".hero-actions > *",
        {
          y: 20,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.12,
        },
        "-=0.45"
      );

      // Movimento ambiente da arte após a entrada

timeline.to(
  ".hero-media img",
  {
    scale: 1.035,
    duration: 10,
    ease: "sine.inOut",
    repeat: -1,
    yoyo: true,
  },
  "+=0.5"
);

      // Parallax cinematográfico da imagem

      gsap.to(media, {
        yPercent: 12,
        scale: 1.04,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Movimento independente da tipografia

      gsap.to(content, {
        y: -45,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

    }, section);

    return () => ctx.revert();

  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-section panel"
    >
      <div
        className="hero-media"
        ref={mediaRef}
      >
        <img
          src="/assets/hero/hero-desktop.jpg"
          alt="Escultura clássica com cristais violetas e identidade AIWebStudio"
          fetchPriority="high"
          decoding="async"
        />
      </div>

      {/* EFEITOS CINEMATOGRÁFICOS AMBIENTES */}

<div className="hero-atmosphere" aria-hidden="true">
  <div className="hero-ambient-glow" />
  <div className="hero-crystal-reflection" />
  <div className="hero-light-orbit" />
</div>

      <div className="hero-shell">
        <div
          className="hero-content"
          ref={contentRef}
        >
          <div className="hero-title">
            <h1>
              <span className="hero-title-line">
                {language === "pt"
                  ? "Além do"
                  : "Beyond"}
              </span>

              <span className="hero-title-line hero-title-line--accent">
                {language === "pt"
                  ? "digital."
                  : "ordinary."}
              </span>
            </h1>
          </div>

          <h2 className="hero-copy">
            {language === "pt"
              ? "Experiências que conectam marcas, pessoas e resultados."
              : "Experiences that connect brands, people and results."}
          </h2>

          <div className="hero-actions">
            <EditorialButton
              data-scroll-target="builder"
            >
              {language === "pt"
                ? "Iniciar um projeto"
                : "Start a project"}
            </EditorialButton>

            <button
              type="button"
              className="hero-showreel"
              onClick={onShowreelOpen}
            >
              <span className="hero-showreel__icon">
                ▷
              </span>

              <span>
                {language === "pt"
                  ? "Ver showreel"
                  : "View showreel"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
