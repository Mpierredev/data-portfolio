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
- Layout completo com tokens em CSS Custom Properties, cabeçalho acessível com skip link, rodapé e ícone do site.
- Cards responsivos na home (`ProjectCard`), rota estática de capas (`/project-assets/[slug]/[filename]`), página de estudo de caso em MDX (`next-mdx-remote/rsc` com `remark-gfm`), links externos condicionais e página Sobre inicial.
- Metadados de SEO (`canonical`, `hreflang` e Open Graph) por rota/idioma e página 404 localizada (`/pt/*` e `/en/*`).
- Cobertura E2E ampliada para navegação sem erros no console, renderização MDX, SEO, 404 localizada e layout em 360 px.
- Regras puras em `src/domain/embed.ts` para resolução de URLs (`tableau`, `html`, `streamlit`, `link`), normalização de links do Tableau Public e máquina de estados do embed.
- Cabeçalhos de segurança e CSP em `next.config.ts` liberando apenas `'self'`, `https://public.tableau.com` e `https://*.streamlit.app`.
- Componente `EmbedFrame` sob demanda (capa antes do clique, botão `Interagir`, `Abrir em nova aba`, `title` acessível, estados de carregando/erro com nova tentativa e aviso em telas pequenas), integrado com exemplo HTML estático.
- Testes E2E dedicados ao `EmbedFrame` (interação por mouse e teclado, timeout/erro, mobile 360 px e cabeçalhos de segurança).
