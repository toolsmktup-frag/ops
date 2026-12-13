// Abertura do Ops (MorpheONE). Roda antes do app, sem depender dele: se algo falhar, some.
(function () {
  var CHAVE = 'morpheone:ops:abertura:v1';
  var UM_DIA = 12 * 60 * 60 * 1000; // no máximo uma vez a cada 12 h neste aparelho
  try {
    var forcar = new URLSearchParams(location.search).get('abertura') === '1'; // prévia e conferência
    if (!forcar) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.webdriver) return;
      if (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches) return; // app instalado já tem a tela de abertura do sistema
      var visto = Number(localStorage.getItem(CHAVE) || 0);
      if (Date.now() - visto < UM_DIA) return;
    }
    localStorage.setItem(CHAVE, String(Date.now()));
  } catch (e) { return; }

  var L = 'M-58 -100H37V-65L13 -41H-17L-41 -17V45L-77 81L-100 58V-58Z|M47 -100H58L100 -58V42H70L41 13V-17L22 -36L47 -61Z|M-70 88L-31 49V27L-17 41H17L36 22L66 52H100V58L58 100H-58Z'.split('|');
  var capa = document.createElement('div');
  capa.id = 'ops-abertura';
  capa.setAttribute('aria-hidden', 'true');
  capa.innerHTML =
    '<svg viewBox="-130 -130 260 260" focusable="false"><defs>' +
    '<linearGradient id="opsab-v" x1="0" y1="0" x2="1" y2="1"><stop style="stop-color:var(--l1)"/><stop offset=".35" style="stop-color:var(--l2)"/><stop offset=".7" style="stop-color:var(--l3)"/><stop offset="1" style="stop-color:var(--l4)"/></linearGradient>' +
    '<linearGradient id="opsab-n" x1="0" y1="0" x2="1" y2="1"><stop style="stop-color:var(--n1)"/><stop offset=".45" style="stop-color:var(--n2)"/><stop offset="1" style="stop-color:var(--n3)"/></linearGradient>' +
    '<radialGradient id="opsab-a"><stop style="stop-color:var(--brilho);stop-opacity:.55"/><stop offset=".5" style="stop-color:var(--brilho);stop-opacity:.15"/><stop offset="1" style="stop-color:var(--brilho);stop-opacity:0"/></radialGradient></defs>' +
    '<circle class="aura" r="120" fill="url(#opsab-a)"/>' +
    L.map(function (d) { return '<path class="lamina" d="' + d + '" fill="url(#opsab-v)"/>'; }).join('') +
    '<path class="losango" d="M0 -28L28 0L0 28L-28 0Z" fill="url(#opsab-n)"/></svg>' +
    '<div class="nome"><b>Ops</b><small>MorpheONE</small></div>' +
    '<div class="acoes"><button type="button" class="som" aria-pressed="false">Som</button><button type="button" class="pular">Pular</button></div>';

  var audio = null, acabou = false, inicio = performance.now();
  function apagarSom() {
    if (!audio || audio.paused) return;
    var a = audio, passo = a.volume / 7;
    var id = setInterval(function () { a.volume = Math.max(0, a.volume - passo); if (a.volume <= 0.001) { clearInterval(id); a.pause(); } }, 50);
  }
  function terminar(suave) {
    if (acabou) return;
    acabou = true;
    apagarSom();
    document.removeEventListener('keydown', tecla, true);
    removeEventListener('wheel', terminarJa, true);
    removeEventListener('touchmove', terminarJa, true);
    if (!suave) { capa.remove(); return; }
    capa.classList.add('saindo');
    setTimeout(function () { capa.remove(); }, 180); // o clique que pulou não cai no app
  }
  function terminarJa() { terminar(false); }
  function tecla(e) {
    if (['Shift', 'Control', 'Alt', 'Meta'].indexOf(e.key) >= 0) return;
    if (e.target && e.target.closest && e.target.closest('#ops-abertura button')) return;
    terminar(false);
  }
  capa.addEventListener('pointerdown', function (e) { if (!e.target.closest('button')) terminar(true); });
  capa.querySelector('.pular').addEventListener('click', function () { terminar(true); });
  capa.querySelector('.som').addEventListener('click', function () {
    var b = this;
    if (audio && !audio.paused) { apagarSom(); b.setAttribute('aria-pressed', 'false'); return; }
    var t = Math.max(0, (performance.now() - inicio) / 1000);
    audio = new Audio('/abertura/som.m4a#t=' + t.toFixed(2));
    audio.volume = 0.6;
    audio.play().catch(function () { b.setAttribute('aria-pressed', 'false'); });
    b.setAttribute('aria-pressed', 'true');
  });
  capa.addEventListener('animationend', function (e) { if (e.target === capa) terminar(false); });
  document.addEventListener('keydown', tecla, true);
  addEventListener('wheel', terminarJa, { capture: true, passive: true });
  addEventListener('touchmove', terminarJa, { capture: true, passive: true });
  setTimeout(function () { terminar(false); }, 2600); // salvaguarda: nunca deixa a tela coberta
  document.body.appendChild(capa);
})();
