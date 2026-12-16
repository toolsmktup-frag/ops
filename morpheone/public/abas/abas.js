// Ops (MorpheONE): abrir documento em outra guia e marcar os abertos há pouco, na lista de Arquivos.
// Fica fora do código do Tuff (regra do PLANO-MORPHEONE.md): só lê as linhas que o Tuff já marca com
// data-file, data-file-id e data-kind, e não muda nada que o React desenha (só um atributo nosso).
// Se algo falhar, a lista continua funcionando como antes.
(function () {
  var CHAVE = 'morpheone:ops:abertos:v1';
  var JANELA = 24 * 60 * 60 * 1000; // o selo some 24 h depois de aberto
  var GUARDA = 500; // no máximo tantos documentos lembrados neste navegador
  var ABRE = { document: true, upload: true }; // os que têm página própria em /files/<id>

  function ler() {
    try { return JSON.parse(localStorage.getItem(CHAVE) || '{}') || {}; } catch (e) { return {}; }
  }
  function marcar(id) {
    try {
      var m = ler();
      m[id] = Date.now();
      var ids = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; });
      for (var i = GUARDA; i < ids.length; i++) delete m[ids[i]];
      localStorage.setItem(CHAVE, JSON.stringify(m));
    } catch (e) { /* sem localStorage: só não marca */ }
    agendar();
  }

  // /<espaço>/<projeto>/files/folder/57 → /<espaço>/<projeto>/files/<id>
  function enderecoDe(id) {
    var p = location.pathname, i = p.indexOf('/files');
    if (i <= 0 || !/^[0-9a-f-]{8,}$/i.test(id)) return null;
    return p.slice(0, i) + '/files/' + id;
  }
  function linhaDe(alvo) {
    var l = alvo && alvo.closest ? alvo.closest('[data-file][data-file-id]') : null;
    if (!l || !ABRE[l.getAttribute('data-kind')]) return null;
    // Menu, fixar, mover: botões da linha que não são o nome continuam fazendo o que fazem.
    var b = alvo.closest('button,a,input,select');
    if (b && !b.hasAttribute('data-open-file')) return null;
    return l;
  }
  function abrirEmGuia(l) {
    var id = l.getAttribute('data-file-id'), url = enderecoDe(id);
    if (!url) return false;
    window.open(url, '_blank', 'noopener');
    marcar(id);
    return true;
  }

  // Botão do meio: sem a rolagem automática do Windows, e abre na guia nova ao soltar.
  document.addEventListener('mousedown', function (e) {
    if (e.button === 1 && linhaDe(e.target)) e.preventDefault();
  }, true);
  document.addEventListener('auxclick', function (e) {
    if (e.button !== 1) return;
    var l = linhaDe(e.target);
    if (l && abrirEmGuia(l)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // Cmd+clique (Mac) ou Ctrl+clique (Windows): o mesmo que o botão do meio. Clique simples: só lembra.
  document.addEventListener('click', function (e) {
    if (e.button !== 0) return;
    var l = linhaDe(e.target);
    if (!l) return;
    if (e.metaKey || e.ctrlKey) {
      if (abrirEmGuia(l)) { e.preventDefault(); e.stopPropagation(); }
      return;
    }
    marcar(l.getAttribute('data-file-id'));
  }, true);

  // Documento aberto direto pelo endereço (a guia nova, ou um link colado) também conta.
  function lembrarDaqui() {
    var m = location.pathname.match(/\/files\/([0-9a-f]{8}-[0-9a-f-]{27,})$/i);
    if (m) marcar(m[1]);
  }

  function quando(ms) {
    var min = Math.floor((Date.now() - ms) / 60000);
    if (min < 1) return 'Aberto agora';
    if (min < 60) return 'Aberto há ' + min + ' min';
    return 'Aberto há ' + Math.floor(min / 60) + ' h';
  }
  function desenhar() {
    var m = ler(), agora = Date.now();
    var linhas = document.querySelectorAll('[data-file][data-file-id]');
    for (var i = 0; i < linhas.length; i++) {
      var l = linhas[i], ms = m[l.getAttribute('data-file-id')];
      var nome = l.querySelector('[data-open-file]');
      var texto = ms && agora - ms < JANELA ? quando(ms) : null;
      if (texto) {
        if (l.getAttribute('data-ops-aberto') !== texto) l.setAttribute('data-ops-aberto', texto);
        if (nome && nome.getAttribute('data-ops-aberto') !== texto) nome.setAttribute('data-ops-aberto', texto);
      } else {
        if (l.hasAttribute('data-ops-aberto')) l.removeAttribute('data-ops-aberto');
        if (nome && nome.hasAttribute('data-ops-aberto')) nome.removeAttribute('data-ops-aberto');
      }
    }
  }
  var pendente = false;
  function agendar() {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(function () { pendente = false; try { desenhar(); } catch (e) {} });
  }

  function comecar() {
    lembrarDaqui();
    new MutationObserver(agendar).observe(document.body, { childList: true, subtree: true });
    setInterval(agendar, 30000); // "há 3 min" vira "há 4 min"
    window.addEventListener('storage', function (e) { if (e.key === CHAVE) agendar(); }); // aberto em outra guia
    // O app troca de endereço sem recarregar: confere a cada navegação.
    var push = history.pushState;
    history.pushState = function () { var r = push.apply(this, arguments); setTimeout(lembrarDaqui, 0); return r; };
    window.addEventListener('popstate', function () { setTimeout(lembrarDaqui, 0); });
    agendar();
  }
  if (document.body) comecar(); else document.addEventListener('DOMContentLoaded', comecar);
})();
