const SITE = 'https://loteriasonline.caixa.gov.br/';
const $ = (id) => document.getElementById(id);
const CAMPOS_LOTERIA = ['texto', 'inicio', 'fim'];      // salvos separados para cada loteria
const CAMPOS_GERAIS = ['esperaClique', 'esperaCarrinho']; // valem para todas

let loteria = 'megasena';
const cfg = () => LOTERIAS[loteria];
const chave = (c) => (CAMPOS_LOTERIA.includes(c) ? `${c}_${loteria}` : c);

// cada jogo: exatamente cfg.qtd dezenas diferentes, de cfg.min a cfg.max, sem jogo repetido
// erros: [{ linha, msg }] — "linha" é o número da linha na caixa de texto (começa em 1)
function lerJogos(texto) {
  const { min, max, qtd } = cfg();
  const jogos = [], erros = [];
  const vistos = new Map(); // "01 02 03 04 05 06" → linha onde apareceu primeiro
  texto.split(/\r?\n/).forEach((linha, i) => {
    const l = linha.trim();
    if (!l) return;
    const erro = (msg) => erros.push({ linha: i + 1, msg: `Linha ${i + 1}: ${msg} → "${l}"` });
    const tokens = l.split(/[\s,;\-\/]+/).filter(Boolean);
    const nums = tokens.map(Number);
    if (nums.length !== qtd) return erro(`tem ${nums.length} dezenas (precisa ter ${qtd})`);
    const foraFaixa = tokens.filter((t) => { const n = Number(t); return !Number.isInteger(n) || n < min || n > max; });
    if (foraFaixa.length) return erro(`"${foraFaixa.join(', ')}" não é dezena válida (${pad2(min)} a ${pad2(max)})`);
    const repetidas = [...new Set(nums.filter((n, k) => nums.indexOf(n) !== k))];
    if (repetidas.length) return erro(`dezena repetida ${repetidas.map(pad2).join(', ')}`);
    const jogo = [...nums].sort((a, b) => a - b);
    // mesmo jogo já apareceu antes (em qualquer ordem)? ignora a repetição
    const k = jogo.map(pad2).join(' ');
    if (vistos.has(k)) return erro(`jogo repetido (igual à linha ${vistos.get(k)})`);
    vistos.set(k, i + 1);
    jogos.push(jogo);
  });
  return { jogos, erros };
}

// ---- números de linha ao lado da caixa de texto ----
const ALTURA_LINHA = 16; // igual ao line-height do CSS
const MIN_LINHAS = 4, MAX_LINHAS = 16;
function desenharNumeros(linhasRuins = new Set()) {
  const total = $('texto').value.split('\n').length;
  // altura automática: cresce com a lista (de 4 até 16 linhas visíveis); depois disso, rola
  const visiveis = Math.min(MAX_LINHAS, Math.max(MIN_LINHAS, total));
  $('texto').style.height = `${visiveis * ALTURA_LINHA + 8}px`;
  const g = $('numeros');
  const frag = document.createDocumentFragment();
  for (let n = 1; n <= total; n++) {
    const d = document.createElement('div');
    d.textContent = n;
    if (linhasRuins.has(n)) d.className = 'ruim';
    frag.appendChild(d);
  }
  g.replaceChildren(frag);
  g.scrollTop = $('texto').scrollTop;
}

// seleciona a linha n na caixa de texto e rola até ela
function irParaLinha(n) {
  const ta = $('texto');
  const linhas = ta.value.split('\n');
  const inicio = linhas.slice(0, n - 1).reduce((s, l) => s + l.length + 1, 0);
  ta.focus();
  ta.setSelectionRange(inicio, inicio + linhas[n - 1].length);
  ta.scrollTop = Math.max(0, (n - 3) * ALTURA_LINHA);
}

// textos que dependem da loteria escolhida
function atualizarRotulos() {
  const { nome, min, max, qtd } = cfg();
  $('rotuloTexto').textContent = `${qtd} dezenas de ${pad2(min)} a ${pad2(max)}`;
  $('nota').innerHTML = '';
  $('nota').append('Na ', Object.assign(document.createElement('b'), { textContent: nome }),
    ` a extensão lança somente jogos de ${qtd} dezenas. Jogos com mais ou menos dezenas não são aceitos e foram ignorados.`);
}

function atualizarContagem() {
  const { jogos, erros } = lerJogos($('texto').value);
  desenharNumeros(new Set(erros.map((e) => e.linha)));
  // aviso da quantidade de dezenas só aparece se alguma linha tiver mais ou menos que o necessário
  $('nota').hidden = !erros.some((e) => e.msg.includes('precisa ter'));
  $('contagem').innerHTML = `<b>${jogos.length}</b> jogo(s) válido(s)` +
    (erros.length ? ` · <span class="erro">${erros.length} linha(s) ignorada(s) — clique para ir até ela:</span>` : '');
  // lista as linhas com problema logo abaixo (até 5, para não ocupar o popup todo)
  const lista = $('ignoradas');
  lista.innerHTML = '';
  for (const e of erros.slice(0, 5)) {
    const li = document.createElement('li');
    li.textContent = e.msg;
    li.onclick = () => irParaLinha(e.linha);
    lista.appendChild(li);
  }
  if (erros.length > 5) {
    const li = document.createElement('li');
    li.className = 'mais';
    li.textContent = `... e mais ${erros.length - 5} linha(s) (marcadas em vermelho ao lado da lista).`;
    lista.appendChild(li);
  }
  lista.hidden = !erros.length;
}

let rodandoAgora = false;
let intervaloOk = true;

// confere Início/Fim contra o total de jogos; devolve {inicio, fim} ou null se inválido
function validarIntervalo() {
  const total = lerJogos($('texto').value).jogos.length;
  const inicio = parseInt($('inicio').value, 10);
  const fim = parseInt($('fim').value, 10);
  $('inicio').max = $('fim').max = Math.max(1, total);
  $('fim').min = Number.isInteger(inicio) ? inicio : 1;

  let erro = '';
  if (!total) erro = 'Nenhum jogo válido na lista.';
  else if (!Number.isInteger(inicio) || inicio < 1) erro = 'Início deve ser 1 ou mais.';
  else if (!Number.isInteger(fim) || fim < 1) erro = 'Fim deve ser 1 ou mais.';
  else if (inicio > total) erro = `Início (${inicio}) é maior que o total de jogos (${total}).`;
  else if (fim > total) erro = `Fim (${fim}) é maior que o total de jogos (${total}).`;
  else if (inicio > fim) erro = `Início (${inicio}) não pode ser maior que o Fim (${fim}).`;

  $('inicio').classList.toggle('invalido', /Início/.test(erro));
  $('fim').classList.toggle('invalido', /Fim/.test(erro));
  const el = $('intervalo');
  el.className = 'info' + (erro ? ' erro' : '');
  el.textContent = erro || `Serão lançados ${fim - inicio + 1} jogo(s): do ${inicio} ao ${fim}.`;
  intervaloOk = !erro;
  $('iniciar').disabled = rodandoAgora || !intervaloOk;
  return erro ? null : { inicio, fim };
}

// Início e Fim nunca passam do total de jogos: corrige na hora, enquanto digita.
// Se o Fim estava no último jogo e a lista cresceu, o Fim acompanha o novo total.
let totalAnterior = null;
function limitarAoTotal() {
  const total = lerJogos($('texto').value).jogos.length;
  const gravar = (id, v) => { $(id).value = v; chrome.storage.local.set({ [chave(id)]: String(v) }); };
  // lista vazia: Início e Fim ficam em 1
  const teto = Math.max(1, total);
  for (const id of ['inicio', 'fim']) {
    const v = parseInt($(id).value, 10);
    if (Number.isInteger(v) && v > teto) gravar(id, teto);
  }
  // lista estava vazia, ou o Fim estava no último jogo, e a lista cresceu: Fim vai para o novo total
  const fim = parseInt($('fim').value, 10);
  if (totalAnterior !== null && total > totalAnterior && (totalAnterior === 0 || fim === totalAnterior)) gravar('fim', total);
  totalAnterior = total;
}

// ao sair do campo, corrige valores fora da faixa (ex.: Fim 9999 → total de jogos)
function ajustarCampo(id) {
  const total = lerJogos($('texto').value).jogos.length;
  if (!total) return;
  let v = parseInt($(id).value, 10);
  if (!Number.isInteger(v) || v < 1) v = id === 'inicio' ? 1 : total;
  if (v > total) v = total;
  $(id).value = v;
  chrome.storage.local.set({ [chave(id)]: String(v) });
  validarIntervalo();
}

function mostrarStatus(s) {
  if (!s) return;
  rodandoAgora = !!s.rodando;
  $('iniciar').disabled = rodandoAgora || !intervaloOk;
  $('parar').disabled = !s.rodando;
  const total = Math.max(1, s.fim - s.inicio + 1);
  const feitos = s.rodando ? Math.max(0, s.atual - s.inicio) : s.ok;
  $('barra').firstElementChild.style.width = `${Math.min(100, (feitos / total) * 100)}%`;
  $('msg').textContent = s.msg || '';
}

async function abaAtual() {
  const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
  return aba;
}

// garante que o content script está na aba (caso a aba já estivesse aberta antes de instalar)
async function conectar(aba) {
  const ping = { cmd: 'ping', loteria };
  try {
    return await chrome.tabs.sendMessage(aba.id, ping);
  } catch {
    await chrome.scripting.executeScript({ target: { tabId: aba.id }, files: ['loterias.js', 'content.js'] });
    return await chrome.tabs.sendMessage(aba.id, ping);
  }
}

async function iniciar() {
  $('aviso').textContent = '';
  const aba = await abaAtual();
  if (!aba) { $('aviso').textContent = 'Não encontrei a aba ativa.'; return; }
  const pedirSite = (detalhe) => {
    $('aviso').innerHTML = `Abra o site <a href="#" id="abrir">loteriasonline.caixa.gov.br</a>, faça login e vá em "Preencha sua aposta" da ${cfg().nome}.` +
      (detalhe ? `<br><small></small>` : '');
    if (detalhe) $('aviso').querySelector('small').textContent = detalhe;
    $('abrir').onclick = () => chrome.tabs.create({ url: SITE });
  };
  const { jogos } = lerJogos($('texto').value);
  const intervalo = validarIntervalo();
  if (!intervalo) return; // o erro já aparece embaixo de Início/Fim
  const { inicio, fim } = intervalo;

  let r;
  try { r = await conectar(aba); } catch (e) {
    pedirSite(`Não consegui acessar esta aba (${aba.url || 'endereço desconhecido'}): ${e.message}`);
    return;
  }
  if (r.rodando) { $('aviso').textContent = 'Já está lançando jogos nesta aba.'; return; }
  if (!r.volante) {
    $('aviso').textContent = `Não encontrei o volante da ${cfg().nome} nesta página. ` +
      `Abra "Preencha sua aposta" da ${cfg().nome} com o volante vazio e espere a página carregar.`;
    return;
  }

  const resp = await chrome.tabs.sendMessage(aba.id, {
    cmd: 'iniciar', loteria, jogos, inicio, fim,
    esperaClique: Math.max(0, +$('esperaClique').value || 0),
    esperaCarrinho: Math.max(0, +$('esperaCarrinho').value || 0),
  });
  if (!resp?.ok) $('aviso').textContent = resp?.erro || 'Falha ao iniciar.';
  else window.close(); // fecha o popup para a confirmação aparecer na página
}

async function parar() {
  const aba = await abaAtual();
  try { await chrome.tabs.sendMessage(aba.id, { cmd: 'parar' }); } catch {}
  $('msg').textContent = 'Parando após o jogo atual...';
}

// carrega lista, Início e Fim da loteria da página
async function carregarLoteria() {
  const salvo = await chrome.storage.local.get(CAMPOS_LOTERIA.map(chave));
  $('texto').value = salvo[chave('texto')] ?? '';
  $('inicio').value = salvo[chave('inicio')] ?? '1';
  // sem Fim salvo: vai até o último jogo da lista (ou 1, se a lista estiver vazia)
  $('fim').value = salvo[chave('fim')] ?? String(Math.max(1, lerJogos($('texto').value).jogos.length));
  atualizarRotulos();
  atualizarContagem();
  // Fim salvo acima do total (ex.: o antigo 9999): ajusta para o total de jogos
  totalAnterior = null;
  limitarAoTotal();
  validarIntervalo();
}

// grava um campo da loteria atual e mostra "salvo" na tela
let timerSalvo = null;
async function salvar(c) {
  await chrome.storage.local.set({ [chave(c)]: $(c).value });
  if (c !== 'texto') return;
  const s = $('salvo');
  s.textContent = `✓ Lista da ${cfg().nome} salva`;
  clearTimeout(timerSalvo);
  timerSalvo = setTimeout(() => { s.textContent = ''; }, 2500);
}

async function carregar() {
  // versão anterior guardava só a Mega, sem o sufixo: migra uma vez
  const antigo = await chrome.storage.local.get(['texto', 'inicio', 'fim', ...CAMPOS_GERAIS, 'status']);
  if (antigo.texto != null) {
    await chrome.storage.local.set({ texto_megavirada: antigo.texto, inicio_megavirada: antigo.inicio ?? '1', fim_megavirada: antigo.fim ?? '9999' });
    await chrome.storage.local.remove(['texto', 'inicio', 'fim', 'loteria']);
  }
  // versão anterior juntava Mega-Sena e Mega da Virada em "megasena": a lista existente era da Virada
  const mega = await chrome.storage.local.get(['texto_megasena', 'inicio_megasena', 'fim_megasena', 'texto_megavirada', 'migrouVirada']);
  if (!mega.migrouVirada) {
    if (mega.texto_megasena != null && mega.texto_megavirada == null) {
      await chrome.storage.local.set({ texto_megavirada: mega.texto_megasena,
        inicio_megavirada: mega.inicio_megasena ?? '1', fim_megavirada: mega.fim_megasena ?? '9999' });
      await chrome.storage.local.remove(['texto_megasena', 'inicio_megasena', 'fim_megasena']);
    }
    await chrome.storage.local.set({ migrouVirada: true });
  }

  // a loteria vem SEMPRE da página aberta na aba (…/silce-web/#/lotofacil etc.)
  const aba = await abaAtual();
  const daPagina = loteriaDaUrl(aba?.url);
  if (!daPagina) {
    $('listaLoterias').textContent = Object.values(LOTERIAS).map((l) => l.nome).join(', ');
    $('abrirSite').onclick = () => chrome.tabs.create({ url: URL_JOGOS });
    $('semLoteria').hidden = false;
    return;
  }
  loteria = daPagina;
  $('loteriaAtual').textContent = cfg().nome;
  $('formulario').hidden = false;

  for (const c of CAMPOS_GERAIS) if (antigo[c] != null) $(c).value = antigo[c];
  await carregarLoteria();
  // progresso/mensagem só da última execução desta mesma loteria (ou de uma que ainda está rodando)
  if (antigo.status && (antigo.status.rodando || antigo.status.loteria === loteria)) mostrarStatus(antigo.status);

  for (const c of [...CAMPOS_LOTERIA, ...CAMPOS_GERAIS]) {
    $(c).addEventListener('input', () => {
      if (CAMPOS_LOTERIA.includes(c)) limitarAoTotal();
      salvar(c);
      if (c === 'texto') atualizarContagem();
      if (CAMPOS_LOTERIA.includes(c)) validarIntervalo();
    });
  }
  // garante a gravação também ao sair do campo e ao fechar o popup
  $('texto').addEventListener('blur', () => salvar('texto'));
  addEventListener('pagehide', () => chrome.storage.local.set({ [chave('texto')]: $('texto').value }));

  $('inicio').addEventListener('change', () => ajustarCampo('inicio'));
  $('fim').addEventListener('change', () => ajustarCampo('fim'));
  $('iniciar').onclick = iniciar;
  $('parar').onclick = parar;
  $('texto').addEventListener('scroll', () => { $('numeros').scrollTop = $('texto').scrollTop; });
  // clicar no número de uma linha seleciona a linha
  $('numeros').addEventListener('click', (ev) => {
    const n = parseInt(ev.target.textContent, 10);
    if (ev.target !== $('numeros') && n) irParaLinha(n);
  });
  chrome.storage.onChanged.addListener((mud) => {
    if (mud.status) mostrarStatus(mud.status.newValue);
    // ao terminar/parar, o content script grava o próximo Início desta loteria
    const ini = mud[chave('inicio')];
    if (ini && ini.newValue !== $('inicio').value) { $('inicio').value = ini.newValue; validarIntervalo(); }
  });
}

carregar();

// ---- apoio por Pix ----
// Código "Pix copia e cola" gerado pelo app do banco (chave aleatória, sem valor fixo).
const PIX = {
  codigo: '00020126580014br.gov.bcb.pix0136a1179389-1830-4474-bdcf-49869b7b47cb5204000053039865802BR5907IGORWAS6009Sao Paulo610901227-20062230519daqr11480779457206263041BCE',
  nome: 'IGORWAS',
  cidade: 'São Paulo',
};
$('pixCodigo').value = PIX.codigo;
$('pixNome').textContent = PIX.nome;
$('pixCidade').textContent = PIX.cidade;
$('btnApoio').onclick = () => {
  $('painelApoio').hidden = !$('painelApoio').hidden;
  if (!$('painelApoio').hidden) $('painelApoio').scrollIntoView({ behavior: 'smooth', block: 'end' });
};
$('btnCopiar').onclick = async () => {
  try {
    await navigator.clipboard.writeText(PIX.codigo);
  } catch {
    $('pixCodigo').select();
    document.execCommand('copy');
  }
  $('copiado').textContent = '✓ Código copiado. Cole no app do seu banco em "Pix copia e cola".';
};
