
import { scrollToTarget } from "../../hooks/useSmoothScroll";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { contactConfig } from "../../data/site";
import type { Language } from "../../types/site";
import { Logo } from "../ui/Logo";
import { SocialLinks } from "../ui/SocialLinks";

type FooterProps = {
  language: Language;
};

export function Footer({ language }: FooterProps) {
  const year = new Date().getFullYear();
  const location = useLocation();
  const navigate = useNavigate();

  const handleNav = (id: string) => {
    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
      return;
    }

    scrollToTarget(id);
  };

  return (
    <footer className="site-footer">

      {/* MARCA E POSICIONAMENTO */}

      <div className="site-footer__brand">

        <Logo muted />

        <p>
          {language === "pt"
            ? "Estúdio independente de tecnologia criativa. Conectamos design, estratégia e inovação para criar experiências digitais extraordinárias."
            : "Independent creative technology studio. We connect design, strategy and innovation to create extraordinary digital experiences."}
        </p>

        <span className="footer-brand-signature">
          BEYOND THE ORDINARY.
        </span>

      </div>

      {/* REDES SOCIAIS E CONTATO */}

      <div className="site-footer__meta">

        <SocialLinks language={language} />

        {contactConfig.email && (
          <a href={`mailto:${contactConfig.email}`}>
            {contactConfig.email}
          </a>
        )}

        <Link to="/privacy">
          {language === "pt"
            ? "Política de privacidade"
            : "Privacy policy"}
        </Link>

      </div>

      {/* COPYRIGHT E VOLTAR AO TOPO */}

      <div className="site-footer__bottom">

        <small>
          © {year} AIWebStudio.{" "}
          {language === "pt"
            ? "Todos os direitos reservados."
            : "All rights reserved."}
        </small>

        <button
          type="button"
          onClick={() => handleNav("hero")}
          className="back-to-top"
        >
          {language === "pt"
            ? "Voltar ao topo"
            : "Back to top"}

          <span aria-hidden="true"> ↑</span>

        </button>

      </div>

    </footer>
  );
}
