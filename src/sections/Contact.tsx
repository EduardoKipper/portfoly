import type { SectionProps } from './SectionProps'
import { FaEnvelope, FaFileArrowDown } from 'react-icons/fa6'
import { LinkIcon, WhatsappIcon } from '../components/icons'
import { iconProps } from '../lib/iconProps'
import { resumeUrl } from '../lib/resumeUrl'
import { useContent } from '../i18n/LocaleContext'
import './Contact.css'

export function Contact({ titleAs: Title = 'h2' }: SectionProps) {
  const { site, home } = useContent()
  const { contact } = home

  return (
    <section id="contato" className="panel scene-dark contact" aria-labelledby="contato-titulo">
      <div className="container contact__inner">
        <Title id="contato-titulo" className="contact__title">
          {contact.title}
        </Title>
        <p className="lead contact__text">{contact.text}</p>
        <div className="contact__actions">
          <a href={contact.whatsapp.url} className="button button--primary button--large">
            <WhatsappIcon />
            {contact.whatsapp.label}
          </a>
          <a href={`mailto:${contact.email}`} className="button button--secondary button--large">
            <FaEnvelope {...iconProps} />
            {contact.emailLabel}
          </a>
          <a href={resumeUrl(site)} download className="button button--secondary button--large">
            <FaFileArrowDown {...iconProps} />
            {site.resume.label}
          </a>
        </div>
        <div className="contact__links">
          {contact.links.map((link) => (
            <a key={link.url} href={link.url} className="button button--ghost">
              <LinkIcon url={link.url} />
              {link.label}
            </a>
          ))}
        </div>
        <ul className="contact__details">
          <li>{contact.email}</li>
          <li>{contact.location}</li>
          <li>{contact.workModes}</li>
          {contact.targetRoles && <li>{contact.targetRoles}</li>}
        </ul>
      </div>
    </section>
  )
}
