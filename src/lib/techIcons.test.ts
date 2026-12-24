import { describe, expect, it } from 'vitest'
import { techIcon, techKey } from './techIcons'

describe('ícones das tecnologias', () => {
  it('trata o mesmo conceito nos dois idiomas como igual, sem diferenciar maiúsculas', () => {
    expect(techKey('REST APIs')).toBe(techKey('APIs REST'))
    expect(techKey(' TypeScript ')).toBe(techKey('typescript'))
    expect(techKey('React Native')).not.toBe(techKey('React'))
  })

  it('não inventa ícone para um nome desconhecido', () => {
    expect(techIcon('Ferramenta inexistente')).toBeUndefined()
  })
})
