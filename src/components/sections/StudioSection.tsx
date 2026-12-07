
import type { Language } from "../../types/site";

export function StudioSection({ language }: { language: Language }) {
  return (
    <section
      id="studio"
      className="studio-section panel panel-grid"
    >

      {/* IDENTIDADE DO ESTÚDIO */}

      <div className="section-index mono-label">
        {language === "pt"
          ? "AIWEBSTUDIO — O ESTÚDIO"
          : "AIWEBSTUDIO — THE STUDIO"}
      </div>

      {/* TÍTULO */}

      <div className="studio-title">
        <h2>
          {language === "pt"
            ? "Independentes."
            : "Independent."}

          <br />

          {language === "pt"
            ? "Criativos."
            : "Creative."}

          <br />

          <span className="serif-accent">
            {language === "pt"
              ? "Inquietos."
              : "Restless."}
          </span>
        </h2>
      </div>

      {/* APRESENTAÇÃO DO ESTÚDIO */}

      <div className="studio-copy">

        <p className="studio-lead">
          {language === "pt"
            ? "Não nascemos para reproduzir o que já existe. Nascemos para explorar o que ainda pode ser criado."
            : "We were not born to reproduce what already exists. We were born to explore what has yet to be created."}
        </p>

        <p>
          {language === "pt"
            ? "A AIWebStudio é um estúdio independente de tecnologia criativa que conecta design autoral, engenharia de software e inteligência artificial para construir experiências digitais que fogem do convencional."
            : "AIWebStudio is an independent creative technology studio connecting original design, software engineering and artificial intelligence to build digital experiences beyond the conventional."}
        </p>

        <p>
          {language === "pt"
            ? "Da primeira ideia à última linha de código, cada projeto é pensado para expressar identidade, despertar emoções e gerar valor real."
            : "From the first idea to the final line of code, every project is designed to express identity, evoke emotion and create real value."}
        </p>

        <p>
          {language === "pt"
            ? "Não seguimos fórmulas prontas. Criamos novas possibilidades."
            : "We don't follow ready-made formulas. We create new possibilities."}
        </p>

        <p className="studio-signature">
          {language === "pt"
            ? "Criatividade sem limites. Tecnologia com propósito."
            : "Creativity without limits. Technology with purpose."}
        </p>

      </div>

      {/* RETRATO DO FUNDADOR */}

      <figure className="studio-portrait">

        <img
          src="/assets/studio/founder.webp"
          alt={
            language === "pt"
              ? "André Lucas — Fundador da AIWebStudio"
              : "André Lucas — Founder of AIWebStudio"
          }
          loading="lazy"
          decoding="async"
          width={1000}
          height={1000}
        />

        <figcaption className="studio-founder-caption">

  <strong>André Lucas</strong>

  <span>
    {language === "pt"
      ? "Fundador & Desenvolvedor Criativo"
      : "Founder & Creative Developer"}
  </span>

  <small>AIWEBSTUDIO</small>

  <span className="founder-tagline">
    Creative Technology Studio
  </span>

</figcaption>

      </figure>

    </section>
  );
}
