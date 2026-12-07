import { scrollToTarget } from "../../hooks/useSmoothScroll";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { navItems } from "../../data/site";
import type { Language } from "../../types/site";
import { Logo } from "../ui/Logo";

type HeaderProps = {
  activeSection: string;
  language: Language;
  onLanguageChange: (language: Language) => void;
};

export function Header({ activeSection, language, onLanguageChange }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const focusable = menuRef.current?.querySelectorAll<HTMLElement>(
      'button, a, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.[0]?.focus();
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab" || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleNav = (id: string) => {
    setOpen(false);
    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
      return;
    }
    requestAnimationFrame(() => scrollToTarget(id));
  };

  const active = useMemo(() => (location.pathname.startsWith("/projects/") ? "projects" : activeSection), [activeSection, location.pathname]);

  return (
    <>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <Link to="/" className="site-header__brand" aria-label="Voltar para a página inicial">
          <Logo />
        </Link>

        <nav
  className="site-nav"
  aria-label={language === "pt" ? "Principal" : "Main navigation"}
>
  {navItems.map((item) => (
    <button
      key={item.id}
      type="button"
      className={`site-nav__link${active === item.id ? " is-active" : ""}`}
      onClick={() => handleNav(item.id)}
    >
      {item.label[language]}
    </button>
  ))}

  <a
    className="site-nav__contact"
    href="https://wa.me/5511961608885"
    target="_blank"
    rel="noopener noreferrer"
    aria-label={language === "pt" ? "Entre em contato" : "Contact us"}
    title={language === "pt" ? "Entre em contato" : "Contact us"}
  >
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2
        19.79 19.79 0 0 1-8.63-3.07
        19.5 19.5 0 0 1-6-6
        19.79 19.79 0 0 1-3.07-8.67
        A2 2 0 0 1 4.11 2h3
        a2 2 0 0 1 2 1.72
        c.12.96.35 1.9.69 2.81
        a2 2 0 0 1-.45 2.11L8.09 9.91
        a16 16 0 0 0 6 6l1.27-1.27
        a2 2 0 0 1 2.11-.45
        c.91.34 1.85.57 2.81.69
        A2 2 0 0 1 22 16.92z"
      />
    </svg>
  </a>
</nav>

        <div className="site-header__actions">
          <div className="language-switch" role="group" aria-label="Seletor de idioma">
            <button type="button" className={language === "pt" ? "is-active" : ""} onClick={() => onLanguageChange("pt")}>
              PT
            </button>
            <span>/</span>
            <button type="button" className={language === "en" ? "is-active" : ""} onClick={() => onLanguageChange("en")}>
              EN
            </button>
          </div>
          <button
            type="button"
            className={`menu-toggle${open ? " is-open" : ""}`}
            aria-expanded={open}
            aria-controls="expanded-menu"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`expanded-menu${open ? " is-open" : ""}`} id="expanded-menu" ref={menuRef} inert={!open} aria-hidden={!open}>
        <div className="expanded-menu__inner">
          <p className="mono-label">Navigation / Editorial Menu</p>
          <div className="expanded-menu__grid">
            <div className="expanded-menu__links">
              {navItems.map((item, index) => (
                <button key={item.id} type="button" onClick={() => handleNav(item.id)}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{item.label[language]}</strong>
                </button>
              ))}
            </div>
            <div className="expanded-menu__aside">
              <p>{language === "pt" ? "Beyond Ordinary. Design autoral. Código criativo. Inteligência aplicada." : "Beyond Ordinary. Authorial design. Creative code. Applied intelligence."}</p>
              <Link to="/projects/due-arquitetura-e-interiores" data-cursor="VIEW">
                {language === "pt" ? "Explorar um case" : "Explore a case study"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
