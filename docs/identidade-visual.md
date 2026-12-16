# Identidade visual: Noite Âmbar

A base da identidade é a seção 2 de `portfolio-spec.md`. Desde a decisão 009 ela tem uma leitura de terminal: fundo preto, uma família monoespaçada, cantos retos, linhas de 1 px no lugar de cards e uma grade visível. No código, tudo vira tokens CSS.

## Arquivos

```
src/styles/
  index.css           Ponto de entrada: fonte, tokens, base e componentes
  tokens.css          Variáveis CSS: cores, tipografia, espaço, forma, foco e movimento
  base.css            Estilos dos elementos HTML (body, títulos, links, foco)
  components.css      Padrões compartilhados: .container, .section, .button, .card, .tag, .cursor
  contrast.test.ts    Verifica o contraste dos pares de cor usados em texto
```

Estilos específicos de um componente ficam em um arquivo `.css` ao lado dele e usam somente tokens, nunca valores de cor soltos.

## Cores

| Token              | Cor             | HEX       | Uso                                  |
| ------------------ | --------------- | --------- | ------------------------------------ |
| `--bg`             | Noite           | `#000000` | Fundo principal e texto sobre acento |
| `--surface`        | Ardósia         | `#150E07` | Rodapé e linha em destaque           |
| `--surface-raised` | Ardósia elevada | `#21160B` | Item ativo do menu                   |
| `--text-muted`     | Névoa           | `#A8957F` | Legendas, datas e texto secundário   |
| `--text`           | Marfim          | `#F4E9DA` | Títulos e texto principal            |
| `--accent`         | Âmbar           | `#FF8A1F` | CTA principal, links e assinatura    |
| `--success`        | Verde fósforo   | `#50FA7B` | Resultados (saída bem-sucedida)      |
| `--rose`           | Rosa seco       | `#D18B9F` | Detalhes editoriais                  |

Regras:

- Texto Marfim ou Névoa sobre Noite ou Ardósia. Nunca Marfim sobre Âmbar, Verde fósforo ou Rosa seco.
- Botão principal: fundo Âmbar com texto Noite (`--on-accent`). No hover o fundo clareia para `--accent-hover`; pressionado desloca 1 px.
- Links não usam sublinhado (pedido do usuário em 02/10/2026). São identificados pela cor Âmbar e pelo contexto (menu, botões, setas); no hover passam para Marfim.
- Um acento dominante por bloco.
- Novos pares de cor para texto entram na lista de `contrast.test.ts`, que exige 4,5:1.

## Tipografia

- Fonte Martian Mono variável, empacotada com o site (`@fontsource-variable/martian-mono`), sem requisição a serviços externos. Fallback: as monoespaçadas do sistema.
- O eixo de largura dá a hierarquia: texto corrido estreito (`--width-body`, 87,5 %), títulos no normal (`--width-heading`) e o nome no topo largo (`--width-display`, 112,5 %, peso 780).
- Números tabulares em todo o site, para datas e resultados alinharem.
- Tamanhos fluidos com `clamp()`: H1 de 36 a 64 px, H2 de 26 a 40 px, corpo de 15 a 17 px (a mono ocupa mais espaço por letra), metadados com no mínimo 14 px.
- Parágrafos limitados a 64 caracteres (`--measure`).

## Espaço e layout

- Escala em múltiplos de 8 px (`--space-1` = 8 px até `--space-14` = 112 px).
- Conteúdo com largura máxima de 1200 px dentro de `.container`, com margens laterais de 20 a 48 px (`--gutter`).
- Seções com 48 a 112 px de espaço vertical (`.section`).
- Cantos retos em tudo (`--radius-card` e `--radius-button` valem 0). Blocos se separam por linhas de 1 px (`--rule`), não por sombras.
- Em telas a partir de 1024 px, o conteúdo corre entre duas linhas verticais (a borda do `main`), deixando a grade visível.
- Projetos, cursos, formação e resultados são listas em linhas; competências formam uma grade de células encostadas, com o nível em um medidor de três quadradinhos Âmbar (`skills.groups[].level`: basic, intermediate ou advanced; os nomes ficam em `skills.levelLabels`).
- Área de toque mínima de 44 px.

## Foco e movimento

- Foco visível em todo elemento interativo: contorno Âmbar de 2 px com afastamento de 3 px. A especificação sugeria Rosa seco; o usuário pediu Âmbar em 02/10/2026. O teste de contraste garante pelo menos 3:1 sobre os fundos.
- Transições de 150 a 220 ms. Com `prefers-reduced-motion: reduce`, as durações vão a zero e a rolagem suave é desligada.
- Abertura da página (`sections.css`, `Hero.tsx`): a linha de comando aparece digitada, o retrato desce com uma linha de varredura, o nome é digitado com um erro proposital no sobrenome, apagado e corrigido (`typingScript.ts`); ao fim, o resto entra em sequência. Roda uma vez por visita, só depois da hidratação e só com movimento permitido. O HTML pré-renderizado e os leitores de tela recebem o nome completo.
- Movimentos com Motion, sempre em resposta ao visitante: bloco do menu que desliza até a página aberta e destaque da busca rápida.
- Na lista de projetos, a linha sob o ponteiro ou com foco ganha fundo de superfície e uma barra Âmbar à esquerda, com transição curta de cor.
- O menu completo aparece a partir de 1024 px; abaixo disso vira o menu recolhido. O retrato fica ao lado do texto também só a partir de 1024 px.
- Barra de progresso de leitura sob o cabeçalho, feita com animação ligada à rolagem do CSS. Decorativa; navegadores sem suporte não a mostram.

## Elementos visuais

- **Resultados** (`Highlights.tsx`): números grandes em Verde fósforo com contador ao entrar na tela e um medidor de células (uma por hora economizada ou por pessoa). O tipo do medidor vem do texto do valor ("h", "pessoas", "people").
- **Capas de projeto** (`ProjectCover.tsx`): a imagem enviada pelo painel em `project.cover`. Sem imagem, o projeto aparece só com texto; na lista, a capa vira uma miniatura à esquerda da linha. Os diagramas gerados da Fase 2 foram removidos (16/12/2026).
- **Ícones de tecnologia** (`lib/techIcons.ts`): nome da tecnologia → ícone; sem entrada, a tag fica só com texto.
- **Linhas do tempo** (`.timeline`) em Experiência e Formação, passos numerados (`.steps`) em "Como trabalho" e barra de carga horária nos cursos.
- **Entrada ao rolar**: seções sobem e aparecem com animação ligada à rolagem do CSS (`view()`), sem JavaScript; some com movimento reduzido ou sem suporte.
- **Imagem de compartilhamento**: `public/og-image.png` (1200 × 630), referenciada em `og:image` e `twitter:image` pelo pré-render quando `SITE_URL` está definido.

## Retrato

A foto do topo (`home.hero.photo`) aparece em fósforo Âmbar: monocromática sobre o acento, com linhas de varredura, e recupera as cores no hover. O arquivo é uma cópia otimizada em WebP (`public/images/hero-eduardo-kipper.webp`, cerca de 40 kB).

## Busca rápida

`src/components/CommandPalette.tsx`: abre com Ctrl K (⌘K no Mac) ou pelo botão "Buscar" do cabeçalho. Lista seções, projetos, troca de idioma, e-mail e links de contato, e filtra por nome, grupo e destino (digitar `/en` ou `/projetos` funciona). Usa o `<dialog>` nativo com combobox e listbox acessíveis. Os textos ficam em `site.palette`.

## Seletor de idioma

`src/components/LanguageSwitch.tsx`: um switch (`role="switch"`) com as bandeiras do Brasil e dos EUA. Desligado é português e ligado é inglês. Troca com clique, toque, teclado (Espaço ou Enter) ou arrastando o anel Âmbar até a outra bandeira, e mantém a página e a seção atuais. As bandeiras são SVG decorativos (`Flags.tsx`); o nome acessível vem do conteúdo (`site.header.englishVersion`).
