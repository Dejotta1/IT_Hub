// Testes de fumaça: rodam em TODAS as páginas de tests/paginas.js (#regra-1, AGENTS.md).
// Um teste que falha aqui bloqueia a publicação. Bug conhecido e ainda não corrigido fica
// marcado em tests/bugs-conhecidos.js (nunca apagado nem pulado): quando for corrigido, o
// teste passa a "passar inesperadamente" e obriga a tirar a marcação, registrando no REGISTRO.md.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const PAGINAS = require('./paginas');
const CONHECIDOS = require('./bugs-conhecidos');

const ROOT = path.resolve(__dirname, '..');
const ID_CENARIO = /^[A-Z0-9]{2,6}(-[A-Z0-9]+){1,4}$/;

// Marca o teste como falha esperada se ele estiver ligado a um bug conhecido em aberto.
function bugConhecido(nome) {
  const bug = CONHECIDOS.find(b => b.teste === nome);
  if (bug) test.fail(true, `${bug.id} em aberto: ${bug.resumo}`);
}

async function abrir(page, pagina) {
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  const resp = await page.goto('/' + pagina);
  await page.waitForLoadState('load');
  await page.waitForTimeout(600); // páginas que montam o conteúdo por JS
  return { erros, status: resp && resp.status() };
}

for (const pagina of PAGINAS) {
  test.describe(pagina, () => {

    test(`${pagina} · abre sem erro de JavaScript`, async ({ page }) => {
      bugConhecido(`${pagina} · abre sem erro de JavaScript`);
      const { erros, status } = await abrir(page, pagina);
      expect(status, 'a página deve existir').toBe(200);
      expect(erros, 'erros de JavaScript na página').toEqual([]);
    });

    test(`${pagina} · mostra conteúdo além do cabeçalho`, async ({ page }) => {
      bugConhecido(`${pagina} · mostra conteúdo além do cabeçalho`);
      await abrir(page, pagina);
      const texto = await page.evaluate(() => {
        const area = document.querySelector('main, .main, .main-content, .content, .entries') || document.body;
        const topo = area.querySelector('.hero, header');
        return area.innerText.length - (topo ? topo.innerText.length : 0);
      });
      expect(texto, 'texto visível fora do cabeçalho (caracteres)').toBeGreaterThan(1000);
    });

    test(`${pagina} · sem ID de cenário repetido`, async ({ page }) => {
      bugConhecido(`${pagina} · sem ID de cenário repetido`);
      await abrir(page, pagina);
      const repetidos = await page.evaluate((re) => {
        const r = new RegExp(re);
        const ids = [...document.querySelectorAll('tr td:first-child')].map(e => e.textContent.trim()).filter(x => r.test(x));
        return [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
      }, ID_CENARIO.source);
      expect(repetidos, 'IDs de cenário que aparecem mais de uma vez').toEqual([]);
    });

    test(`${pagina} · botão "Escalar para N2" copia o modelo`, async ({ page, context }) => {
      bugConhecido(`${pagina} · botão "Escalar para N2" copia o modelo`);
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await abrir(page, pagina);
      const total = await page.locator('.escalate-btn').count();
      test.skip(total === 0, 'página sem botão de escalar');
      const mudou = await page.evaluate(async () => {
        const b = document.querySelector('.escalate-btn');
        const antes = b.textContent;
        b.click();
        await new Promise(r => setTimeout(r, 400));
        return b.textContent !== antes;
      });
      expect(mudou, 'o botão deve confirmar que copiou').toBe(true);
    });
  });
}

// Links do index e da busca global (Ctrl+K) precisam levar a uma página e a uma âncora que existem.
function alvos() {
  const lista = [];
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const m of index.matchAll(/href="\.\/([^"#]+\.html)(#[^"]+)?"/g)) lista.push({ de: 'index', arquivo: m[1], ancora: m[2] || '' });
  const busca = JSON.parse(fs.readFileSync(path.join(ROOT, 'search-index.json'), 'utf8'));
  for (const e of busca) lista.push({ de: 'busca', arquivo: e.file, ancora: e.anchor || '' });
  const porArquivo = {};
  for (const a of lista) (porArquivo[a.arquivo] ||= new Set()).add(a.ancora);
  return porArquivo;
}

for (const [arquivo, ancoras] of Object.entries(alvos())) {
  test(`links para ${arquivo} · página e âncoras existem`, async ({ page }) => {
    bugConhecido(`links para ${arquivo} · página e âncoras existem`);
    expect(fs.existsSync(path.join(ROOT, arquivo)), `${arquivo} existe`).toBe(true);
    await abrir(page, arquivo);
    const faltando = await page.evaluate((lista) =>
      lista.filter(a => a && a !== '#' && !document.getElementById(decodeURIComponent(a.slice(1)))), [...ancoras]);
    expect(faltando, 'âncoras citadas que não existem na página').toEqual([]);
  });
}

// Todo link interno de qualquer página (inclusive os montados por JS) leva a página e âncora que existem.
test('links internos de todas as páginas levam a destinos que existem', async ({ page }) => {
  bugConhecido('links internos de todas as páginas levam a destinos que existem');
  test.setTimeout(120000);
  const destinos = {}; // arquivo -> Set(âncoras) ; origem anotada para a mensagem
  for (const pagina of PAGINAS) {
    await abrir(page, pagina);
    const links = await page.evaluate(() => [...document.querySelectorAll('a[href]')]
      .map(a => a.getAttribute('href'))
      .filter(h => h && !/^(https?:|mailto:|tel:|javascript:)/i.test(h)));
    for (const h of links) {
      const url = new URL(h, 'http://localhost:4173/' + pagina);
      const arquivo = url.pathname.replace(/^\//, '') || 'index.html';
      (destinos[arquivo] ||= new Map());
      if (url.hash && url.hash !== '#') destinos[arquivo].set(url.hash, pagina);
      else destinos[arquivo].set('', pagina);
    }
  }
  const problemas = [];
  for (const [arquivo, ancoras] of Object.entries(destinos)) {
    if (!fs.existsSync(path.join(ROOT, arquivo))) { problemas.push(`${arquivo} não existe (link em ${[...ancoras.values()][0]})`); continue; }
    if (!arquivo.endsWith('.html')) continue;
    await abrir(page, arquivo);
    for (const [ancora, origem] of ancoras) {
      if (!ancora) continue;
      const existe = await page.evaluate(a => {
        const id = decodeURIComponent(a.slice(1));
        // âncora de menu que aciona um filtro (shared/chrome.js) também vale
        return !!document.getElementById(id) || !!document.querySelector(`.filter-btn[data-filter="${CSS.escape(id)}"]`);
      }, ancora);
      if (!existe) problemas.push(`${arquivo}${ancora} não existe (link em ${origem})`);
    }
  }
  expect(problemas, 'links internos quebrados').toEqual([]);
});
