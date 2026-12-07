
import type { Language } from "../../types/site";
import { contactConfig } from "../../data/site";

type SocialLinksProps = {
  language: Language;
};

// ==========================================
// LINKS OFICIAIS
// Substitua pelos enderecos das suas redes
// ==========================================

const socialUrls = {
  instagram: "https://www.instagram.com/aiwebstudio.br/",
  facebook: "https://www.facebook.com/aiwebstudio.br/",
  github: "https://github.com/LkSolucoesTec",
  whatsapp: `https://wa.me/5511961608885?text=${encodeURIComponent(
  "Olá! Conheci a AIWebStudio pelo site e gostaria de saber mais sobre os serviços."
)}`,
};

const socials = [
  {
    id: "instagram",
    name: "Instagram",
    href: socialUrls.instagram,
    icon: (
      <svg viewBox="0 0 24 24" fill="none">
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <circle
          cx="12"
          cy="12"
          r="4"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <circle
          cx="17.5"
          cy="6.7"
          r="1.1"
          fill="currentColor"
        />
      </svg>
    ),
  },

  {
    id: "facebook",
    name: "Facebook",
    href: socialUrls.facebook,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M14 21v-8h2.8l.4-3.2H14V7.7c0-.9.3-1.5 1.6-1.5h1.7V3.3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H8V13h2.6v8H14z" />
      </svg>
    ),
  },

  {
    id: "github",
    name: "GitHub",
    href: socialUrls.github,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1.01 1.72 2.64 1.22 3.28.93.1-.73.39-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.45 3.09-1.15 3.09-1.15.62 1.55.24 2.69.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75z" />
      </svg>
    ),
  },

  {
    id: "whatsapp",
    name: "WhatsApp",
    href: socialUrls.whatsapp,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.04 2a9.94 9.94 0 0 0-8.62 14.9L2 22l5.24-1.37A9.95 9.95 0 1 0 12.04 2zm0 18.22a8.28 8.28 0 0 1-4.22-1.15l-.3-.18-3.11.82.83-3.03-.2-.31a8.27 8.27 0 1 1 7 3.85zm4.54-6.2c-.25-.12-1.47-.72-1.7-.8-.23-.09-.4-.13-.56.12-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.38-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.09-.16.05-.31-.02-.43-.06-.13-.56-1.35-.77-1.85-.2-.49-.4-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.13.17 1.75 2.67 4.24 3.74.59.25 1.05.4 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.07-.11-.23-.17-.48-.29z" />
      </svg>
    ),
  },
];

export function SocialLinks({
  language,
}: SocialLinksProps) {
  return (
    <div className="footer-social">

      <span className="footer-social__heading mono-label">
        {language === "pt"
          ? "Conecte-se com o estúdio"
          : "Connect with the studio"}
      </span>

      <div
        className="footer-social__grid"
        aria-label={
          language === "pt"
            ? "Redes sociais"
            : "Social media"
        }
      >
        {socials.map((social) =>
          social.href ? (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`footer-social__card footer-social__card--${social.id}`}
              aria-label={social.name}
              title={social.name}
            >
              {social.icon}
            </a>
          ) : (
            <span
              key={social.id}
              className={`footer-social__card footer-social__card--${social.id}`}
              aria-disabled="true"
              title={social.name}
            >
              {social.icon}
            </span>
          )
        )}
      </div>

      <span className="footer-social__signature">
        CREATIVE CONNECTIONS
      </span>

    </div>
  );
}
