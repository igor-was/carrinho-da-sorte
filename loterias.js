// Loterias suportadas: um volante só, numerado, sem campo extra (time, mês, trevos...).
// qtd   = quantidade de dezenas por jogo (a quantidade mínima, que o site já deixa selecionada).
// slugs = como a loteria aparece no endereço do site (.../silce-web/#/<slug>).
globalThis.LOTERIAS = {
  megavirada: { nome: 'Mega da Virada', min: 1, max: 60, qtd: 6,  slugs: ['mega-sena/especial', 'mega-da-virada'] },
  megasena:   { nome: 'Mega-Sena',      min: 1, max: 60, qtd: 6,  slugs: ['mega-sena', 'megasena'] },
  lotofacil:  { nome: 'Lotofácil',      min: 1, max: 25, qtd: 15, slugs: ['lotofacil'] },
  quina:      { nome: 'Quina',          min: 1, max: 80, qtd: 5,  slugs: ['quina'] },
  duplasena:  { nome: 'Dupla Sena',     min: 1, max: 50, qtd: 6,  slugs: ['dupla-sena'] },
  lotomania:  { nome: 'Lotomania',      min: 0, max: 99, qtd: 50, slugs: ['lotomania'] },
};
globalThis.URL_JOGOS = 'https://www.loteriasonline.caixa.gov.br/silce-web/#/';
globalThis.pad2 = (n) => String(n).padStart(2, '0');

// descobre a loteria pelo endereço da aba (ou null se não for uma página de loteria conhecida).
// Vale o slug mais específico: "mega-sena/especial" ganha de "mega-sena".
globalThis.loteriaDaUrl = (url) => {
  const m = /#\/([^?#]+)/.exec(url || '');
  if (!m) return null;
  const caminho = m[1].toLowerCase().replace(/\/+$/, '');
  let achou = null, tamanho = 0;
  for (const [id, l] of Object.entries(LOTERIAS)) {
    for (const s of l.slugs) {
      if ((caminho === s || caminho.startsWith(s + '/')) && s.length > tamanho) { achou = id; tamanho = s.length; }
    }
  }
  return achou;
};
