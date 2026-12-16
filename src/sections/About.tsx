import type { SectionProps } from './SectionProps'
import { useContent } from '../i18n/LocaleContext'
import { assetUrl } from '../lib/assetUrl'

export function About({ titleAs: Title = 'h2' }: SectionProps) {
  const { about } = useContent().home

  const Sub = Title === 'h1' ? 'h2' : 'h3'

  return (
    <section id="sobre" className="section" aria-labelledby="sobre-titulo">
      <div className="container split">
        <div className="stack-3">
          <Title id="sobre-titulo">{about.title}</Title>
          <p className="lead">{about.bio}</p>
          <p className="meta">
            {about.fullName} · {about.location}
          </p>
        </div>
        <div className="stack-4">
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
            <ol className="steps">
              {about.workingApproach.map((item, index) => (
                <li key={item} className="steps__item">
                  <span className="steps__number" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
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
    </section>
  )
}
