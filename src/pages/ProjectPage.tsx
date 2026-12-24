import {
  FaArrowLeft,
  FaArrowRight,
  FaArrowUpRightFromSquare,
  FaEnvelope,
  FaGithub,
} from 'react-icons/fa6'
import { Link, useParams } from 'react-router'
import { iconProps } from '../lib/iconProps'
import { WhatsappIcon } from '../components/icons'
import { ProjectCover } from '../components/ProjectCover'
import { PageLink } from '../components/PageLink'
import { findProject, format } from '../i18n/content'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import { NotFoundPage } from './NotFoundPage'

export function ProjectPage() {
  const { slug } = useParams()
  const locale = useLocale()
  const { site, home, projects } = useContent()
  const project = findProject(locale, slug)

  if (!project) {
    return <NotFoundPage />
  }

  const labels = site.project
  const index = projects.items.indexOf(project)
  const next = projects.items[(index + 1) % projects.items.length]
  const hasLinks = Boolean(project.repositoryUrl || project.demoUrl)

  return (
    <article className="section">
      <div className="container project-detail">
        <PageLink anchor="projetos" className="project-detail__back">
          <FaArrowLeft {...iconProps} />
          {labels.backToProjects}
        </PageLink>

        <header className="project-detail__header">
          <p className="eyebrow">{project.category}</p>
          <h1>{project.title}</h1>
          <p className="lead">{project.summary}</p>
        </header>

        {project.cover && <ProjectCover project={project} />}

        <div className="split project-detail__body">
          <div className="stack-6">
            {project.context && (
              <section className="stack-2" aria-labelledby="contexto">
                <h2 id="contexto">{labels.contextTitle}</h2>
                <p>{project.context}</p>
              </section>
            )}
            <section className="stack-2" aria-labelledby="contribuicao">
              <h2 id="contribuicao">{labels.roleTitle}</h2>
              <p>{project.role}</p>
              {project.teamSize && (
                <p className="meta">{format(labels.teamSize, { count: project.teamSize })}</p>
              )}
            </section>
            <section className="stack-2" aria-labelledby="solucao">
              <h2 id="solucao">{labels.solutionTitle}</h2>
              <p>{project.solution}</p>
            </section>
            {project.process && project.process.length > 0 && (
              <section className="stack-2" aria-labelledby="processo">
                <h2 id="processo">{labels.processTitle}</h2>
                <ol className="process">
                  {project.process.map((step) => (
                    <li key={step.title} className="process__step">
                      <h3 className="process__title">{step.title}</h3>
                      {step.period && <p className="meta">{step.period}</p>}
                      {step.description.split(/\n\s*\n/).map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                      {step.technologies && step.technologies.length > 0 && (
                        <ul className="tag-list">
                          {step.technologies.map((tech) => (
                            <li key={tech} className="tag">
                              {tech}
                            </li>
                          ))}
                        </ul>
                      )}
                      {step.learned && (
                        <p className="process__learned">
                          <strong>{labels.learnedTitle}: </strong>
                          {step.learned}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </div>

          <div className="stack-6 project-detail__aside">
            <section className="stack-2" aria-labelledby="tecnologias">
              <h2 id="tecnologias">{labels.technologiesTitle}</h2>
              <ul className="tag-list">
                {project.technologies.map((tech) => (
                  <li key={tech} className="tag">
                    {tech}
                  </li>
                ))}
              </ul>
            </section>
            <section className="stack-2" aria-labelledby="resultados">
              <h2 id="resultados">{labels.resultsTitle}</h2>
              {project.results.length > 0 && (
                <ul className="project-detail__results">
                  {project.results.map((result) => (
                    <li key={result.value} className="highlight">
                      <p className="highlight__value">{result.value}</p>
                      <p className="highlight__label">{result.label}</p>
                    </li>
                  ))}
                </ul>
              )}
              <p>{project.result}</p>
            </section>
            {hasLinks && (
              <section className="stack-2" aria-labelledby="links">
                <h2 id="links">{labels.linksTitle}</h2>
                <div className="contact__actions">
                  {project.repositoryUrl && (
                    <a href={project.repositoryUrl} className="button button--secondary">
                      <FaGithub {...iconProps} />
                      {labels.repository}
                    </a>
                  )}
                  {project.demoUrl && (
                    <a href={project.demoUrl} className="button button--primary">
                      <FaArrowUpRightFromSquare {...iconProps} />
                      {labels.demo}
                    </a>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>

        <section className="project-detail__cta" aria-labelledby="projeto-conversa">
          <h2 id="projeto-conversa">{home.contact.title}</h2>
          <p>{home.contact.text}</p>
          <div className="contact__actions">
            <a href={home.contact.whatsapp.url} className="button button--primary button--large">
              <WhatsappIcon />
              {home.contact.whatsapp.label}
            </a>
            <a
              href={`mailto:${home.contact.email}`}
              className="button button--secondary button--large"
            >
              <FaEnvelope {...iconProps} />
              {home.contact.emailLabel}
            </a>
          </div>
        </section>

        {next && next !== project && (
          <nav className="project-detail__next" aria-label={labels.nextProject}>
            <p className="meta">{labels.nextProject}</p>
            <Link to={projectPath(locale, next.slug)}>
              {next.title}
              <FaArrowRight {...iconProps} />
            </Link>
          </nav>
        )}
      </div>
    </article>
  )
}
