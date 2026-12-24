import type { SiteContent } from '../content/schema'
import { assetUrl } from './assetUrl'

/**
 * Endereço do currículo no idioma do conteúdo. O PDF é gerado no build com os textos do site
 * (src/resume); um arquivo enviado pelo painel em `resume.file` tem preferência.
 */
export function resumeUrl({ resume }: SiteContent): string {
  return assetUrl(resume.file || `/${resume.fileName}`)
}
