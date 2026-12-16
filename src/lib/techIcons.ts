import type { IconType } from 'react-icons'
import { FaChartColumn, FaCode } from 'react-icons/fa6'
import {
  SiClickup,
  SiCss,
  SiDocker,
  SiExpo,
  SiGit,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiNotion,
  SiObsidian,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTrello,
  SiTypescript,
  SiVuedotjs,
} from 'react-icons/si'

/** Ícone de cada tecnologia, pelo nome como aparece no conteúdo. Sem ícone, a tag fica só com texto. */
const icons: Record<string, IconType> = {
  'power bi': FaChartColumn,
  python: SiPython,
  react: SiReact,
  'react native': SiReact,
  typescript: SiTypescript,
  javascript: SiJavascript,
  'node.js': SiNodedotjs,
  'apis rest': FaCode,
  git: SiGit,
  docker: SiDocker,
  postgresql: SiPostgresql,
  redis: SiRedis,
  'vue/vuetify': SiVuedotjs,
  'next.js': SiNextdotjs,
  expo: SiExpo,
  html: SiHtml5,
  css: SiCss,
  obsidian: SiObsidian,
  notion: SiNotion,
  clickup: SiClickup,
  trello: SiTrello,
}

export function techIcon(name: string): IconType | undefined {
  return icons[name.trim().toLowerCase()]
}
