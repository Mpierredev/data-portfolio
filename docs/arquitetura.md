# Arquitetura do Projeto

Este documento descreve a organização de camadas, as regras de dependência, o carregamento de conteúdo, a renderização MDX e o roteamento bilíngue do portfólio.

## Camadas e dependências

A dependência entre camadas é estritamente unidirecional:

`domínio` <- `conteúdo` / `i18n` <- `componentes (UI)` <- `rotas (App Router)`

| Camada   | Pasta                | Pode importar                                       | Não pode importar                           |
| -------- | -------------------- | --------------------------------------------------- | ------------------------------------------- |
| Domínio  | `src/domain`         | Apenas TypeScript puro                              | React, Next.js, `fs`, qualquer outra camada |
| Conteúdo | `src/content-loader` | `src/domain`, `node:fs`, `node:path`, `zod`         | React, Next.js, `src/components`            |
| i18n     | `src/i18n`           | `next-intl`, `src/domain`                           | `src/components`, `src/content-loader`      |
| UI       | `src/components`     | `src/domain`, `src/i18n`, `next/*`, MDX server-side | `src/content-loader`, `node:fs`             |
| Rotas    | `src/app`            | Todas as camadas acima                              | —                                           |

## Fluxo de dados

1. Cada estudo de caso fica em `content/projects/<slug>/` com `meta.json`, `pt.mdx`, `en.mdx` e arquivo de capa (`cover.webp`).
2. O carregador em `src/content-loader` lê os arquivos do disco, extrai o frontmatter de cada `.mdx`, valida metadados e textos com Zod e valida os domínios permitidos de embed usando as regras de `src/domain`.
3. Inconsistências de arquivo ausente, idioma faltando, esquema inválido, slug duplicado ou domínio de embed não permitido interrompem o build com `ContentError` em português informando arquivo e campo.
4. A rota estática `src/app/project-assets/[slug]/[filename]/route.ts` gera e serve apenas as capas declaradas em `meta.json`, sem exigir cópia manual para `public/`.
5. Os Server Components em `src/app/[locale]` recebem a lista já ordenada por data decrescente e renderizam o corpo MDX no servidor via `next-mdx-remote/rsc` com `remark-gfm` (`src/components/MdxContent.tsx`).

## Internacionalização, SEO e geração estática (SSG)

- Os idiomas suportados são `pt` (padrão) e `en`, definidos em `src/domain/locale.ts` e usados por `next-intl` em `src/i18n/routing.ts`.
- O arquivo `src/proxy.ts` (convenção do Next.js 16) redireciona a raiz `/` para `/pt` ou `/en` conforme preferência de idioma e mantém o prefixo explícito nas URLs.
- O layout `src/app/[locale]/layout.tsx` exporta `generateStaticParams` e as páginas chamam `setRequestLocale(locale)` para garantir geração estática (SSG) em `/pt`, `/en`, `/[locale]/projects/[slug]` e `/[locale]/about`.
- Rotas inexistentes dentro de `/pt/*` e `/en/*` caem em `src/app/[locale]/[...rest]/page.tsx` e exibem `src/app/[locale]/not-found.tsx` com status HTTP 404 no idioma correspondente.
- O módulo `src/i18n/metadata.ts` centraliza `canonical`, `hreflang` (`pt`, `en` e `x-default`) e metadados Open Graph por página e idioma.
- Os textos da interface ficam centralizados em `src/i18n/messages/pt.json` e `src/i18n/messages/en.json`.

## Estratégia de estilos

Os estilos utilizam **CSS Modules** combinados com **CSS Custom Properties** (design tokens) definidos em `src/app/globals.css`, sem bibliotecas externas de CSS.
