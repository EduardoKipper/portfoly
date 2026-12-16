import type { SectionProps } from './SectionProps'
import { FaDownload, FaEnvelope } from 'react-icons/fa6'
import { LinkIcon, WhatsappIcon } from '../components/icons'
import { iconProps } from '../lib/iconProps'
import { useContent } from '../i18n/LocaleContext'
import { assetUrl } from '../lib/assetUrl'

export function Contact({ titleAs: Title = 'h2' }: SectionProps) {
  const { site, home } = useContent()
  const { contact } = home

  return (
    <section id="contato" className="section contact" aria-labelledby="contato-titulo">
      <div className="container stack-4">
        <Title id="contato-titulo">{contact.title}</Title>
        <p className="lead">{contact.text}</p>
        <div className="contact__actions">
          <a href={contact.whatsapp.url} className="button button--primary button--large">
            <WhatsappIcon />
            {contact.whatsapp.label}
          </a>
          <a href={`mailto:${contact.email}`} className="button button--secondary button--large">
            <FaEnvelope {...iconProps} />
            {contact.emailLabel}
          </a>
        </div>
        <div className="contact__actions contact__actions--minor">
          {contact.links.map((link) => (
            <a key={link.url} href={link.url} className="button button--ghost">
              <LinkIcon url={link.url} />
              {link.label}
            </a>
          ))}
          {site.resume.file && (
            <a href={assetUrl(site.resume.file)} className="button button--ghost" download>
              <FaDownload {...iconProps} />
              {site.resume.label}
            </a>
          )}
        </div>
        <ul className="contact__details meta">
          <li>{contact.email}</li>
          <li>{contact.location}</li>
          <li>{contact.workModes}</li>
          {contact.targetRoles && <li>{contact.targetRoles}</li>}
        </ul>
      </div>
    </section>
  )
}
