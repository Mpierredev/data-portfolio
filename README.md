# Portfólio de Dados — Márcio Monteiro

Site-vitrine bilíngue (PT/EN) em Next.js e TypeScript para apresentar projetos de dados em formato de estudo de caso, com geração estática e embeds sob demanda.

## Pré-requisitos

- Node.js `>= 20.9` (recomendado `22.x`)
- npm

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` no navegador.

## Scripts disponíveis

| Script              | Descrição                                                      |
| ------------------- | -------------------------------------------------------------- |
| `npm run dev`       | Inicia o servidor de desenvolvimento                           |
| `npm run lint`      | Executa ESLint (sem avisos) e verifica formatação com Prettier |
| `npm run typecheck` | Gera tipos do Next.js e executa `tsc --noEmit`                 |
| `npm run test`      | Executa testes unitários com Vitest                            |
| `npm run test:e2e`  | Executa testes ponta a ponta com Playwright                    |
| `npm run build`     | Gera o build de produção                                       |

Antes de rodar `npm run test:e2e` pela primeira vez, instale o navegador do Playwright:

```bash
npx playwright install chromium
```

## Estrutura de pastas

```text
content/projects/     Estudos de caso e metadados por projeto
public/               Arquivos estáticos, currículos e imagens Open Graph
src/domain/           Tipos e regras puras de negócio
src/content-loader/   Leitura e validação de conteúdo
src/i18n/             Configuração e mensagens de internacionalização
src/components/       Componentes de interface
src/app/              Rotas e layouts do Next.js (App Router)
tests/                Testes unitários e ponta a ponta
docs/                 Documentação técnica pública
```
