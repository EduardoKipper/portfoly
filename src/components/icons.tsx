import { GithubLogo, LinkedinLogo, LinkSimple, WhatsappLogo } from '@phosphor-icons/react/ssr'
import { iconProps } from '../lib/iconProps'

/** Logo da rede de um link de contato, pelo endereço. */
export function LinkIcon({ url }: { url: string }) {
  if (/linkedin\.com/i.test(url)) return <LinkedinLogo {...iconProps} />
  if (/github\.com/i.test(url)) return <GithubLogo {...iconProps} />
  if (/wa\.me|whatsapp\.com/i.test(url)) return <WhatsappLogo {...iconProps} />
  return <LinkSimple {...iconProps} />
}
