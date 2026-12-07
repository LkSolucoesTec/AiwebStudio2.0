import type { Language } from "../../types/site";
import { ProjectBuilder } from "../forms/ProjectBuilder";

export function BuilderSection({ language }: { language: Language }) {
  return (
    <section id="builder" className="builder-section panel">
      <div className="section-index mono-label">09 / 10 — Project Builder</div>
      <div className="section-heading">
        <h2>
          {language === "pt" ? "Sua próxima" : "Your next"}
          <br />
          <span className="serif-accent">{language === "pt" ? "grande ideia." : "big idea."}</span>
        </h2>
        <p>
          {language === "pt"
            ? "Conte-nos um pouco sobre o que você deseja criar. Vamos entender seu desafio e construir o ponto de partida para uma experiência digital única."
            : "Tell us a bit about what you want to create. We will understand your challenge and build the starting point for a unique digital experience."}
        </p>
      </div>
      <ProjectBuilder language={language} />
    </section>
  );
}
