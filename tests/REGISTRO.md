# Registro de bugs e testes de regressão

Um bug por linha, sempre com teste (ver `#regra-1` em `AGENTS.md`).
Status: `aberto` (teste escrito e falhando; marcado em `tests/bugs-conhecidos.js`) ·
`corrigido` (teste passando) · `mudou` (comportamento alterado de propósito; explicar).

| ID | Data | Página | Sintoma | Causa | Teste | Mapa | Status |
|----|------|--------|---------|-------|-------|------|--------|
| BUG-001 | 2026-12-30 | PAM360 Runbook | Página em branco abaixo do topo | `.section{display:none}` sem código que mostre as seções; erro de JS (`pageModeBtn` nulo) antes de montar as tabelas | fumaca: "abre sem erro de JavaScript" e "mostra conteúdo além do cabeçalho" (PAM360 Runbook) | M05 | corrigido 2026-12-30: removido bloco de busca antigo (IDs inexistentes), tirado o `display:none` de `.section`, e `initBackToTop` apontado para o botão certo (`backTop`) |
| BUG-002 | 2026-12-30 | EC Runbook | "Escalar para N2" não copia nada; "carregando..." preso | `initScrollSpy` (e outras funções) chamadas mas não definidas: o script para no carregamento | fumaca: "abre sem erro de JavaScript" e "Escalar para N2" (EC Runbook) | M06 | aberto |
| BUG-003 | 2026-12-30 | AD360 Runbook | 32 cenários aparecem duas vezes | bloco de dados colado duas vezes (metade com campo `prod` em vez de `mod`) | fumaca: "sem ID de cenário repetido" (AD360 Runbook) | M09 | aberto |
| BUG-004 | 2026-12-30 | EC Runbook | EC-LNX-101 e EC-LNX-102 aparecem duas vezes | IDs repetidos para cenários diferentes | fumaca: "sem ID de cenário repetido" (EC Runbook) | M09 | aberto |
| BUG-005 | 2026-12-30 | SDP Playbook → SDP Runbook | Link "Consultar Runbook" do caso OAuth2 cai no topo da página | aponta para `#SDP-MAIL-102`, que não existe | fumaca: "links internos de todas as páginas" | M03 | aberto |
