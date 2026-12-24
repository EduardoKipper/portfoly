/*
 * Quebra de linha para textos com mais de um estilo (negrito e regular na mesma linha).
 * O PDFKit só faz isso com `continued`, que não permite medir a altura antes de desenhar;
 * e sem medir não dá para evitar título órfão no fim da página.
 */

export interface Run {
  text: string
  font: string
  color: string
  link?: string
}

/** Largura de um texto já no tamanho final. */
export type Measure = (text: string, font: string) => number

/** Só depois de um espaço a linha pode quebrar; um número fica junto da palavra seguinte (16 horas, R$ 3 milhões). */
function toWords(runs: Run[]): Run[][] {
  const words: Run[][] = []
  let open = false
  for (const run of runs) {
    for (const text of run.text.match(/\S+\s*|\s+/g) ?? []) {
      const piece = { ...run, text }
      if (open) words[words.length - 1].push(piece)
      else words.push([piece])
      open = !/\s$/.test(text) || /^(R\$|\d+)\s+$/.test(text)
    }
  }
  return words
}

/** Distribui os trechos em linhas de até `width`, unindo vizinhos de mesmo estilo. */
export function wrapRuns(runs: Run[], width: number, measure: Measure): Run[][] {
  const lines: Run[][] = []
  let used = 0
  for (const word of toWords(runs)) {
    const full = word.reduce((sum, piece) => sum + measure(piece.text, piece.font), 0)
    // O espaço final pode passar da margem: ele não aparece.
    const visible = word.reduce(
      (sum, piece, index) =>
        sum + measure(index === word.length - 1 ? piece.text.trimEnd() : piece.text, piece.font),
      0,
    )
    if (lines.length === 0 || used + visible > width) {
      lines.push([])
      used = 0
    }
    const line = lines[lines.length - 1]
    for (const piece of word) {
      const last = line.at(-1)
      if (last && sameStyle(last, piece)) last.text += piece.text
      else line.push({ ...piece })
    }
    used += full
  }
  return lines
}

function sameStyle(a: Run, b: Run): boolean {
  return a.font === b.font && a.color === b.color && a.link === b.link
}
