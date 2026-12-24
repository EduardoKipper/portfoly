# Identidade visual: Preto Piano

Preto piano é o instrumento e também o acabamento laqueado dos carros de luxo. O site junta os dois: página branca, blocos em preto laqueado e o laranja como sinal, uma luz acesa ou uma tecla pressionada. Substitui a Noite Âmbar (ver decisão 012 em [decisões](decisoes.md)).

## Arquivos

```
src/styles/
  index.css           Ponto de entrada: fontes, tokens, base e componentes
  tokens.css          Variáveis CSS das duas cenas: cores, tipografia, espaço, forma, foco e movimento
  base.css            Estilos dos elementos HTML (body, títulos, links, foco)
  components.css      Padrões compartilhados: .container, .section, .panel, .button, .tag, .key
  contrast.test.ts    Verifica o contraste dos pares de cor usados em texto, nas duas cenas
src/sections/sections.css   Layout compartilhado: pilhas, texto de abertura e listas
```

O estilo de cada componente fica num `.css` ao lado dele e usa somente tokens, nunca cores soltas (as exceções são as faces da linha de produção, a paleta própria da busca rápida e as transparências do cabeçalho e da capa). O `index.css` é importado antes de tudo em `main.tsx`, para o estilo do componente valer sobre o global.

## Cores

| Token              | Cena clara | Cena escura | Uso                                          |
| ------------------ | ---------- | ----------- | -------------------------------------------- |
| `--bg`             | `#FFFFFF`  | `#0B0B0D`   | Fundo                                        |
| `--surface`        | `#F3F3F4`  | `#17171A`   | Bloco discreto                               |
| `--surface-raised` | `#E7E7EA`  | `#26262B`   | Item ativo                                   |
| `--text`           | `#0B0B0D`  | `#FFFFFF`   | Títulos e texto                              |
| `--text-muted`     | `#5B5B64`  | `#A9A9B2`   | Metadados e texto secundário                 |
| `--accent`         | `#B54200`  | `#FF8A47`   | Laranja legível: links, foco e textos curtos |

Valores fixos nas duas cenas: `--ink` `#0B0B0D`, `--paper` `#FFFFFF` e `--orange` `#FF6B1A`.

Regras:

- **Cenas.** `.scene-dark` só troca os valores dos tokens; os componentes de dentro se adaptam. `.panel` desenha o bloco laqueado (reflexo leve no topo e canto inferior direito chanfrado).
- **Laranja vivo é luz.** `--orange` só em preenchimentos, sempre com texto `--ink` por cima. Como texto sobre branco ele não tem contraste: ali vale `--accent`.
- No máximo um botão laranja por bloco. A segunda ação é `.button--solid` ou `.button--secondary`.
- Links não usam sublinhado (pedido do usuário em 02/10/2026).
- Novos pares de cor para texto entram em `contrast.test.ts`, que exige 4,5:1 nas duas cenas.

## Tipografia

- **Mona Sans** variável (`@fontsource-variable/mona-sans`), empacotada com o site. O eixo de largura dá a hierarquia: texto em 100 %, títulos em 112 %, nome e números em 125 %.
- Números de resultado seguem o desenho de uma ficha técnica de carro: número enorme (`--text-number`) e unidade pequena ao lado.
- Listas grandes (projetos, próxima página) usam peso leve.
- **Martian Mono** ficou só no que é teclado ou terminal: a busca Ctrl K, as teclas de atalho e o `whoami` da capa.
- Texto com no mínimo 14 px e parágrafos limitados a 62 caracteres (`--measure`).

## Forma, foco e movimento

- Cantos quase retos, com um chanfro no canto inferior direito dos blocos e botões (`corner-shape: bevel`). Navegadores sem suporte mostram o canto arredondado.
- Foco visível em todo elemento interativo: contorno de 2 px em `--accent`.
- Área de toque mínima de 44 px.
- Todo movimento fica dentro de `prefers-reduced-motion: no-preference`. Sem movimento ou sem JavaScript, o conteúdo inteiro aparece.

## Elementos de cada página

- **Capa** (`Hero.tsx`): a foto ocupa o painel e o nome é digitado com um erro proposital, apagado e corrigido (`typingScript.ts`), uma vez por visita. Só o nome espera: cargo, resumo e botões aparecem de imediato, porque o recrutador precisa deles primeiro. O campo “Para onde você quer ir?” abre a busca rápida.
- **Linha de produção** (`Highlights.tsx`, `ProductionLine.tsx`, `isometric.ts`): os resultados em destaque viram estações de uma fábrica isométrica desenhada em código. Pessoas viram consoles; os outros resultados alternam entre máquina e pilha. A quantidade de luzes, consoles ou placas é o próprio número do resultado, até 25 peças. O desenho vai de trás para a frente, por trechos: cada máquina e depois o que sai dela, para a próxima máquina cobrir os blocos que entram. A rolagem define `--s` (posição na linha) e `--cam` (câmera) e o CSS monta as peças; a seção fica fixa na tela enquanto isso, sem sequestrar a rolagem.
- **Projetos** (`Projects.tsx`): identidade fixa de um lado e os nomes grandes do outro, com prévia do projeto em foco.
- **Detalhe de projeto** (`ProjectPage.tsx`): resultado como número de ficha técnica, coluna fixa com os dados e, ao lado, o texto e o processo.
- **Habilidades** (`Skills.tsx`): inventário de ícones navegável pelas setas; o painel mostra em que projetos cada item foi usado, calculado a partir de `project.technologies`. O ícone de cada nome vem de `lib/techIcons.ts`; um nome novo, ainda sem ícone próprio, usa o genérico.
- **Fora do código** (`Beyond.tsx`, `Piano.tsx`): interesses pessoais e um piano que toca de verdade (WebAudio), por clique, toque ou teclado. O som só começa por ação do visitante.
- **Cursos** (`Education.tsx`): cada curso é uma nota num piano roll; a largura é a carga horária e a posição é a soma das anteriores.
- **Próxima página** (`NextPage.tsx`): convite no fim de cada página, na ordem do menu.

## Busca rápida

`src/components/CommandPalette.tsx`: abre com Ctrl K (⌘K no Mac), pelo botão do cabeçalho ou pela capa. Lista páginas, projetos, currículo, troca de idioma, e-mail e links, e filtra por nome, grupo e destino (digitar `/en` ou `/projetos` funciona). Usa o `<dialog>` nativo com combobox e listbox acessíveis. É a parte preferida do dono do site, por isso manteve a cara de terminal. Os textos ficam em `site.palette`.

## Seletor de idioma

`src/components/LanguageSwitch.tsx`: um switch (`role="switch"`) com as bandeiras do Brasil e dos EUA. Desligado é português e ligado é inglês. Troca com clique, toque, teclado (Espaço ou Enter) ou arrastando o anel até a outra bandeira, e mantém a página e a seção atuais.

## Imagem de compartilhamento

`public/og-image.png` (1200 × 630), referenciada em `og:image` e `twitter:image` pelo pré-render quando `SITE_URL` está definido.
