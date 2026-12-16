export type TypingFrame = {
  /** Instante, em milissegundos, em que o texto passa a ser exibido. */
  at: number
  text: string
}

type TypingScript = {
  frames: readonly TypingFrame[]
  /** Momento em que a digitação termina, em milissegundos. */
  duration: number
}

const START_DELAY = 700
const KEY_INTERVAL = 85
const BACKSPACE_INTERVAL = 65
const NOTICE_TYPO_PAUSE = 420
const AFTER_CORRECTION_PAUSE = 160

// Variação fixa no intervalo entre teclas: dá ritmo humano sem tornar o resultado aleatório.
const rhythm = [0, 25, -20, 35, -10, 15, -25, 40, 5, -15]

/**
 * Monta a digitação de um nome com um erro proposital no último sobrenome:
 * troca a 2ª e a 3ª letra ("Kipper" vira "Kpi"), apaga o trecho errado e corrige.
 */
export function buildNameTypingScript(name: string): TypingScript {
  const frames: TypingFrame[] = []
  let time = START_DELAY
  let text = ''

  const type = (characters: string) => {
    for (const character of characters) {
      time += KEY_INTERVAL + rhythm[frames.length % rhythm.length]
      text += character
      frames.push({ at: time, text })
    }
  }

  const erase = (count: number) => {
    for (let index = 0; index < count; index += 1) {
      time += BACKSPACE_INTERVAL
      text = text.slice(0, -1)
      frames.push({ at: time, text })
    }
  }

  const lastSpace = name.lastIndexOf(' ')
  const lastWord = name.slice(lastSpace + 1)
  const canMakeTypo = lastSpace > 0 && lastWord.length >= 3

  if (!canMakeTypo) {
    type(name)
    return { frames, duration: time }
  }

  const prefix = name.slice(0, lastSpace + 1)
  const typo = `${lastWord[0]}${lastWord[2]}${lastWord[1]}`

  type(prefix + typo)
  time += NOTICE_TYPO_PAUSE
  erase(2)
  time += AFTER_CORRECTION_PAUSE
  type(lastWord.slice(1))

  return { frames, duration: time }
}
