import { FaArrowRight } from 'react-icons/fa6'
import { useContent } from '../i18n/LocaleContext'
import type { Page } from '../i18n/locales'
import { iconProps } from '../lib/iconProps'
import { PageLink } from './PageLink'
import './NextPage.css'

/** Convite no fim de cada página para seguir à próxima, na ordem do menu. */
export function NextPage({ page }: { page: Page }) {
  const { navigation } = useContent().site
  const item = navigation.items.find(({ anchor }) => anchor === page)
  if (!item) return null

  return (
    <nav className="next-page" aria-label={navigation.next}>
      <PageLink anchor={page} className="container next-page__link">
        <span className="next-page__hint">{navigation.next}</span>
        <span className="next-page__label">
          {item.label}
          <FaArrowRight {...iconProps} className="icon next-page__arrow" />
        </span>
      </PageLink>
    </nav>
  )
}
