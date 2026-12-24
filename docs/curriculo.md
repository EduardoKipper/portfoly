# Currículo em PDF

O botão de baixar currículo entrega um PDF gerado com os textos do próprio site. Mudou o conteúdo, o próximo build já sai com o currículo atualizado, nos dois idiomas.

## Como funciona

- `src/resume/buildResume.ts` monta o PDF com pdfkit a partir de `src/content/{pt,en}`. Só roda no Node: nunca importe em componente.
- No build, `scripts/prerender.mjs` grava `dist/<resume.fileName>` de cada idioma. O link do portfólio usa `SITE_URL` (padrão `https://edukipper.dev`).
- Em desenvolvimento, o plugin `resume-pdf` de `vite.config.ts` gera o arquivo a cada acesso: `/curriculo-eduardo-kipper.pdf` e `/resume-eduardo-kipper.pdf`.
- Os títulos das seções e o nome do arquivo ficam em `site.json`, na chave `resume`.
- O espaçamento se ajusta sozinho para caber em duas páginas. Se o conteúdo crescer demais, o teste avisa.
- O resultado de um projeto é omitido quando só repete as palavras da solução.

## Regras para leitores automáticos (ATS)

Ao mudar o visual, mantenha:

- uma coluna, sem tabelas nem caixas lado a lado, com a ordem de desenho igual à de leitura;
- texto real e selecionável; nada importante só em ícone, imagem, cabeçalho ou rodapé de página;
- marcador `•` seguido de espaço, sem hifenização, espaçamento entre letras ou ligaduras;
- endereços escritos por extenso, além de clicáveis;
- PDF marcado (títulos, parágrafos e listas), com idioma, título, autor e palavras-chave.

A fonte embutida cobre o alfabeto latino. Emojis e setas não aparecem; o teste falha se algum caractere se perder.

`src/resume/buildResume.test.ts` lê o PDF pronto e confere tudo isso contra o conteúdo do site.

## Usar um PDF próprio

Envie o arquivo pelo painel admin no campo do currículo, ou coloque-o em `public/` e informe o caminho em `resume.file` no `site.json` do idioma (ex.: `"file": "/meu-curriculo.pdf"`). Ele substitui o gerado. A chave precisa existir nos dois idiomas: no que continua com o PDF gerado, use `"file": ""`. Para voltar, deixe o campo vazio ou remova a chave dos dois.
