/*
 * Roda dentro da página loteriasonline.caixa.gov.br.
 * Recebe os jogos do popup e marca as dezenas no volante da loteria escolhida,
 * colocando cada um no carrinho. Mesma lógica do script de console.
 */
(() => {
  if (window.__megaLancador) return; // já injetado nesta aba
  window.__megaLancador = true;

  let rodando = false;
  let parar = false;
  let linhasLog = [];

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const visivel = (el) => !!el && el.getClientRects().length > 0;
  const norm = (t) => (t || '').replace(/\s+/g, ' ').trim().toLowerCase();

  // elemento mais interno e visível, dentro de "raiz", cujo texto é exatamente "txt"
  const porTexto = (txt, raiz = document.body) => {
    const t = norm(txt);
    return [...raiz.querySelectorAll('*')].find(
      (e) => visivel(e) && norm(e.textContent) === t &&
             ![...e.children].some((c) => norm(c.textContent) === t)
    );
  };

  // acha o volante da loteria escolhida: o menor elemento com as dezenas de min a max
  // e SEM a dezena max+1 (assim o volante da Lotofácil, 01–25, não é confundido com o da Mega, 01–60)
  let cfg = LOTERIAS.megasena;
  let volante = null, volanteDe = null;
  const acharVolante = () => {
    if (volante && volanteDe === cfg && document.contains(volante)) return volante;
    volante = null; volanteDe = cfg;
    const { min, max } = cfg;
    const passo = (max - min) / 4;
    const amostras = [0, 1, 2, 3].map((k) => pad2(Math.round(min + k * passo)));
    const alto = pad2(max);
    const proibido = max < 99 ? pad2(max + 1) : null;
    const cands = [...document.querySelectorAll('body *')].filter(
      (e) => visivel(e) && norm(e.textContent) === alto && ![...e.children].some((c) => norm(c.textContent) === alto));
    for (const c of cands) {
      for (let a = c.parentElement; a && a !== document.body; a = a.parentElement) {
        if (amostras.every((x) => porTexto(x, a))) {
          if (proibido && porTexto(proibido, a)) break; // volante de outra loteria, maior
          volante = a; return a;
        }
      }
    }
    return null;
  };
  const dezena = (n) => { const v = acharVolante(); return v ? porTexto(pad2(n), v) : null; };
  const btnLimpar = () => porTexto('Limpar Volante');
  const btnCarrinho = () => porTexto('Colocar no Carrinho');

  // "assinatura" do elemento e de 3 níveis acima, para perceber a marcação
  const estado = (el) => {
    let s = '', p = el;
    for (let i = 0; i < 4 && p; i++, p = p.parentElement) s += p.outerHTML.slice(0, 600) + '¦';
    return s;
  };

  // ---- status compartilhado com o popup (chrome.storage) ----
  let status = { rodando: false, atual: 0, inicio: 0, fim: 0, ok: 0, msg: '', proximo: null };
  const publicar = (extra = {}) => {
    status = { ...status, ...extra, rodando };
    return chrome.storage.local.set({ status });
  };
  const log = (msg, nivel = 'info') => {
    (nivel === 'erro' ? console.error : nivel === 'aviso' ? console.warn : console.log)('[Loteria] ' + msg);
    linhasLog.push({ msg, nivel });
  };

  const volantePresente = () => !!(btnCarrinho() && acharVolante());

  async function executar({ loteria, jogos, inicio, fim, esperaClique, esperaCarrinho }) {
    cfg = LOTERIAS[loteria];
    const ultimo = Math.min(fim, jogos.length);
    if (!volantePresente()) {
      alert(`Não encontrei o volante da ${cfg.nome} nesta página.`);
      return;
    }
    if (!confirm(`${cfg.nome}: lançar os jogos ${inicio} a ${ultimo} (de ${jogos.length}) no carrinho?`)) {
      linhasLog = [];
      log('Cancelado.');
      await publicar({ loteria, msg: 'Cancelado.' });
      return;
    }

    rodando = true; parar = false; linhasLog = [];
    await publicar({ loteria, atual: 0, inicio, fim: ultimo, ok: 0, msg: 'Lançando...', proximo: inicio });

    let ok = 0, proximo = inicio, motivo = '';
    for (let j = inicio - 1; j < ultimo; j++) {
      proximo = j + 1;
      if (parar) { motivo = `Parado pelo usuário. Para continuar use INÍCIO = ${j + 1}`; log(motivo, 'aviso'); break; }

      const jogo = jogos[j];
      if (jogo.length !== cfg.qtd) {
        motivo = `Jogo ${j + 1} tem ${jogo.length} dezenas — na ${cfg.nome} a extensão só lança jogos de ${cfg.qtd} dezenas.`;
        log(motivo, 'erro');
        break;
      }
      log(`Jogo ${j + 1}/${jogos.length}: ${jogo.map(pad2).join(' ')}`);
      await publicar({ atual: j + 1, ok, msg: `Lançando jogo ${j + 1}...` });

      const lim = btnLimpar();
      if (lim) { lim.click(); await sleep(800); }

      let marcadas = 0, falhou = false;
      for (const n of jogo) {
        const b = dezena(n);
        if (!b) { log(`  Dezena ${n} não encontrada.`, 'erro'); falhou = true; break; }
        const antes = estado(b);
        b.click();                     // um clique só — clicar de novo desmarca
        await sleep(esperaClique);
        if (estado(b) === antes) await sleep(600); // site lento: espera mais, sem clicar de novo
        if (estado(b) !== antes) marcadas++;
        else log(`  Dezena ${n}: não percebi a marcação.`, 'aviso');
      }
      log(`  ${marcadas}/${jogo.length} dezenas marcadas.`);
      if (falhou || marcadas !== jogo.length) {
        motivo = `Jogo ${j + 1} incompleto — NÃO foi para o carrinho. Confira o volante. Para continuar use INÍCIO = ${j + 1}`;
        log(motivo, 'erro');
        break;
      }

      const c = btnCarrinho();
      if (!c || c.disabled || c.closest('button')?.disabled) {
        motivo = `"Colocar no Carrinho" indisponível. Para continuar use INÍCIO = ${j + 1}`;
        log(motivo, 'erro');
        break;
      }
      c.click();
      await sleep(esperaCarrinho);
      ok++;
      proximo = j + 2;
    }

    rodando = false;
    const msg = `${motivo ? motivo + '\n' : ''}Concluído: ${ok} jogo(s) enviados ao carrinho. Confira o carrinho antes de pagar.`;
    log(msg);
    await publicar({ ok, msg, proximo: proximo <= jogos.length ? proximo : null });
    // já deixa o "Início" do popup apontando para o próximo jogo a lançar
    if (proximo <= jogos.length) await chrome.storage.local.set({ [`inicio_${loteria}`]: String(proximo) });
    alert(msg);
  }

  chrome.runtime.onMessage.addListener((m, _sender, responder) => {
    if (m.cmd === 'ping') {
      if (!rodando && LOTERIAS[m.loteria]) cfg = LOTERIAS[m.loteria];
      responder({ ok: true, rodando, volante: volantePresente() });
    } else if (m.cmd === 'parar') {
      parar = true;
      responder({ ok: true });
    } else if (m.cmd === 'iniciar') {
      if (rodando) { responder({ ok: false, erro: 'Já está lançando jogos nesta aba.' }); return; }
      if (!LOTERIAS[m.loteria]) { responder({ ok: false, erro: 'Loteria desconhecida.' }); return; }
      responder({ ok: true });
      executar(m).catch((e) => {
        rodando = false;
        log('Erro inesperado: ' + e.message, 'erro');
        publicar({ msg: 'Erro inesperado: ' + e.message });
      });
    }
  });
})();
