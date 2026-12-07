
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { processSteps } from "../../data/site";
import type { Language } from "../../types/site";

gsap.registerPlugin(ScrollTrigger);

export function ProcessSection({
  language,
  reducedMotion,
}: {
  language: Language;
  reducedMotion: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const ringRef = useRef<HTMLImageElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const section = ref.current;
    const ring = ringRef.current;
    const list = stepsRef.current;
    const line = lineRef.current;

    if (!section || !ring || !list || !line) return;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {

      const steps = Array.from(
        list.querySelectorAll<HTMLElement>(".process-step")
      );

      const dots = Array.from(
        list.querySelectorAll<HTMLElement>(".process-dot")
      );

      if (!steps.length || !dots.length) return;

      // ==========================================
      // 01 — PARALLAX DO CRISTAL
      // ==========================================

      gsap.to(ring, {
        yPercent: 6,
        rotate: 12,
        ease: "none",

        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      // ==========================================
      // 02 — TIMELINE SINCRONIZADA
      // ==========================================

      gsap.set(line, {
        scaleY: 0,
        transformOrigin: "top center",
      });

      const setLine = gsap.quickSetter(
        line,
        "scaleY"
      );

      let previousIndex = -1;

      function updateTimeline() {

        // Ponto de ativacao dentro da tela
        const activationPoint =
          window.innerHeight * 0.72;

        const listRect =
          list!.getBoundingClientRect();

        const lineHeight = line!.offsetHeight;

        if (!lineHeight) return;

        let currentIndex = 0;

        dots.forEach((dot, index) => {
          const rect = dot.getBoundingClientRect();
          const center = rect.top + rect.height / 2;

          if (center <= activationPoint) {
            currentIndex = index;
          }
        });

        // Atualiza React apenas quando muda a etapa
        if (currentIndex !== previousIndex) {
          previousIndex = currentIndex;
          setActive(currentIndex);
        }

        // Preenchimento real da linha
        const distance =
          activationPoint - listRect.top;

        const progress = gsap.utils.clamp(
          0,
          1,
          distance / lineHeight
        );

        setLine(progress);
      }

      ScrollTrigger.create({
        trigger: list,
        start: "top 85%",
        end: "bottom 25%",

        onUpdate: updateTimeline,
        onEnter: updateTimeline,
        onEnterBack: updateTimeline,
        onLeave: updateTimeline,
        onLeaveBack: updateTimeline,
        onRefresh: updateTimeline,
      });

      // ==========================================
      // 03 — REVELACAO DOS TEXTOS
      // ==========================================

      steps.forEach((step) => {
        const content = step.querySelector(
          ".process-step-content"
        );

        if (!content) return;

        gsap.fromTo(
          content,
          {
            y: 18,
            opacity: 0.65,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "opacity,transform",

            scrollTrigger: {
              trigger: step,
              start: "top 92%",
              once: true,
            },
          }
        );
      });

      updateTimeline();

    }, section);

    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(frame);
      ctx.revert();
    };

  }, [reducedMotion, language]);

  return (
    <section
      id="process"
      ref={ref}
      className="process-section panel panel-grid"
    >
      <div className="section-index mono-label">
        05 / 10 —{" "}
        {language === "pt" ? "Processo" : "Process"}
      </div>

      <div className="process-intro">
        <h2>
          {language === "pt"
            ? "Do conceito"
            : "From concept"}

          <br />

          <span className="serif-accent">
            {language === "pt"
              ? "à experiência."
              : "to experience."}
          </span>
        </h2>

        <p>
          {language === "pt"
            ? "Um processo colaborativo que conecta estratégia, criatividade e tecnologia para transformar ideias em soluções digitais consistentes."
            : "A collaborative process connecting strategy, creativity and technology to turn ideas into consistent digital solutions."}
        </p>
      </div>

      <div className="process-visual">
        <img
          ref={ringRef}
          src="/assets/process/process-crystal-ring.jpg"
          alt="Anel de cristal translúcido representando transformação"
          loading="lazy"
          decoding="async"
        />
      </div>

      <div
        ref={stepsRef}
        className="process-steps"
      >
        <div
          ref={lineRef}
          className="process-line-fill"
          aria-hidden="true"
        />

        {processSteps.map((step, index) => (
          <article
            key={step.number}
            className={`process-step ${
              active === index ? "is-active" : ""
            } ${
              active > index ? "is-completed" : ""
            }`}
          >
            <span
              className="process-dot"
              aria-hidden="true"
            />

            <div className="process-step-content">
              <span className="mono-label">
                {step.number}
              </span>

              <h3>{step.title[language]}</h3>

              <p>{step.text[language]}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
