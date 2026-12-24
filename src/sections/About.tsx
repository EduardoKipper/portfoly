import type { SectionProps } from './SectionProps'
import { useContent } from '../i18n/LocaleContext'
import { assetUrl } from '../lib/assetUrl'
import './About.css'

export function About({ titleAs: Title = 'h2' }: SectionProps) {
  const { about } = useContent().home

  const Sub = Title === 'h1' ? 'h2' : 'h3'

  return (
    <section id="sobre" className="section" aria-labelledby="sobre-titulo">
      <div className="container">
        <Title id="sobre-titulo" className="about__title">
          {about.title}
        </Title>
        <div className="about__body">
          <div className="stack-4">
            <p className="lead about__bio">{about.bio}</p>
            <p>
              <span className="about__name">{about.fullName}</span>
              <span className="muted">{about.location}</span>
            </p>
          </div>
          <div className="stack-6">
            {about.photo && (
              <img
                className="about__photo"
                src={assetUrl(about.photo.src)}
                alt={about.photo.alt}
                width={about.photo.width}
                height={about.photo.height}
                loading="lazy"
              />
            )}
            <div className="stack-2">
              <Sub className="heading-3">{about.approachTitle}</Sub>
              <ol className="about__steps">
                {about.workingApproach.map((item, index) => (
                  <li key={item} className="about__step">
                    <span className="about__step-number" aria-hidden="true">
                      {index + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </div>
            <div className="stack-2">
              <Sub className="heading-3">{about.languagesTitle}</Sub>
              <ul className="marker-list">
                {about.languages.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
