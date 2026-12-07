
import { Link, useParams } from "react-router-dom";
import { Footer } from "../components/layout/Footer";
import {
  getLocalizedKind,
  getProjectBySlug,
  projects,
} from "../data/site";
import { useSeo } from "../hooks/useSeo";
import type { Language } from "../types/site";

export function CaseStudyPage({
  language,
}: {
  language: Language;
}) {
  const pt = language === "pt";
  const { slug } = useParams();

  const project = getProjectBySlug(slug);

  const currentIndex = projects.findIndex(
    (item) => item.slug === slug
  );

  const totalProjects = projects.length;

  const nextProject =
    projects[(currentIndex + 1) % totalProjects];

  const previousProject =
    projects[
      (currentIndex - 1 + totalProjects) % totalProjects
    ];

  const projectNumber = String(currentIndex + 1).padStart(2, "0");
  const projectTotal = String(totalProjects).padStart(2, "0");

  useSeo({
    title: project
      ? `${project.name} — AIWebStudio`
      : "Projeto — AIWebStudio",

    description:
      project?.summary[language] ??
      (pt
        ? "Conheça os projetos da AIWebStudio."
        : "Discover AIWebStudio projects."),

    lang: pt ? "pt-BR" : "en",
  });

  if (!project) {
    return (
      <>
        <div className="case-compact case-not-found">
          <p className="mono-label">AIWEBSTUDIO / 404</p>

          <h1>404</h1>

          <p>
            {pt
              ? "Projeto não encontrado."
              : "Project not found."}
          </p>

          <Link to="/" className="ghost-link is-primary">
            {pt ? "Voltar ao início" : "Back home"}
          </Link>
        </div>

        <Footer language={language} />
      </>
    );
  }

  const projectWebsites: Record<string, string> = {
  "roger-miniaturas":
    "https://lksolucoestec.github.io/rogersminiatura/",

  "evangelho-da-paz":
    "https://www.evangelhodapaz.com.br/",

  "ligaboi-advocacia":
    "https://www.ligaboiadvocacia.com.br/",

  "lks-developer-portfolio":
    "https://lkssoltech.com.br/",
};

const websiteUrl =
  project.link?.trim() ||
  projectWebsites[project.slug] ||
  "";

  return (
    <>
      <div className="case-compact case-premium">

        {/* ========================================
            NAVEGAÇÃO SUPERIOR
        ======================================== */}

        <nav
          className="case-compact__navigation"
          aria-label={
            pt ? "Navegação do portfólio" : "Portfolio navigation"
          }
        >
          <Link
            to="/"
            state={{ scrollTo: "projects" }}
            className="case-compact__back"
          >
            <span aria-hidden="true">←</span>
            {pt ? "Voltar ao portfólio" : "Back to portfolio"}
          </Link>

          <span className="mono-label">
            AIWEBSTUDIO / SELECTED WORKS
          </span>
        </nav>

        {/* ========================================
            CABEÇALHO EDITORIAL
        ======================================== */}

        <header className="case-compact__header">

          <div className="case-editorial-meta">

            <span className="case-project-number">
              {projectNumber}
              <span> / {projectTotal}</span>
            </span>

            <span className="case-editorial-line" />

            <span className="mono-label">
              {project.year} /{" "}
              {getLocalizedKind(project.kind, language)}
            </span>

          </div>

          <h1>{project.name}</h1>

          <p className="case-compact__category">
            {project.category[language]}
          </p>

          <div className="case-header-tags">
            {project.badges[language].map((badge) => (
              <span key={badge}>{badge}</span>
            ))}
          </div>

        </header>

        {/* ========================================
            IMAGEM ÚNICA DO PROJETO
        ======================================== */}

        <figure className="case-project-figure">

          <div className="case-compact__cover">
            <img
              src={project.hero}
              alt={
                pt
                  ? `Apresentação visual do projeto ${project.name}`
                  : `Visual presentation of ${project.name}`
              }
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <figcaption className="case-image-caption">

            <span>
              AIWEBSTUDIO — {project.name}
            </span>

            <span>
              {pt ? "Experiência digital" : "Digital experience"}
              {" / "}
              {project.year}
            </span>

          </figcaption>

        </figure>
        
        {/* ========================================
            APRESENTAÇÃO DO PROJETO
        ======================================== */}

        <section className="case-compact__description">

          <div className="case-compact__about">

            <p className="mono-label">
              01 / {pt ? "VISÃO GERAL" : "OVERVIEW"}
            </p>

            <h2>
              {pt ? "Sobre o projeto." : "About the project."}
            </h2>

            <p className="case-project-lead">
              {project.summary[language]}
            </p>

            <div className="case-content-block">

              <span className="case-content-number">01</span>

              <div>
                <h3>
                  {pt ? "O desafio" : "The challenge"}
                </h3>

                <p>{project.challenge[language]}</p>
              </div>

            </div>

            <div className="case-content-block">

              <span className="case-content-number">02</span>

              <div>
                <h3>
                  {pt
                    ? "A solução desenvolvida"
                    : "The developed solution"}
                </h3>

                <p>{project.concept[language]}</p>
              </div>

            </div>

            <div className="case-content-block">

              <span className="case-content-number">03</span>

              <div>
                <h3>
                  {pt ? "Direção artística" : "Art direction"}
                </h3>

                <p>{project.direction[language]}</p>
              </div>

            </div>

          </div>

          {/* ========================================
              FICHA TÉCNICA
          ======================================== */}

          <aside className="case-compact__details">

            <p className="mono-label case-details-label">
              02 / {pt ? "FICHA TÉCNICA" : "PROJECT DETAILS"}
            </p>

            <h3 className="case-details-title">
              {pt
                ? "Design & Tecnologia"
                : "Design & Technology"}
            </h3>

            <div className="case-detail-group">

              <h4>
                {pt ? "Categoria" : "Category"}
              </h4>

              <p>{project.category[language]}</p>

            </div>

            <div className="case-detail-group">

              <h4>
                {pt ? "Tecnologias utilizadas" : "Technology stack"}
              </h4>

              <ul className="case-compact__technologies">
                {project.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

            </div>

            <div className="case-detail-group">

              <h4>
                {pt ? "Diferenciais" : "Project highlights"}
              </h4>

              <ul className="case-compact__highlights">
                {project.badges[language].map((badge) => (
                  <li key={badge}>
                    <span aria-hidden="true">✦</span>
                    {badge}
                  </li>
                ))}
              </ul>

            </div>

            
            <div className="case-detail-signature">
              <span>AIWEBSTUDIO</span>

              <small>Creative Technology Studio</small>
            </div>

          </aside>

        </section>

        {/* ========================================
    CTA FINAL — VEJA VOCÊ MESMO
======================================== */}

{websiteUrl && (
  <section className="case-compact__visit">

    <div
      className="case-visit-decoration"
      aria-hidden="true"
    />

    <div className="case-visit-content">

      <p className="mono-label">
        AIWEBSTUDIO / DIGITAL EXPERIENCE
      </p>

      <h2>
        {pt ? "Veja você" : "See it for"}
        {" "}
        <span className="serif-accent">
          {pt ? "mesmo." : "yourself."}
        </span>
      </h2>

      <p className="case-visit-description">
        {pt
          ? "Conheça os detalhes, explore as interações e descubra como transformamos identidade, estratégia e tecnologia em uma experiência digital."
          : "Discover the details, explore the interactions and see how we transform identity, strategy and technology into a digital experience."}
      </p>

      <a
        className="case-compact__visit-button"
        href={websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        {pt
          ? "Conhecer o projeto completo"
          : "Explore the complete project"}
        {" ↗"}
      </a>

    </div>

  </section>
)}

        {/* ========================================
            NAVEGAÇÃO ENTRE PROJETOS
        ======================================== */}

        <nav
          className="case-compact__bottom case-project-pagination"
          aria-label={
            pt ? "Navegação entre projetos" : "Project navigation"
          }
        >

          {previousProject &&
            previousProject.slug !== project.slug && (
              <Link
                to={`/projects/${previousProject.slug}`}
                className="case-pagination-item case-pagination-prev"
              >
                <small>
                  ← {pt ? "Projeto anterior" : "Previous project"}
                </small>

                <strong>{previousProject.name}</strong>
              </Link>
            )}

          <Link
            to="/"
            state={{ scrollTo: "projects" }}
            className="case-pagination-all"
            aria-label={
              pt ? "Todos os projetos" : "All projects"
            }
          >
            <span
              className="case-grid-icon"
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
              <i />
            </span>

            <small>
              {pt ? "Portfólio" : "Portfolio"}
            </small>
          </Link>

          {nextProject &&
            nextProject.slug !== project.slug && (
              <Link
                to={`/projects/${nextProject.slug}`}
                className="case-pagination-item case-pagination-next"
              >
                <small>
                  {pt ? "Próximo projeto" : "Next project"} →
                </small>

                <strong>{nextProject.name}</strong>
              </Link>
            )}

        </nav>

      </div>

      <Footer language={language} />
    </>
  );
}
