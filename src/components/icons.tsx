import { FaGithub, FaLink, FaLinkedin, FaWhatsapp } from 'react-icons/fa6'
import { iconProps } from '../lib/iconProps'

export function WhatsappIcon() {
  return <FaWhatsapp {...iconProps} />
}

/** Logo da rede de um link de contato, pelo endereço. */
export function LinkIcon({ url }: { url: string }) {
  if (/linkedin\.com/i.test(url)) return <FaLinkedin {...iconProps} />
  if (/github\.com/i.test(url)) return <FaGithub {...iconProps} />
  if (/wa\.me|whatsapp\.com/i.test(url)) return <WhatsappIcon />
  return <FaLink {...iconProps} />
}
