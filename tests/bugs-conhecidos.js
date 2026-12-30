// Bugs conhecidos AINDA NÃO corrigidos, ligados ao teste que os detecta (ver tests/REGISTRO.md).
// Corrigiu? Apague a linha daqui e marque "corrigido" no REGISTRO.md.
// Proibido adicionar linha para esconder bug novo sem registrá-lo no REGISTRO.md (#regra-1).
module.exports = [
  { id: 'BUG-001', teste: 'pam360/pam360-runbook-main.html · abre sem erro de JavaScript', resumo: 'PAM360 Runbook: erro de JS (pageModeBtn nulo)' },
  { id: 'BUG-001', teste: 'pam360/pam360-runbook-main.html · mostra conteúdo além do cabeçalho', resumo: 'PAM360 Runbook em branco (.section display:none)' },
  { id: 'BUG-002', teste: 'endpoint-central/ec-runbook-main.html · abre sem erro de JavaScript', resumo: 'EC Runbook: initScrollSpy não existe' },
  { id: 'BUG-002', teste: 'endpoint-central/ec-runbook-main.html · botão "Escalar para N2" copia o modelo', resumo: 'EC Runbook: Escalar não faz nada' },
  { id: 'BUG-003', teste: 'ad360/ad360-runbook-main.html · sem ID de cenário repetido', resumo: 'AD360 Runbook: 32 cenários duplicados' },
  { id: 'BUG-004', teste: 'endpoint-central/ec-runbook-main.html · sem ID de cenário repetido', resumo: 'EC Runbook: EC-LNX-101 e EC-LNX-102 repetidos' },
  { id: 'BUG-005', teste: 'links internos de todas as páginas levam a destinos que existem', resumo: 'SDP Playbook aponta para SDP-MAIL-102, que não existe' },
];
