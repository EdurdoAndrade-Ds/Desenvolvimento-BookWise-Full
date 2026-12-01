# FIGMA-STATUS — BookWise

Última atualização: 2026-12-01 · Branch: `claude-figma-transferencia` (base: `claude-figma-staging-unificado`, 94 telas com PNG)

## Situação: BLOQUEADO POR LIMITE DO MCP DO FIGMA (nada foi criado no Figma)

- Arquivo Figma do BookWise: **ainda não criado** (`create_new_file` não foi chamado).
- Conta: plano **Starter** ("Eduardo Andrade's team", `team::1348733087192806897`, assento Full, admin).
- Um `use_figma` de leitura (no arquivo do E-Commerce) voltou com
  `You've reached the Figma MCP tool call limit on the Starter plan.`
- Conforme a regra do orçamento, **parei no primeiro erro de limite**, sem nova tentativa e sem loop.

## Chamadas ao MCP do Figma gastas nesta sessão

Contadas na sessão inteira (as duas pastas foram trabalhadas juntas): `whoami` ok, `create_session` ok, `get_figma_skill` ok, `use_figma` bloqueado = 4 chamadas. Nenhuma no BookWise. Fases 1 a 5: 0 chamadas.

## Onde retomar

1. `whoami` e uma leitura simples; se limite de novo, parar.
2. `create_new_file` "BookWise" (design, `planKey` `team::1348733087192806897`) e `create_session` com a chave devolvida. Registrar o link aqui.
3. **Fase 1:** coleção de cores com modos Claro e Escuro a partir de `tokens.json`, variáveis de espaçamento e raio, estilos de texto com DM Sans (Playfair Display só onde `components.md`/`tokens.json` mostrarem uso), e um componente por linha do `components.md` com as variantes reais. Não desenhar o que o app não tem: o `manifest.json` (`naoCapturavel`) e o `README.md` listam Stepper, carrinho, modal de login e checkout em passos como inexistentes.
4. **Fase 2:** 12 telas nativas (proposta, tudo do manifest): 05-01, 05-03 (escuro), 05-06, 05-08 (esgotado), 05-09, 06-01, 06-05, 06-06 (erro de estoque), 06-07 (bloqueio por multa), 07-02 (vazio), 08-01 e 08-02 (mobile claro e escuro).
5. **Fase 3:** demais telas com PNG, frame `id nome`, PNG travado (escalar a 50%, o PNG é 2x). Seções 09 e 12 só texto; seção 10 com `[X]`; seção 11 usa os 6 pares do manifest (11-01 a 11-06, "antes" de `05271e3`, PNGs já gerados).
6. **Fase 4:** conexões de `prototipo.json`; destinos só de referência ficam pendentes.
7. **Fase 5:** conferência por seção e contraste (`tokens.json`).
8. Páginas: plano Starter limita a 3 páginas; usar 3 páginas e seções 01 a 12 (confirmar na primeira leitura).

Estado por fase: Fase 1 pendente · Fase 2 pendente · Fase 3 pendente · Fase 4 pendente · Fase 5 pendente.

## Inventário do pacote (conferido localmente)

94 PNGs: seção 05 = 26, 06 = 23, 07 = 27, 08 = 12, 11 = 6. Seções 09 (5), 10 (4) e 12 (4) são referências sem imagem. Aviso do `README.md`: `frontend/src/context/` tem `CurrentCustomerContext.tsx` e `currentCustomerContext.ts` (só diferem na caixa); não mexi no código do app.

## Nativo / referência / pendente

- Nativo: nada. Referência: nada. Pendente por limite: tudo.

## Observação sobre o processo

As skills `superpowers:*` não existem neste ambiente; o plano foi feito direto, sem subagentes, porque as chamadas ao Figma gastam o mesmo limite da conta.

## Segunda tentativa (2026-12-01, após verificação do status educacional)

- `whoami`: continua só com "Eduardo Andrade's team" (Starter) e "Projeto Integrador" (estudante, assento View). Nenhuma equipe EDU Pro apareceu.
- `use_figma` de leitura no arquivo `TTU1J84wNgt60UcMCaavuC`: mesmo erro de limite do plano Starter. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 6. Fases 1 a 5 continuam em 0.
- Para destravar: criar a equipe EDU Pro, mover (ou duplicar) o arquivo do E-Commerce para ela e criar o BookWise nela, passando o `planKey` da nova equipe. A chave do arquivo muda se ele for duplicado.

## Terceira tentativa (2026-12-01, após o upgrade)

- `whoami`: "Eduardo Andrade's team" agora aparece com `tier: student` (mesma chave `team::1348733087192806897`, o arquivo continua nela).
- `use_figma` de leitura: ainda devolveu o erro de limite "on the Starter plan". Provável atraso de propagação do plano no servidor do MCP, ou limite da conta ainda dentro da janela. Parei sem nova tentativa.
- Chamadas desta tentativa: 2 (`whoami` ok, `use_figma` bloqueado). Total acumulado: 8. Fases 1 a 5 continuam em 0.
