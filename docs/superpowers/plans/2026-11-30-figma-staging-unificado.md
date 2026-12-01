# Figma staging unificado: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development. Steps use checkbox syntax.

**Goal:** Usar o PR 27 como base e trazer do PR 26: capas SVG locais, 3D por software documentado, e as 6 capturas "Antes" da seção 11.

**Architecture:** Capas viram `coverUrl` local nas fixtures (`/covers/<isbn>.svg`) servido pelo mock via `lib/covers.mjs`; `covers.openlibrary.org` também é atendido localmente. "Antes" = entradas 11-01..11-06 reaproveitam rota/cliente da tela "Depois" mas rodam contra o front do commit `05271e3` num worktree temporário (`lib/antes.mjs`), removido ao fim. `verify.mjs` faz duas rodadas (atual + antes) e compara SHA-256.

**Tech Stack:** Node ESM, Playwright (do `frontend/node_modules`), Vite, `node --test`.

**Spec:** pedido do usuário (sem arquivo de design; escopo pequeno).

## Global Constraints
- Nenhum arquivo de `frontend/`, `backend/`, `docs/ux/` alterado.
- Zero chamada de rede real; hashes idênticos em duas rodadas.
- Manter testes, `hashes.json` e `NAO_CAPTURAVEL` do 27 (sem o item "Antes (PNG)").
- Cena animada não idêntica: registrar no README, não forçar.

## Review Focus
- Capa ausente em algum card/3D/HTML (HTML deve embutir SVG como `data:`).
- Worktree temporário sobrar após falha (usar try/finally).
- Seletor da tela "Antes" inexistente no código antigo.

### Task 1: Capas SVG locais
**Files:** Create `tools/figma-staging/lib/covers.mjs`, `tests/covers.test.mjs`; Modify `lib/api-mock.mjs`, `lib/capture-core.mjs` (inline de `<img>` em data:), `fixtures/books.json`.
**Interfaces:** Produces `coverSvg(book): string` e `coverPath(isbn): string`.
- [ ] Teste: `coverSvg` devolve `<svg` determinístico com título e autor; mock serve `/covers/<isbn>.svg` e `covers.openlibrary.org/b/isbn/<isbn>-L.jpg` como `image/svg+xml`, sem registrar em `blocked`.
- [ ] Implementar; adicionar `coverUrl` em `books.json`; inlinar imagens como `data:` em `serializePage`.
- [ ] `node --test tools/figma-staging/tests/`; commit.

### Task 2: Telas "Antes" (11-01..11-06)
**Files:** Create `lib/antes.mjs`; Modify `lib/env.mjs` (`FIGMA_STAGING_FRONTEND`), `vite.figma.config.mjs`, `lib/server.mjs`, `lib/run-capture.mjs` (`{antes}`), `lib/screens.mjs`, `lib/docs.mjs`, `capture.mjs`, `verify.mjs`, tests.
**Interfaces:** Produces `withAntesWorktree(fn(frontDir))` e `capturaveis({antes})`.
- [ ] Teste: `buildManifest` dá `png`/`html` não nulos para 11-xx; `capturaveis({antes:true})` = 6 telas.
- [ ] Implementar worktree (git worktree add --detach 05271e3, symlink node_modules, remove em finally).
- [ ] Rodar `capture.mjs --antes`; ajustar `esperar` de cada tela ao código antigo; commit.

### Task 3: 3D e verificação
- [ ] Rodar `verify.mjs`; se alguma cena animada diferir entre rodadas, registrar no README (não forçar).
- [ ] Regenerar TELAS.md/manifest/prototipo/hashes; README atualizado; remover "Antes (PNG)" de NAO_CAPTURAVEL.
- [ ] Abrir ≥8 PNGs de seções distintas e conferir; testar HTML no agent-browser.

### Task 4: PR
- [ ] Push da branch e `gh pr create` listando o que veio de cada lado e o que ficou fora.
