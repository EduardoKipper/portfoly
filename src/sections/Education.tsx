import type { SectionProps } from './SectionProps'
import { FaChevronDown } from 'react-icons/fa6'
import { useId, useState } from 'react'
import { iconProps } from '../lib/iconProps'
import { format } from '../i18n/content'
import { useContent } from '../i18n/LocaleContext'
import './Education.css'

export function Education({ titleAs: Title = 'h2' }: SectionProps) {
  const { education } = useContent().home
  const [showAll, setShowAll] = useState(false)
  const listId = useId()
  const hasMore = education.courses.length > education.initialCourses
  const courses = showAll ? education.courses : education.courses.slice(0, education.initialCourses)
  const sumHours = (list: typeof courses) => list.reduce((sum, course) => sum + course.hours, 0)

  return (
    <section id="formacao" className="section" aria-labelledby="formacao-titulo">
      <div className="container education">
        <Title id="formacao-titulo">{education.title}</Title>
        <ol className="education__degrees">
          {education.degrees.map((degree) => (
            <li key={degree.degree} className="degree">
              <div className="degree__text">
                <h3 className="degree__title">{degree.degree}</h3>
                <p className="lead muted">{degree.institution}</p>
              </div>
              <p className="degree__period">{degree.period}</p>
            </li>
          ))}
        </ol>
        <div className="stack-3">
          <h3>{education.coursesTitle}</h3>
          <ul
            id={listId}
            className="piano-roll"
            style={{ ['--total' as string]: sumHours(courses) }}
          >
            {courses.map((course, index) => (
              <li key={course.title} className="piano-roll__row">
                <div className="piano-roll__text">
                  <p className="piano-roll__title">
                    {course.certificateUrl ? (
                      <a href={course.certificateUrl}>{course.title}</a>
                    ) : (
                      course.title
                    )}
                  </p>
                  <p className="meta">
                    {course.provider} · {format(education.hoursLabel, { hours: course.hours })} ·{' '}
                    {course.year}
                  </p>
                </div>
                {/* Nota do piano roll: a largura é a carga horária e o início é onde o curso
                    anterior terminou. O valor exato está no texto. */}
                <span className="piano-roll__lane" aria-hidden="true">
                  <span
                    className="piano-roll__note"
                    style={{
                      ['--start' as string]: sumHours(courses.slice(0, index)),
                      ['--hours' as string]: course.hours,
                    }}
                  />
                </span>
              </li>
            ))}
          </ul>
          {hasMore && (
            <button
              type="button"
              className="button button--secondary education__toggle"
              aria-expanded={showAll}
              aria-controls={listId}
              onClick={() => setShowAll((value) => !value)}
            >
              {showAll ? education.showFewerCourses : education.showAllCourses}
              <FaChevronDown {...iconProps} size="1rem" className="icon education__caret" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
