# Decisões

## 001 · Site estático com Vite, React e TypeScript (02/10/2026)

O portfólio é uma SPA estática. Não há necessidade de servidor próprio: o conteúdo muda pouco e é publicado por build.

## 002 · Idiomas por prefixo de URL (02/10/2026)

Português na raiz e inglês em `/en`, com o segmento da rota de projeto traduzido. Cada idioma tem URL própria, o que permite compartilhar links e indexar as duas versões.

## 003 · Painel admin com Decap CMS via Git (02/10/2026)

Escolhido pelo usuário entre Decap CMS, Supabase com admin próprio e adiar o admin.

- O painel fica em `/admin` e grava os arquivos de `src/content/` diretamente no repositório, com login pelo GitHub.
- Cada edição vira um commit, então há histórico e reversão; a publicação acontece no próximo build.
- Mantém o site estático e sem custo de backend.
- Substitui o trecho da especificação que dispensava painel administrativo na primeira versão.

## 004 · oxlint em vez de ESLint (02/10/2026)

O modelo atual do Vite já vem com oxlint, que é mais rápido e cobre as regras de React e TypeScript necessárias.

## 005 · Hospedagem no GitHub Pages via Actions (02/10/2026) · substituída pela 008

Pedido do usuário. Publicação gratuita a partir do próprio repositório, com deploy a cada push no `main`.

- Consequência para o painel admin (etapa 5): o Decap CMS com backend GitHub precisa de um serviço de autenticação OAuth, que o GitHub Pages não oferece. Será preciso um pequeno proxy OAuth externo (por exemplo, um Cloudflare Worker gratuito) ou mover a hospedagem para um serviço que já o forneça.
- Rotas profundas eram atendidas pelo `404.html`; desde a decisão 007, cada página tem HTML próprio.

## 006 · Sveltia CMS no lugar do Decap (02/10/2026)

O Sveltia CMS é o sucessor compatível do Decap: usa o mesmo formato de `config.yml`, também grava no repositório e permite login com token pessoal do GitHub. Isso elimina o serviço OAuth que o Decap exigiria no GitHub Pages (decisão 005). Detalhes de uso em [painel admin](painel-admin.md).

## 007 · Pré-renderização das páginas (02/10/2026)

Cada página é gerada como HTML estático no build e hidratada no navegador, sem framework adicional: um build SSR do Vite e um script (`scripts/prerender.mjs`). Assim cada endereço responde 200, com título, descrição, canonical e `hreflang` próprios, o que melhora indexação e prévias de links nas duas línguas.

## 008 · Hospedagem no Cloudflare Workers com domínio próprio (16/12/2026)

Pedido do usuário, que registrou o domínio `edukipper.dev` no Cloudflare. Substitui a decisão 005.

- O Cloudflare Workers Builds gera e publica o site a cada push no `main`; o `wrangler.jsonc` serve `dist/` como assets estáticos.
- O GitHub Pages foi desligado para não haver uma cópia do site em outro endereço competindo na indexação.
- O GitHub Actions continua rodando as checagens em pushes e pull requests, mas não publica mais.

## 009 · Visual de terminal com Martian Mono e Motion (16/12/2026) · visual substituído pela 012

Pedido do usuário, que achou o visual anterior genérico e quis uma página com mais movimento. Escolheu a direção "terminal / brutalista", a troca de fonte e a biblioteca Motion. Detalhes em [identidade visual](identidade-visual.md).

- Mantém a paleta Noite Âmbar com valores mais contrastados: fundo preto, Âmbar `#FF8A1F`, Marfim e Névoa mais quentes. Os resultados passam do verde Sálvia, que ficava apagado ao lado do Âmbar, para um Verde fósforo `#50FA7B`, a cor de "sucesso" do terminal.
- **Martian Mono** (`@fontsource-variable/martian-mono`) substitui a Inter. É monoespaçada, combina com a linguagem de terminal e tem eixo de largura (75–112,5 %): o texto corrido usa a largura estreita, os títulos a normal e o nome no topo a larga. Empacotada com o site, como a Inter era.
- **Motion** (`motion`) entra para dois movimentos que respondem ao visitante: o bloco que desliza até a seção em leitura no menu e o destaque da busca rápida. Os dois usam `layoutId`, que exigiria medir e animar posições à mão. Os recursos são carregados sob demanda com `LazyMotion` (cerca de 11 kB a mais no pacote inicial, comprimido) e respeitam `prefers-reduced-motion` via `MotionConfig`. Na lista de projetos o destaque deslizante foi testado e trocado por um hover simples em CSS: com linhas de alturas diferentes, ele esticava e piscava.
- O topo segue o desenho do redesign original: uma linha de comando (`eduardo@floripa:~$ whoami`), o nome digitado com um erro corrigido, a saída do comando em linhas (função, local, resumo e tecnologias) e o retrato em duotom Âmbar. Os resultados em destaque e a frase de destaque saíram do topo; os resultados continuam em cada projeto.
- A abertura e a barra de progresso de leitura são CSS puro, para não depender do JavaScript: o HTML pré-renderizado mostra tudo pronto e a animação só começa depois da hidratação.
- Busca rápida com Ctrl K / ⌘K: leva a seções, projetos, links de contato e à troca de idioma. Os textos dela ficam em `site.palette`, editáveis no painel.
- O switch de idioma com as bandeiras continua no cabeçalho, com o mesmo comportamento.

## 010 · Ícones do react-icons (16/12/2026)

Pedido do usuário. O pacote `react-icons` (conjunto Font Awesome 6, `react-icons/fa6`) cobre todos os ícones: botões, logos de redes, rodapé, detalhe de projeto e busca rápida. Substitui o Phosphor, que deixava os logos das redes feios.

- Importados de `react-icons/fa6`, com tree-shaking: só os ícones usados entram no build. Funcionam na pré-renderização.
- Sempre decorativos (`aria-hidden`); o texto ao lado dá o nome acessível. Props comuns em `src/lib/iconProps.ts`.
- Tamanhos em pixels inteiros (20 px, ou 16 px em texto pequeno), para o traço não ficar borrado.
- O logo de um link de contato vem do endereço (`LinkIcon`): LinkedIn, GitHub, WhatsApp ou um ícone de link genérico. O WhatsApp também é a ação principal do site (`WhatsappIcon`).

## 011 · Site em páginas separadas (16/12/2026)

Pedido do usuário: em vez de uma única página com rolagem, cada seção principal vira uma página com URL própria.

- Páginas: início (apresentação e resultados), `/projetos`, `/sobre` (com competências), `/experiencia` (com formação) e `/contato`, mais o detalhe de projeto que já existia. No inglês: `/en/projects`, `/en/about`, `/en/experience` e `/en/contact`. Rotas e tabela em [arquitetura](arquitetura.md).
- Cada página tem título, descrição, `h1`, alternativa de idioma e entrada no sitemap próprios (24 páginas pré-renderizadas). O menu marca a página aberta no lugar da seção em leitura; o rastreio de rolagem (`useActiveSection`) foi removido.
- Competências e formação continuam seções com âncora (`#competencias` em `/sobre`, `#formacao` em `/experiencia`); os textos do conteúdo não mudaram.
- Links antigos com âncora (`/#projetos`) deixam de levar à seção; como o site ainda não estava em uso com esses endereços, não há redirecionamento.

## 012 · Identidade Preto Piano, para recrutadores (24/12/2026)

Pedido do usuário: um visual mais profissional e com a cara dele, fugindo de só preto e laranja, com preto, laranja e **branco**. Substitui o visual da decisão 009; Motion, busca rápida e nome digitado continuam.

- Público definido: recrutadores. Cargo, resumo, currículo e projetos aparecem na primeira tela sem esperar animação.
- Referências escolhidas por ele e o que veio de cada uma: iuricode e Roxanne Cook (página clara, respiro, uma cor de destaque), JGB Pedro (foto como capa), Ken Jimmy (seção fixa que se monta com a rolagem), Rhuan Bello (habilidades como grade de ícones) e p5aholic (lista grande de projetos com identidade fixa ao lado). São referências de estrutura; nenhum desenho, texto ou código foi copiado.
- Gostos dele e onde aparecem: piano (nome da identidade, piano tocável, cursos em piano roll), jogos de fábrica e de cidade (linha de produção isométrica), RPG (inventário de habilidades), carros e corrida (ficha técnica com números grandes, preto laqueado). Todas as ilustrações são originais; jogos só são citados em texto.
- **Mona Sans** entra como fonte principal, porque uma monoespaçada no site inteiro cansava a leitura. A Martian Mono fica na busca, nas teclas e no `whoami`.
- O nome digitado e apagado e a busca Ctrl K foram mantidos a pedido dele.
- Habilidades só por categoria, no site e no currículo, sem nível de domínio.

## 013 · Currículo em PDF gerado no build (24/12/2026)

Pedido do usuário: baixar no site um currículo visual, gerado com as informações do próprio site e legível por leitores automáticos (ATS). Detalhes em [currículo](curriculo.md).

- Gerado no build, em português e inglês, e não no navegador: o arquivo tem endereço próprio, abre na hora, não pesa no site e nunca fica desatualizado, porque toda edição de conteúdo já dispara um build.
- Um PDF próprio enviado pelo painel (`site.resume.file`) continua possível e substitui o gerado.
- `pdfkit` porque gera PDF marcado (títulos, parágrafos e listas identificados), com texto real e fontes embutidas. `pdfjs-dist` entra só nos testes, que leem o PDF como um leitor de currículo leria.
