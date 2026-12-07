import type { Language } from "../../types/site";

type ContactSectionProps = {
  language: Language;
  onOpenAssistant: () => void;
};

export function ContactSection({ language, onOpenAssistant }: ContactSectionProps) {
  return (
    <section id="contact" className="contact-section panel">
      <div className="contact-texture">
        <img src="/assets/contact/contact-mineral-texture.jpg" alt="Textura mineral com cristal violeta" loading="lazy" />
      </div>
      <div className="section-index mono-label">10 / 10 — Contact</div>
      <div className="contact-grid">
        <div>
          <h2>
            {language === "pt" ? "Vamos criar algo" : "Shall we create something"}
            <br />
            <span className="serif-accent">{language === "pt" ? "extraordinário?" : "extraordinary?"}</span>
          </h2>
        </div>
        <div>
          <p>
            {language === "pt"
              ? "Conte-nos sobre seu projeto. Vamos transformar sua ideia em uma experiência digital única."
              : "Tell us about your project. Let us transform your idea into a unique digital experience."}
          </p>
          <div className="contact-actions">
            <button type="button" className="ghost-link is-primary" onClick={onOpenAssistant}>
              {language === "pt" ? "Iniciar conversa ↗" : "Start conversation ↗"}
            </button>
            <button type="button" className="ghost-link" data-scroll-target="builder">
              {language === "pt" ? "Enviar um briefing" : "Send a brief"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
