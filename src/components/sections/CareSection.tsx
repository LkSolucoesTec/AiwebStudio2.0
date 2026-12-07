import type { Language } from "../../types/site";

const benefits = {
  pt: [
    "Manutenção técnica",
    "Atualizações",
    "Ajustes de conteúdo",
    "Monitoramento",
    "Melhorias de performance",
    "Suporte",
    "Evolução de funcionalidades",
  ],
  en: [
    "Technical maintenance",
    "Updates",
    "Content adjustments",
    "Monitoring",
    "Performance improvements",
    "Support",
    "Feature evolution",
  ],
};

export function CareSection({ language }: { language: Language }) {
  return (
    <section id="care" className="care-section panel panel-grid">
      <div className="section-index mono-label">08 / 10 — AIWebStudio Care</div>
      <div className="care-copy">
        <h2>
          {language === "pt" ? "O lançamento" : "Launch"}
          <br />
          <span className="serif-accent">{language === "pt" ? "é só o começo." : "is only the beginning."}</span>
        </h2>
        <p>
          {language === "pt"
            ? "Uma presença digital precisa acompanhar a evolução do negócio. Com o AIWebStudio Care, oferecemos acompanhamento, manutenção e melhorias para manter seu projeto atualizado, seguro e preparado para crescer."
            : "A digital presence must follow the evolution of the business. With AIWebStudio Care, we offer ongoing support, maintenance and improvements to keep your project updated, secure and ready to grow."}
        </p>
        <button type="button" className="ghost-link is-primary" data-scroll-target="contact">
          {language === "pt" ? "Conhecer o AIWebStudio Care ↗" : "Discover AIWebStudio Care ↗"}
        </button>
      </div>
      <div className="care-benefits">
        {benefits[language].map((benefit) => (
          <div key={benefit} className="care-benefit">
            <span className="mono-label">+</span>
            <strong>{benefit}</strong>
          </div>
        ))}
      </div>
      <div className="care-asset">
        <img src="/assets/contact/contact-mineral-texture.jpg" alt="Textura mineral escura com reflexos violetas" loading="lazy" />
      </div>
    </section>
  );
}
