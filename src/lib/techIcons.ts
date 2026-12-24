import type { IconType } from 'react-icons'
import {
  FaArrowRightArrowLeft,
  FaBuilding,
  FaChartColumn,
  FaChartLine,
  FaCircleCheck,
  FaCloud,
  FaCreditCard,
  FaCubes,
  FaDiagramProject,
  FaDisplay,
  FaFlaskVial,
  FaGears,
  FaMagnifyingGlassChart,
  FaMobileScreen,
  FaMoneyBillTransfer,
  FaPlug,
  FaScaleBalanced,
  FaServer,
  FaTableColumns,
  FaUniversalAccess,
  FaWaveSquare,
  FaWindowMaximize,
  FaWpforms,
} from 'react-icons/fa6'
import {
  SiClickup,
  SiCss,
  SiDocker,
  SiElectron,
  SiExpo,
  SiFastify,
  SiGit,
  SiGooglesheets,
  SiHtml5,
  SiJavascript,
  SiJsonwebtokens,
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

/** Ícone de cada tecnologia ou conceito, pela chave de `techKey`. */
const icons: Record<string, IconType> = {
  // Marcas
  python: SiPython,
  react: SiReact,
  'react native': SiReact,
  typescript: SiTypescript,
  javascript: SiJavascript,
  'node.js': SiNodedotjs,
  git: SiGit,
  docker: SiDocker,
  postgresql: SiPostgresql,
  redis: SiRedis,
  'vue/vuetify': SiVuedotjs,
  'next.js': SiNextdotjs,
  expo: SiExpo,
  electron: SiElectron,
  fastify: SiFastify,
  'google sheets': SiGooglesheets,
  html: SiHtml5,
  css: SiCss,
  jwt: SiJsonwebtokens,
  obsidian: SiObsidian,
  notion: SiNotion,
  clickup: SiClickup,
  trello: SiTrello,
  // Marcas sem logo na biblioteca: um símbolo do que elas fazem
  'power bi': FaChartColumn,
  cielo: FaCreditCard,
  hunit: FaBuilding,
  playwright: FaWindowMaximize,
  // Conceitos
  'apis rest': FaPlug,
  'testes unitários': FaFlaskVial,
  microsserviços: FaCubes,
  cloud: FaCloud,
  observabilidade: FaWaveSquare,
  flexbox: FaTableColumns,
  'layouts responsivos': FaDisplay,
  'mobile-first': FaMobileScreen,
  formulários: FaWpforms,
  seo: FaMagnifyingGlassChart,
  acessibilidade: FaUniversalAccess,
  'integração de dados': FaArrowRightArrowLeft,
  'integração backend': FaServer,
  'automação de processos': FaGears,
  'automação financeira': FaMoneyBillTransfer,
  'conciliação financeira': FaScaleBalanced,
  'modelagem de dados': FaDiagramProject,
  'indicadores financeiros': FaChartLine,
  validação: FaCircleCheck,
}

/** Nomes em inglês e variações que são a mesma coisa que uma chave acima. */
const aliases: Record<string, string> = {
  'rest apis': 'apis rest',
  'rest api': 'apis rest',
  'api rest': 'apis rest',
  'unit testing': 'testes unitários',
  'unit tests': 'testes unitários',
  microservices: 'microsserviços',
  observability: 'observabilidade',
  'responsive layouts': 'layouts responsivos',
  forms: 'formulários',
  accessibility: 'acessibilidade',
  'data integration': 'integração de dados',
  'backend integration': 'integração backend',
  'process automation': 'automação de processos',
  'financial automation': 'automação financeira',
  'financial reconciliation': 'conciliação financeira',
  'data modeling': 'modelagem de dados',
  'financial indicators': 'indicadores financeiros',
  validation: 'validação',
}

/** Chave de comparação de uma tecnologia: sem diferenciar maiúsculas nem o idioma do nome. */
export function techKey(name: string): string {
  const key = name.trim().toLowerCase()
  return aliases[key] ?? key
}

/** Ícone pelo nome como aparece no conteúdo, em qualquer idioma. Sem ícone, fica só o texto. */
export function techIcon(name: string): IconType | undefined {
  return icons[techKey(name)]
}
