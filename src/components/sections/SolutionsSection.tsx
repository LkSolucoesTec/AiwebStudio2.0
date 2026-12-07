
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { services } from "../../data/site";
import type { Language } from "../../types/site";

import "../../styles/solutions-stack.css";

gsap.registerPlugin(ScrollTrigger);

const serviceImages: Record<string, string> = {
  websites: "/assets/solucoes/websites.png",
  "ai-automation": "/assets/solucoes/automacao.png",
  "creative-media": "/assets/solucoes/creative.png",
};

const serviceCopy: Record<
  string,
  {
    headline: Record<Language, string>;
    description: Record<Language, string>;
  }
> = {
  websites: {
    headline: {
      pt: "Mais do que websites. Experiências que posicionam marcas.",
      en: "More than websites. Experiences that elevate brands.",
    },
    description: {
      pt: "Desenvolvemos websites exclusivos que traduzem a essência de cada negócio em experiências digitais memoráveis. Combinamos direção artística, interfaces intuitivas, desenvolvimento criativo e performance para construir uma presença digital que transmite credibilidade, fortalece marcas e gera novas oportunidades.",
      en: "We develop distinctive websites that translate the essence of each business into memorable digital experiences. We combine art direction, intuitive interfaces, creative development and performance to build a digital presence that inspires trust, strengthens brands and creates new opportunities.",
    },
  },

  "ai-automation": {
    headline: {
      pt: "Inteligência aplicada. Resultados reais.",
      en: "Applied intelligence. Real results.",
    },
    description: {
      pt: "Transformamos inteligência artificial em soluções práticas para empresas. Desenvolvemos automações, assistentes digitais e integrações inteligentes que simplificam operações, reduzem tarefas repetitivas e criam novas possibilidades de interação entre marcas, equipes e clientes.",
      en: "We transform artificial intelligence into practical business solutions. We develop automations, digital assistants and intelligent integrations that simplify operations, reduce repetitive tasks and create new ways for brands, teams and customers to interact.",
    },
  },

  "creative-media": {
    headline: {
      pt: "Ideias que ganham forma, movimento e personalidade.",
      en: "Ideas brought to life through form, motion and personality.",
    },
    description: {
      pt: "Criamos conteúdos visuais e experiências audiovisuais que vão além da comunicação convencional. Unimos direção artística, inteligência artificial generativa, storytelling e produção criativa para desenvolver campanhas, personagens digitais e narrativas que fortalecem a identidade das marcas.",
      en: "We create visual content and audiovisual experiences that go beyond conventional communication. We combine art direction, generative AI, storytelling and creative production to develop campaigns, digital characters and narratives that strengthen brand identity.",
    },
  },
};

const customCopy = {
  headline: {
    pt: "Quando o convencional não é suficiente.",
    en: "When conventional solutions are not enough.",
  },
  description: {
    pt: "Projetamos e desenvolvemos soluções digitais personalizadas para desafios específicos de cada negócio. Da concepção à implementação, conectamos estratégia, arquitetura tecnológica e design de interfaces para transformar necessidades complexas em ferramentas funcionais, intuitivas e preparadas para evoluir.",
    en: "We design and develop tailored digital solutions for unique business challenges. From concept to implementation, we connect strategy, technology architecture and interface design to transform complex needs into functional, intuitive tools built to evolve.",
  },
};

export function SolutionsSection({
  language,
}: {
  language: Language;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const section = sectionRef.current;

    if (!section || reducedMotion) return;

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px)",
      () => {
        const cards = gsap.utils.toArray<HTMLElement>(
          ".solution-stack-card",
          section
        );

        const ctx = gsap.context(() => {
          cards.forEach((card, index) => {
            const nextCard = cards[index + 1];

            if (!nextCard) return;

            const surface = card.querySelector(
              ".solution-stack-surface"
            );

            if (!surface) return;

            gsap.to(surface, {
  scale: 0.96,
  ease: "none",

  scrollTrigger: {
    trigger: nextCard,
    start: "top 85%",
    end: "top 120px",
    scrub: true,
    invalidateOnRefresh: true,
  },
});
          });
        }, section);

        return () => ctx.revert();
      }
    );

    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(frame);
      mm.revert();
    };
  }, [language, reducedMotion]);

  return (
    <section
      id="solutions"
      ref={sectionRef}
      className={`solutions-section panel solutions-stack-section ${
        reducedMotion ? "is-reduced-motion" : ""
      }`}
    >
      <div className="section-index mono-label">
        03 / 10 — {language === "pt" ? "Soluções" : "Solutions"}
      </div>

      <div className="section-heading">
        <h2>
          {language === "pt"
            ? "Criatividade que"
            : "Creativity that"}

          <br />

          <span className="serif-accent">
            {language === "pt" ? "resolve." : "solves."}
          </span>
        </h2>

        <p>
          {language === "pt"
            ? "Da estratégia à execução, conectamos design, tecnologia e inteligência criativa para desenvolver soluções que fortalecem marcas e transformam negócios."
            : "From strategy to execution, we connect design, technology and creative intelligence to develop solutions that strengthen brands and transform businesses."}
        </p>
      </div>

      <div className="solutions-stack">
        {services.map((service, index) => {
          const copy = serviceCopy[service.id] ?? customCopy;

          return (
            <article
              key={service.id}
              id={`service-${service.id}`}
              className="solution-stack-card"
              style={{ zIndex: index + 1 }}
              aria-labelledby={`solution-title-${service.id}`}
            >
              <div className="solution-stack-surface">
                <div
                  className="solution-stack-orb"
                  aria-hidden="true"
                  style={{
                    background: `radial-gradient(
                      circle,
                      ${service.accent},
                      transparent 70%
                    )`,
                  }}
                />

                <div className="solution-stack-header">
                  <span className="mono-label">
                    AIWEBSTUDIO /{" "}
                    {language === "pt" ? "SOLUÇÕES" : "SOLUTIONS"}
                  </span>

                  <div className="solution-stack-counter">
                    <span>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {" / "}
                    {String(services.length).padStart(2, "0")}
                  </div>
                </div>

                <div className="solution-stack-content">
                  <div className="solution-stack-copy">
                    <span className="solution-stack-eyebrow mono-label">
                      {language === "pt"
                        ? "NOSSA ESPECIALIDADE"
                        : "OUR EXPERTISE"}
                    </span>

                    <h3 id={`solution-title-${service.id}`}>
                      {service.title[language]}
                    </h3>

                    <h4>{copy.headline[language]}</h4>

                    <p>{copy.description[language]}</p>

                    <div className="solution-stack-specialties">
                      <span className="mono-label">
                        {language === "pt"
                          ? "O QUE ENTREGAMOS"
                          : "WHAT WE DELIVER"}
                      </span>

                      <ul>
                        {service.specialties[language].map((item) => (
                          <li key={item}>
                            <span aria-hidden="true">↗</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="solution-stack-media">
                    <img
                      src={
                        serviceImages[service.id] ??
                        "/assets/solucoes/desenvolvimento.png"
                      }
                      alt={service.title[language]}
                      loading={index === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />

                    <div
                      className="solution-stack-media-shine"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div className="solution-stack-footer">
                  <div
                    className="solution-stack-progress"
                    aria-hidden="true"
                  >
                    {services.map((item, itemIndex) => (
                      <span
                        key={item.id}
                        className={
                          itemIndex === index ? "is-active" : ""
                        }
                      />
                    ))}
                  </div>

                  <span className="mono-label">
                    {index === services.length - 1
                      ? language === "pt"
                        ? "CONTINUE EXPLORANDO ↓"
                        : "KEEP EXPLORING ↓"
                      : language === "pt"
                        ? "PRÓXIMA SOLUÇÃO ↓"
                        : "NEXT SOLUTION ↓"}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
