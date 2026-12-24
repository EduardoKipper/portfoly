import {
  FaArrowLeft,
  FaArrowRight,
  FaArrowUpRightFromSquare,
  FaEnvelope,
  FaGithub,
} from 'react-icons/fa6'
import { Link, useParams } from 'react-router'
import { iconProps } from '../lib/iconProps'
import { techIcon } from '../lib/techIcons'
import { WhatsappIcon } from '../components/icons'
import { ProjectCover } from '../components/ProjectCover'
import { ProjectResult } from '../components/ProjectRow'
import { PageLink } from '../components/PageLink'
import { findProject, format } from '../i18n/content'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import { NotFoundPage } from './NotFoundPage'
import './ProjectPage.css'

function TechList({ items }: { items: string[] }) {
  return (
    <ul className="tag-list">
      {items.map((tech) => {
        const Icon = techIcon(tech)
        return (
          <li key={tech} className="tag tag--icon" translate="no">
            {Icon && <Icon {...iconProps} size="1rem" />}
            {tech}
          </li>
        )
      })}
    </ul>
  )
}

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
  const hasResults = project.results.length > 0

  return (
    <article className="project-page">
      <header className="panel scene-dark project-hero" data-results={hasResults}>
        <div className="container project-hero__layout">
          <PageLink anchor="projetos" className="project-hero__back">
            <FaArrowLeft {...iconProps} />
            {labels.backToProjects}
          </PageLink>
          <div className="project-hero__main">
            <h1>{project.title}</h1>
            <p className="lead project-hero__summary">{project.summary}</p>
          </div>
          {hasResults && (
            <ul className="project-hero__results">
              {project.results.map((result) => (
                <li key={result.value}>
                  <ProjectResult value={result.value} />
                  <p className="project-hero__label">{result.label}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <div className="container project-page__content">
        {project.cover && <ProjectCover project={project} />}

        <div className="project-page__body">
          <section className="project-spec" aria-labelledby="ficha">
            <h2 id="ficha" className="project-spec__title">
              {labels.specTitle}
            </h2>
            <dl className="project-spec__list">
              <div>
                <dt>{labels.areaTitle}</dt>
                <dd>{project.category}</dd>
              </div>
              {project.teamSize && (
                <div>
                  <dt>{labels.roleTitle}</dt>
                  <dd>{format(labels.teamSize, { count: project.teamSize })}</dd>
                </div>
              )}
              <div>
                <dt id="tecnologias">{labels.technologiesTitle}</dt>
                <dd>
                  <TechList items={project.technologies} />
                </dd>
              </div>
              {hasLinks && (
                <div>
                  <dt id="links">{labels.linksTitle}</dt>
                  <dd className="project-spec__links">
                    {project.repositoryUrl && (
                      <a href={project.repositoryUrl} className="button button--secondary">
                        <FaGithub {...iconProps} />
                        {labels.repository}
                      </a>
                    )}
                    {project.demoUrl && (
                      <a href={project.demoUrl} className="button button--solid">
                        <FaArrowUpRightFromSquare {...iconProps} />
                        {labels.demo}
                      </a>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          <div className="project-story">
            {project.context && (
              <section aria-labelledby="contexto">
                <h2 id="contexto">{labels.contextTitle}</h2>
                <p>{project.context}</p>
              </section>
            )}
            <section aria-labelledby="contribuicao">
              <h2 id="contribuicao">{labels.roleTitle}</h2>
              <p>{project.role}</p>
            </section>
            <section aria-labelledby="solucao">
              <h2 id="solucao">{labels.solutionTitle}</h2>
              <p>{project.solution}</p>
            </section>
            <section aria-labelledby="resultados">
              <h2 id="resultados">{labels.resultsTitle}</h2>
              <p>{project.result}</p>
            </section>
            {project.process && project.process.length > 0 && (
              <section aria-labelledby="processo">
                <h2 id="processo">{labels.processTitle}</h2>
                <ol className="process">
                  {project.process.map((step) => (
                    <li key={step.title} className="process__step">
                      <div className="process__heading">
                        <h3 className="process__title">{step.title}</h3>
                        {step.period && <p className="meta">{step.period}</p>}
                      </div>
                      {step.description.split(/\n\s*\n/).map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                      {step.technologies && step.technologies.length > 0 && (
                        <TechList items={step.technologies} />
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
        </div>

        <section className="project-contact" aria-labelledby="projeto-conversa">
          <div className="project-contact__text">
            <h2 id="projeto-conversa">{home.contact.title}</h2>
            <p className="muted">{home.contact.text}</p>
          </div>
          <div className="project-contact__actions">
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
          <nav className="project-next" aria-label={labels.nextProject}>
            <Link to={projectPath(locale, next.slug)} className="project-next__link">
              <span>{next.title}</span>
              <FaArrowRight {...iconProps} className="icon project-next__arrow" />
            </Link>
            <p className="meta project-next__label">{labels.nextProject}</p>
          </nav>
        )}
      </div>
    </article>
  )
}
