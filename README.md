# Portfólio de Dados — Márcio Monteiro

Site-vitrine bilíngue (PT/EN) em Next.js e TypeScript para apresentar projetos de dados em formato de estudo de caso, com geração estática (SSG) e embeds sob demanda.

## Pré-requisitos

- Node.js `>= 20.9` (recomendado `22.x`)
- npm

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`. A raiz redireciona automaticamente para `/pt` ou `/en` conforme o idioma do navegador.

## Scripts disponíveis

| Script              | Descrição                                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Inicia o servidor de desenvolvimento                                                               |
| `npm run lint`      | Executa ESLint (sem avisos) e verifica formatação com Prettier                                     |
| `npm run typecheck` | Gera tipos do Next.js e executa `tsc --noEmit`                                                     |
| `npm run test`      | Executa testes unitários com Vitest e exige cobertura mínima de 80% em `domain` e `content-loader` |
| `npm run test:e2e`  | Gera o build de produção e executa testes ponta a ponta com Playwright                             |
| `npm run build`     | Gera o build estático de produção                                                                  |

Antes de rodar `npm run test:e2e` pela primeira vez, instale o navegador Chromium do Playwright:

```bash
npx playwright install chromium
```

## Rotas principais

- `/pt` e `/en`: página inicial com os cards de estudos de caso ordenados por data.
- `/pt/projects/<slug>` e `/en/projects/<slug>`: página do estudo de caso com resumo de 60 segundos, embed interativo sob demanda (`EmbedFrame`), links externos e conteúdo MDX renderizado no servidor.
- `/pt/about` e `/en/about`: página Sobre (conteúdo final e currículos em PDF na Etapa 5).
- `/project-assets/<slug>/<arquivo>`: arquivos estáticos de capa servidos a partir de `content/projects/<slug>/`.
- `/embeds/<arquivo>.html`: visualizações HTML estáticas servidas com `sandbox="allow-scripts"`.

## Modelo de conteúdo

Cada estudo de caso vive em `content/projects/<slug>/` com quatro arquivos obrigatórios:

- `meta.json`: `slug` (igual ao nome da pasta), `date` (`AAAA-MM-DD`), `tags`, `stack`, `cover`, links opcionais (`github`, `kaggle`) e `embed` opcional (`tableau`, `streamlit`, `html` ou `link`).
- `pt.mdx` e `en.mdx`: frontmatter com `title` e `summary60`, seguido do estudo de caso em Markdown/MDX.
- `cover.webp` (ou caminho definido em `cover`): imagem de capa do projeto.

Atualmente há um projeto marcado como `isExample: true` (`content/projects/exemplo-ficticio/` + `public/embeds/exemplo-ficticio.html`) para validação técnica das rotas, do carregador e do `EmbedFrame`, a ser removido antes da versão `v1.0.0`.

## Estrutura de pastas e arquitetura

```text
content/projects/        Estudos de caso e metadados por projeto
public/embeds/           Visualizações HTML estáticas locais
public/                  Arquivos estáticos, currículos e imagens Open Graph
src/domain/              Tipos e regras puras (inclui URLs e estados de embed)
src/content-loader/      Leitura e validação de conteúdo com Zod
src/i18n/                Roteamento, metadados SEO/hreflang e mensagens PT/EN (next-intl)
src/components/          Componentes de interface (CSS Modules, EmbedFrame e MDX server-side)
src/app/[locale]/        Rotas localizadas (/pt e /en), Sobre e 404 no App Router
src/app/project-assets/  Rota estática para servir capas de content/projects/
src/proxy.ts             Redirecionamento da raiz e prefixo de idioma
tests/                   Testes unitários (Vitest) e E2E (Playwright)
docs/                    Documentação técnica pública
```

Detalhes das camadas, regras de dependência e cabeçalhos de segurança estão em [docs/arquitetura.md](docs/arquitetura.md).
