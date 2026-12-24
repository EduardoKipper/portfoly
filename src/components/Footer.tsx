import { FaArrowUp } from 'react-icons/fa6'
import { LinkIcon } from './icons'
import { iconProps } from '../lib/iconProps'
import { useContent } from '../i18n/LocaleContext'
import { PageLink } from './PageLink'
import './Footer.css'

const currentYear = new Date().getFullYear()

export function Footer() {
  const { site, home } = useContent()

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__status">
          {/* O ano do HTML pré-renderizado pode ser anterior ao do navegador. */}
          <p className="site-footer__name" suppressHydrationWarning>
            © {currentYear} {site.brand.name}
          </p>
          {site.footer.tagline && <p className="meta">{site.footer.tagline}</p>}
        </div>
        <nav aria-label={site.footer.socialLabel}>
          <ul className="site-footer__links">
            {[home.contact.whatsapp, ...home.contact.links].map((link) => (
              <li key={link.url}>
                <a href={link.url}>
                  <LinkIcon url={link.url} />
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <PageLink anchor="inicio">
                <FaArrowUp {...iconProps} />
                {site.footer.backToTop}
              </PageLink>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
