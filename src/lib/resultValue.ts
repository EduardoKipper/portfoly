/**
 * Separa o valor de um resultado em prefixo, número e unidade:
 * "Cerca de 8 h/quinzena" → "Cerca de", "8", "h/quinzena". O número fica como foi escrito ("1.200").
 */
export function splitValue(value: string) {
  const match = /^(\D*)(\d+(?:[.,]\d+)*)(.*)$/.exec(value)
  if (!match) return null
  return { prefix: match[1].trim(), amount: match[2], unit: match[3].trim() }
}

/** Número do resultado para cálculo: ponto ou vírgula antes de três dígitos é separador de milhar. */
export function numericAmount(value: string): number | null {
  const amount = splitValue(value)?.amount
  if (!amount) return null
  return Number(amount.replace(/[.,](?=\d{3}(?!\d))/g, '').replace(',', '.'))
}

export function countsPeople(value: string): boolean {
  return /pessoas|people/i.test(value)
}
