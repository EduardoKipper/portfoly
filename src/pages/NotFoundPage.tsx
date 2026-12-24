import { FaArrowLeft } from 'react-icons/fa6'
import { Link } from 'react-router'
import { iconProps } from '../lib/iconProps'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { homePath } from '../i18n/locales'
import './NotFoundPage.css'

export function NotFoundPage() {
  const locale = useLocale()
  const { site } = useContent()

  return (
    <section className="panel scene-dark not-found">
      <div className="container not-found__inner">
        {/* Código de erro como número de ficha técnica; a frase abaixo já diz tudo. */}
        <p className="not-found__code" aria-hidden="true">
          404
        </p>
        <h1 className="not-found__title">{site.notFound.title}</h1>
        <Link to={homePath(locale)} className="button button--primary button--large">
          <FaArrowLeft {...iconProps} />
          {site.notFound.backHome}
        </Link>
      </div>
    </section>
  )
}
