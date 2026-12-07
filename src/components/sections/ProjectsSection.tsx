import { Link } from "react-router-dom";
import { projects } from "../../data/site";
import type { Language } from "../../types/site";
import "./selected-works.css";

export function ProjectsSection({ language, reducedMotion }: { language: Language; reducedMotion: boolean }) {
  const pt = language === "pt";
  return (
    <section id="projects" className={`projects-section panel selected-works${reducedMotion ? " selected-works--static" : ""}`}>
      <div className="works-heading">
        <div>
          <div className="section-index mono-label">04 / 10 — {pt ? "Projetos" : "Projects"}</div>
          <h2>{pt ? "Projetos em" : "Selected"}<br /><span className="serif-accent">{pt ? "Destaque." : "Work."}</span></h2>
        </div>
        <p>{pt ? "Diferentes desafios. Diferentes universos. Criamos experiências digitais que traduzem a identidade de cada negócio." : "Different challenges. Different worlds. We create digital experiences that express each business's identity."}</p>
      </div>
      <div className="works-grid">
        {projects.map((project, index) => (
          <article key={project.slug} className={`work-item${index === 0 || index === 3 ? " work-item--wide" : ""}`}>
            <Link className="work-media" to={`/projects/${project.slug}`} aria-label={`${pt ? "Explorar" : "Explore"} ${project.name}`}>
              <img src={project.hero} alt={`${pt ? "Website de" : "Website for"} ${project.name}`} loading="lazy" decoding="async" />
            </Link>
            <div className="work-body">
              <p className="work-kicker mono-label">{String(index + 1).padStart(2, "0")} / {project.category[language]}</p>
              <h3>{project.name}</h3>
              <p className="work-summary">{project.summary[language]}</p>
              <ul className="work-tags">{project.badges[language].map(badge => <li key={badge}>{badge}</li>)}</ul>
              <div className="work-actions">
                {project.link && <a className="work-visit" href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`${pt ? "Visitar website de" : "Visit website for"} ${project.name}`}>{pt ? "Acessar site" : "Visit website"} ↗</a>}
                <Link to={`/projects/${project.slug}`}>{pt ? "Conhecer o projeto" : "Explore project"} →</Link>
              </div>
              {project.link && <a className="work-domain" href={project.link} target="_blank" rel="noopener noreferrer">{project.link.replace(/^https?:\/\//, "").replace(/\/$/, "")} ↗</a>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
