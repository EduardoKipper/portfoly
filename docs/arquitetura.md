# Arquitetura

## Stack

- **Vite + React 19 + TypeScript**: site estático (SPA), sem servidor próprio.
- **React Router** (modo de dados, `createBrowserRouter`): rotas por idioma.
- **oxlint** para lint e **Prettier** para formatação.
- **Vitest + Testing Library + jsdom** para testes. Os testes têm um tsconfig próprio (`tsconfig.test.json`), com tipos do Node, separado do código do app.

## Estrutura de pastas

```
src/
  app/          Rotas e layouts (LocaleLayout define o idioma da árvore)
  pages/        Uma página por rota: HomePage, ProjectsPage, AboutPage, ExperiencePage, ContactPage, ProjectPage, NotFoundPage
  sections/     Seções reutilizadas pelas páginas (Hero, Projects, About...) e seus estilos
  components/   Peças reutilizáveis: Header, Footer, CommandPalette, PageLink, NextPage, Piano
  resume/       Currículo em PDF, gerado só no build e no servidor de desenvolvimento
  lib/          Utilitários sem layout (assetUrl, resumeUrl, techIcons, som do piano)
  i18n/         Idiomas, caminhos por idioma e acesso ao conteúdo
  content/      Textos do site, um diretório por idioma (pt/, en/)
  styles/       Tokens e estilos globais (ver identidade-visual.md)
  test/         Configuração e utilitários de teste
public/         Arquivos servidos sem processamento: favicon, admin/ (painel) e images/ (mídia do painel)
docs/           Esta documentação
```

## Rotas

| Português         | Inglês               | Página                                        |
| ----------------- | -------------------- | --------------------------------------------- |
| `/`               | `/en`                | Início: apresentação e resultados em destaque |
| `/projetos`       | `/en/projects`       | Lista de projetos                             |
| `/projetos/:slug` | `/en/projects/:slug` | Detalhe de projeto                            |
| `/sobre`          | `/en/about`          | Sobre, competências e interesses pessoais     |
| `/experiencia`    | `/en/experience`     | Experiência e formação (`#formacao`)          |
| `/contato`        | `/en/contact`        | Contato                                       |
| qualquer outra    | `/en/*`              | Página não encontrada, no idioma do prefixo   |

- O português é o idioma padrão e fica na raiz; o inglês usa o prefixo `/en`.
- Cada grupo de rotas é envolvido por um `LocaleLayout`, que fornece o idioma via contexto, ajusta `<html lang>` e renderiza o link "pular para o conteúdo".
- Um slug que não existe no conteúdo mostra a página não encontrada.
- Os caminhos são montados por `homePath`, `pagePath`, `projectPath` e `anchorTarget` em `src/i18n/locales.ts`; não escreva URLs fixas nos componentes. Os segmentos de cada página por idioma ficam em `pageSegments`, e `alternatePath` os traduz ao trocar de idioma.
- O conteúdo continua indexado pelos mesmos identificadores (`inicio`, `projetos`, `sobre`, `experiencia`, `competencias`, `formacao`, `alem`, `contato`). `anchorTarget` diz em que página cada um mora: competências ficam em `/sobre#competencias`, interesses pessoais em `/sobre#alem` e formação em `/experiencia#formacao`. Links usam `PageLink`, que funciona a partir de qualquer página.
- O item ativo do menu é a página aberta (`aria-current="page"`); o detalhe de um projeto marca "Projetos".
- A seção que abre cada página recebe `titleAs="h1"`, e os subtítulos dela descem um nível (classes `heading-3` e `heading-4` mantêm o tamanho visual).
- O `ScrollRestoration` do React Router leva ao topo ao abrir uma página, rola até a âncora da URL (`#formacao`) e restaura a posição ao voltar.
- Arquivos de `public/` (fotos, currículo) são referenciados com `assetUrl`, que respeita o `base` do Vite.

## Pré-renderização

O `npm run build` gera o app e, em seguida, um HTML estático para cada página:

1. `vite build` gera o app do navegador em `dist/`.
2. `vite build --ssr src/entry-server.tsx` gera uma versão do app para Node em `dist-ssr/`.
3. `scripts/prerender.mjs` renderiza cada caminho de `sitePaths()` (páginas do site e cada projeto, nos dois idiomas) e grava `dist/<caminho>/index.html` com o conteúdo, `<html lang>`, título, descrição, canonical, `hreflang` e Open Graph. Também gera o [currículo](curriculo.md) em PDF nos dois idiomas, `404.html`, `sitemap.xml` e `robots.txt`.

No navegador, `src/main.tsx` hidrata a página quando o HTML corresponde ao caminho atual (atributo `data-path` do `#root`); caso contrário, renderiza do zero. Ao navegar, `DocumentHead` atualiza título e descrição.

Os metadados de cada rota vêm de `getRouteHead` (`src/app/routeHead.ts`), a mesma função usada no servidor e no navegador. Componentes não declaram `<title>` nem `<meta>`.

## Publicação

O site é publicado em `https://edukipper.dev` pelo **Cloudflare Workers** (Worker `portfoly`), com build automático a cada push no branch `main`:

- O Cloudflare Workers Builds roda o comando de build configurado no painel e depois `npx wrangler deploy`.
- O `wrangler.jsonc` publica `dist/` como site estático. Endereços inexistentes recebem o `404.html` com status 404, que mostra a página não encontrada no idioma da URL. Sem esse arquivo, o Wrangler roda uma configuração automática que quebra a pré-renderização.
- A variável de build `SITE_URL=https://edukipper.dev`, definida no painel do Cloudflare (Settings → Build → Variables and secrets), gera canonical, `hreflang` e `sitemap.xml`. `BASE_PATH` não é definido, então o base é `/`.
- `www.edukipper.dev` redireciona com 301 para `edukipper.dev` por uma Redirect Rule do domínio.
- Cada página tem seu próprio `index.html` e responde com status 200.

O workflow `.github/workflows/ci.yml` não publica nada: em todo push e pull request, roda lint, formatação, verificação de tipos, testes e build, para pegar erros antes do merge.

`BASE_PATH` continua suportado para servir o site num subcaminho (ex.: `BASE_PATH=/portfoly/ npm run build`), mas não é usado na publicação atual.

## Testes

- `src/app/routes.test.tsx`: rotas, seções, menu móvel, troca de idioma, cursos e contato.
- `src/app/accessibility.test.tsx`: axe-core nas páginas principais dos dois idiomas (o contraste fica a cargo de `src/styles/contrast.test.ts`, porque o jsdom não calcula estilos).
- `src/app/routeHead.test.ts`: metadados e lista de páginas pré-renderizadas.
- `src/i18n/content.test.ts`: schema e paridade do conteúdo entre idiomas.
- `src/content/adminConfig.test.ts`: sincronia entre o painel admin e o schema.
