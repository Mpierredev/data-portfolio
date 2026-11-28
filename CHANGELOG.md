# Changelog

Todas as alterações relevantes deste projeto serão documentadas neste arquivo.

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Adicionado

- Projeto Next.js (App Router) com TypeScript em modo estrito e estrutura inicial de camadas e pastas.
- Configuração de ESLint, Prettier, `simple-git-hooks` e `lint-staged`.
- Suítes iniciais de teste com Vitest (`test`) e Playwright (`test:e2e`), além dos scripts `lint`, `typecheck` e `build`.
- Workflow de integração contínua no GitHub Actions executando `lint`, `typecheck`, `test` e `build`.
- `.gitignore`, `README.md` e `CHANGELOG.md` iniciais.
- Camada de domínio (`src/domain`) com tipos de idioma, projeto, embed permitido e `ContentError` em português.
- Carregador de conteúdo (`src/content-loader`) com validação Zod, parser de frontmatter e checagem de cobertura mínima de 80% no Vitest.
- Internacionalização com `next-intl` nas rotas estáticas `/pt` e `/en`, redirecionamento da raiz em `src/proxy.ts`, seletor de idioma e projeto fictício de exemplo.
- Documentação de arquitetura em `docs/arquitetura.md` e atualização do `README.md`.
