# Regras do IT Hub

Este arquivo vale para qualquer pessoa ou IA (Claude, Devin, Windsurf) que for mexer no IT Hub.
Leia antes de mudar qualquer coisa. As regras são numeradas para serem citadas em commits e no
mapa de melhorias (ex.: "aplica #regra-1").

---

## #regra-1 · Todo bug corrigido ganha um teste de regressão

**Por quê:** sem teste, cada correção pode quebrar outra coisa sem ninguém ver ("conserta 1,
quebra 2"). Com teste, um bug corrigido nunca volta calado: se voltar, o teste falha antes de
publicar.

**Como, sempre nesta ordem:**

1. **Registrar o bug** em `tests/REGISTRO.md`: próximo `BUG-NNN`, data, página, sintoma visto,
   causa encontrada e item do mapa (`Mxx`), se houver.
2. **Escrever o teste primeiro**, em `tests/regressao/BUG-NNN-descricao-curta.spec.js`. O teste
   reproduz o problema do jeito que o analista vê (página abre, botão faz o que promete, tabela
   tem linhas, âncora existe).
3. **Rodar o teste e ver ele FALHAR.** Se ele passa com o bug ainda lá, o teste não prova nada:
   refazer.
4. **Corrigir o bug.**
5. **Rodar a suíte INTEIRA**, não só o teste novo. O novo passa e todos os antigos continuam
   passando. Se algum antigo quebrou, a correção não está pronta: volta ao passo 4.
6. **Só então publicar.** No commit: `fix(BUG-NNN): descrição` e o resultado da suíte.

**Proibido:**

- Apagar, pular (`.skip`) ou afrouxar um teste para a suíte passar.
- Corrigir bug "rapidinho" sem teste, mesmo que pareça óbvio.
- Se um comportamento mudou de propósito e um teste antigo precisa mudar junto, registrar no
  `REGISTRO.md` o que mudou e por quê, na linha do bug original.

**Teste de fumaça (base da suíte):** roda em todas as páginas e falha se houver erro de
JavaScript no console, seção principal vazia, link interno quebrado, âncora usada pelo index ou
pela busca que não existe na página, ou dado duplicado (mesmo ID de cenário duas vezes).

**Onde roda:** no GitHub Actions, antes de publicar no Pages. Se falhar, o site não é
atualizado e o erro aparece na aba Actions do repositório. Para rodar no computador:
`npm install` uma vez, depois `npx playwright test`.

**Arquivos da suíte:**

- `tests/paginas.js` · lista das páginas. Página nova entra aqui e ganha todos os testes de fumaça.
- `tests/fumaca.spec.js` · testes de fumaça.
- `tests/regressao/` · um arquivo por bug corrigido que não é coberto pela fumaça.
- `tests/bugs-conhecidos.js` · bugs registrados e ainda abertos, marcados como "falha esperada".
  Quando o bug é corrigido, o teste passa e a suíte acusa "passou inesperadamente": aí a linha sai
  daqui e o bug vira `corrigido` no `REGISTRO.md`. Nunca usar este arquivo para esconder bug que
  não está no `REGISTRO.md`.
- `tests/REGISTRO.md` · histórico de todos os bugs.

Modelo de teste:

```js
// BUG-001 · PAM360 Runbook aparecia em branco (mapa: M05)
// Causa: .section{display:none} sem código que mostrasse as seções.
const { test, expect } = require('@playwright/test');

test('BUG-001 · PAM360 Runbook mostra as tabelas de cenários', async ({ page }) => {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  await page.goto('/pam360/pam360-runbook-main.html');
  await expect(page.locator('#tbody-pam-rotation tr').first()).toBeVisible();
  expect(erros).toEqual([]);
});
```

---

## #regra-2 · Uma mudança pequena por vez

Cada entrega muda uma coisa só e é validada pelo DJ antes da próxima. Nada de "já que estou
aqui, arrumo isso também". O que aparecer no caminho vira item novo no mapa.

## #regra-3 · Repositório público: nada que identifique cliente

Sem nome de cliente, pessoa, e-mail, IP, hostname, domínio interno, credencial ou número que
identifique um ambiente (ex.: "11 mil endpoints, 62 técnicos"). Casos reais entram anonimizados
como "ambiente de grande porte".

## #regra-4 · Comando de alto impacto fica, mas com o bloco de impacto

Procedimentos que mexem em banco, apagam dados, param serviço ou alteram a segurança do cliente
**são mantidos** (decisão do DJ: quando precisa, é feito). Todo comando assim vem com este bloco
**antes** do botão de copiar:

- **Impacto:** o que para ou fica exposto, e para quem.
- **Antes:** backup (do quê, como) e janela.
- **Quem executa e quem aprova:** nível (N3) e aprovação do cliente (GMUD).
- **Volta atrás:** como reverter e em quanto tempo.
- **Vale para:** edição (on-prem, cloud, MSP) e build.

Comando que não funciona (ex.: query desatualizada) não é "mantido": é corrigido pela fonte
oficial ou removido.

## #regra-5 · Conteúdo técnico com fonte e versão

Caminho, porta, nome de serviço, log e comando precisam de fonte (documentação oficial da
ManageEngine, KB ou teste em ambiente real) e da edição/build a que se aplicam. Sem fonte, o
item é marcado como "a confirmar" ou "simulado".

---

Mapa de melhorias e decisões: planilha "Mapa de melhorias do IT Hub" (claude.ai).
