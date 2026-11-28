# Arquitetura do Projeto

Este documento descreve a organização de camadas, as regras de dependência, o carregamento de conteúdo e o roteamento bilíngue do portfólio.

## Camadas e dependências

A dependência entre camadas é estritamente unidirecional:

`domínio` <- `conteúdo` / `i18n` <- `componentes (UI)` <- `rotas (App Router)`

| Camada   | Pasta                | Pode importar                               | Não pode importar                           |
| -------- | -------------------- | ------------------------------------------- | ------------------------------------------- |
| Domínio  | `src/domain`         | Apenas TypeScript puro                      | React, Next.js, `fs`, qualquer outra camada |
| Conteúdo | `src/content-loader` | `src/domain`, `node:fs`, `node:path`, `zod` | React, Next.js, `src/components`            |
| i18n     | `src/i18n`           | `next-intl`, `src/domain`                   | `src/components`, `src/content-loader`      |
| UI       | `src/components`     | `src/domain`, `src/i18n`                    | `src/content-loader`, `node:fs`             |
| Rotas    | `src/app`            | Todas as camadas acima                      | —                                           |

## Fluxo de dados

1. Cada estudo de caso fica em `content/projects/<slug>/` com `meta.json`, `pt.mdx`, `en.mdx` e arquivo de capa (`cover.webp`).
2. O carregador em `src/content-loader` lê os arquivos do disco, extrai o frontmatter de cada `.mdx`, valida metadados e textos com Zod e valida os domínios permitidos de embed usando as regras de `src/domain`.
3. Inconsistências de arquivo ausente, idioma faltando, esquema inválido, slug duplicado ou domínio de embed não permitido interrompem o build com `ContentError` em português informando arquivo e campo.
4. Os Server Components em `src/app/[locale]` recebem a lista já ordenada por data decrescente e repassam apenas dados prontos aos componentes em `src/components`.

## Internacionalização e geração estática (SSG)

- Os idiomas suportados são `pt` (padrão) e `en`, definidos em `src/domain/locale.ts` e usados por `next-intl` em `src/i18n/routing.ts`.
- O arquivo `src/proxy.ts` (convenção do Next.js 16 para interceptação de requisições) redireciona a raiz `/` para `/pt` ou `/en` conforme preferência de idioma e mantém o prefixo de idioma explícito nas URLs.
- O layout `src/app/[locale]/layout.tsx` exporta `generateStaticParams` e chama `setRequestLocale(locale)` nas rotas para garantir geração estática (SSG) de `/pt` e `/en`.
- Os textos da interface ficam centralizados em `src/i18n/messages/pt.json` e `src/i18n/messages/en.json`.

## Estratégia de estilos

Os estilos utilizam **CSS Modules** combinados com **CSS Custom Properties** (design tokens) definidos em `src/app/globals.css`, sem bibliotecas externas de CSS.
