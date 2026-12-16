import type { SectionProps } from './SectionProps'
import { FaChevronDown } from 'react-icons/fa6'
import { useId, useState } from 'react'
import { iconProps } from '../lib/iconProps'
import { format } from '../i18n/content'
import { useContent } from '../i18n/LocaleContext'

export function Education({ titleAs: Title = 'h2' }: SectionProps) {
  const { education } = useContent().home
  const [showAll, setShowAll] = useState(false)
  const listId = useId()
  const hasMore = education.courses.length > education.initialCourses
  const maxHours = Math.max(...education.courses.map((course) => course.hours))
  const courses = showAll ? education.courses : education.courses.slice(0, education.initialCourses)

  return (
    <section id="formacao" className="section section--surface" aria-labelledby="formacao-titulo">
      <div className="container split">
        <div className="stack-3">
          <Title id="formacao-titulo">{education.title}</Title>
          <ol className="timeline">
            {education.degrees.map((degree) => (
              <li key={degree.degree} className="timeline__item">
                <div className="degree">
                  <p className="timeline__period">{degree.period}</p>
                  <h3>{degree.degree}</h3>
                  <p className="muted">{degree.institution}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="stack-3">
          <h3>{education.coursesTitle}</h3>
          <ul id={listId} className="course-list">
            {courses.map((course) => (
              <li key={course.title} className="course">
                <p className="course__title">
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
                {/* Carga horária relativa ao curso mais longo; o valor exato está no texto. */}
                <span
                  className="course__bar"
                  aria-hidden="true"
                  style={{ ['--w' as string]: `${(course.hours / maxHours) * 100}%` }}
                />
              </li>
            ))}
          </ul>
          {hasMore && (
            <button
              type="button"
              className="button button--secondary course-list__toggle"
              aria-expanded={showAll}
              aria-controls={listId}
              onClick={() => setShowAll((value) => !value)}
            >
              {showAll ? education.showFewerCourses : education.showAllCourses}
              <FaChevronDown {...iconProps} className="icon course-list__caret" />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
