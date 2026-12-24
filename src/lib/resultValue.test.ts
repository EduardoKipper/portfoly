import { describe, expect, it } from 'vitest'
import { countsPeople, numericAmount, splitValue } from './resultValue'

describe('valor de um resultado', () => {
  it('separa prefixo, número e unidade', () => {
    expect(splitValue('16 h/semana')).toEqual({ prefix: '', amount: '16', unit: 'h/semana' })
    expect(splitValue('Cerca de 8 h/quinzena')).toEqual({
      prefix: 'Cerca de',
      amount: '8',
      unit: 'h/quinzena',
    })
  })

  it('mantém inteiros os números com separador', () => {
    expect(splitValue('R$ 1.500/mês')).toEqual({ prefix: 'R$', amount: '1.500', unit: '/mês' })
    expect(splitValue('1,5 h/dia')).toEqual({ prefix: '', amount: '1,5', unit: 'h/dia' })
    expect(numericAmount('R$ 1.500/mês')).toBe(1500)
    expect(numericAmount('1,200 hours')).toBe(1200)
    expect(numericAmount('1,5 h/dia')).toBe(1.5)
  })

  it('devolve nulo quando não há número', () => {
    expect(splitValue('Sem número')).toBeNull()
    expect(numericAmount('Sem número')).toBeNull()
  })

  it('reconhece contagem de pessoas nos dois idiomas', () => {
    expect(countsPeople('6 pessoas')).toBe(true)
    expect(countsPeople('6 people')).toBe(true)
    expect(countsPeople('16 h/semana')).toBe(false)
  })
})
