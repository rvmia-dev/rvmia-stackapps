// IE/A01: CSS y JS del visor HTML exportado (zoom, desplazamiento, pellizco, encuadrar y ficha por nodo).
// JavaScript plano (sin dependencias) para que el .html funcione abierto directamente desde el disco.

export const VIEWER_CSS = `
*,*::before,*::after{box-sizing:border-box}
html,body{height:100%;margin:0}
body{background:var(--df-color-canvas,#1b1b1f);color:var(--df-color-text,#f2f2f5);font-family:var(--df-font-family,"Google Sans Flex","Google Sans",Roboto,Arial,sans-serif);font-size:14px;overflow:hidden}
.v-shell{display:grid;grid-template-rows:auto 1fr;height:100dvh}
.v-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:8px max(16px,env(safe-area-inset-right)) 8px max(16px,env(safe-area-inset-left));background:var(--df-color-panel,#202024);border-bottom:1px solid var(--df-color-panel-border,#34343b)}
.v-title{margin:0;font-size:15px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v-meta{color:var(--df-color-text-muted,#9a9aa5);font-size:12px}
.v-tools{display:flex;gap:4px;margin-left:auto}
.v-tools button{min-width:36px;min-height:36px;border:1px solid var(--df-color-panel-border,#34343b);border-radius:8px;background:var(--df-color-surface,#26262b);color:inherit;font:inherit;cursor:pointer}
.v-tools button:hover{border-color:var(--df-color-node-border,#8b8b95)}
.v-stage{position:relative;min-height:0;overflow:hidden;touch-action:none;cursor:grab}
.v-stage:active{cursor:grabbing}
.v-stage svg{display:block;width:100%;height:100%}
.v-stage .df-node{cursor:pointer}
.v-card{position:absolute;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:min(340px,calc(100vw - 24px));max-height:60%;overflow:auto;padding:14px 16px;border:1px solid var(--df-color-panel-border,#34343b);border-radius:12px;background:var(--df-color-panel,#202024);box-shadow:0 16px 40px rgb(0 0 0 / .45)}
.v-card[hidden]{display:none}
.v-card h2{margin:0 0 2px;font-size:15px}
.v-card p{margin:6px 0;white-space:pre-wrap;word-break:break-word}
.v-card small{display:block;margin-top:6px;color:var(--df-color-text-muted,#9a9aa5)}
.v-card ul{margin:6px 0 0;padding-left:18px}
.v-card .v-close{float:right;border:0;background:none;color:inherit;font-size:18px;cursor:pointer}
.v-hint{position:absolute;left:12px;bottom:12px;color:var(--df-color-text-muted,#9a9aa5);font-size:12px;pointer-events:none}
.df-node--active .df-node__body{stroke:var(--df-color-focus,#4a8cff);stroke-width:2.5}
@media (max-width:600px){.v-hint{display:none}.v-card{left:12px;width:auto}}
`

/** Script del visor. Lee los datos de <script type="application/json" id="df-data">. */
export const VIEWER_JS = `
(function () {
  'use strict';
  var svg = document.getElementById('df-svg');
  var stage = document.getElementById('df-stage');
  var card = document.getElementById('df-card');
  var datos = {};
  try { datos = JSON.parse(document.getElementById('df-data').textContent || '{}'); } catch (e) { console.error('[VISOR] datos inválidos', e); }
  if (!svg || !stage) return;
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  var inicial = svg.getAttribute('viewBox').split(/\\s+/).map(Number);
  var vb = inicial.slice();
  var MIN = 0.1, MAX = 8;

  function aplicar() { svg.setAttribute('viewBox', vb.join(' ')); }
  function punto(clientX, clientY) {
    var p = svg.createSVGPoint(); p.x = clientX; p.y = clientY;
    var m = svg.getScreenCTM();
    return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  function zoom(factor, cx, cy) {
    var escala = inicial[2] / (vb[2] / factor);
    if (escala < MIN || escala > MAX) return;
    var p = punto(cx, cy);
    vb[0] = p.x - (p.x - vb[0]) / factor;
    vb[1] = p.y - (p.y - vb[1]) / factor;
    vb[2] = vb[2] / factor;
    vb[3] = vb[3] / factor;
    aplicar();
  }
  function centro() { var r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  function encuadrar() { vb = inicial.slice(); aplicar(); }

  stage.addEventListener('wheel', function (e) {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
  }, { passive: false });

  var punteros = {}, gesto = null;
  stage.addEventListener('pointerdown', function (e) {
    stage.setPointerCapture && stage.setPointerCapture(e.pointerId);
    punteros[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(punteros);
    if (ids.length === 2) {
      var a = punteros[ids[0]], b = punteros[ids[1]];
      gesto = { tipo: 'pellizco', d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    } else {
      gesto = { tipo: 'mover', x: e.clientX, y: e.clientY, movio: false, destino: e.target };
    }
  });
  stage.addEventListener('pointermove', function (e) {
    if (!punteros[e.pointerId] || !gesto) return;
    punteros[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (gesto.tipo === 'pellizco') {
      var ids = Object.keys(punteros); if (ids.length < 2) return;
      var a = punteros[ids[0]], b = punteros[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      zoom(d / gesto.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
      gesto.d = d;
      return;
    }
    var p0 = punto(gesto.x, gesto.y), p1 = punto(e.clientX, e.clientY);
    if (Math.abs(e.clientX - gesto.x) + Math.abs(e.clientY - gesto.y) > 3) gesto.movio = true;
    vb[0] -= p1.x - p0.x; vb[1] -= p1.y - p0.y;
    gesto.x = e.clientX; gesto.y = e.clientY;
    aplicar();
  });
  function soltar(e) {
    delete punteros[e.pointerId];
    if (gesto && gesto.tipo === 'mover' && !gesto.movio) seleccionar(gesto.destino);
    if (Object.keys(punteros).length === 0) gesto = null;
  }
  stage.addEventListener('pointerup', soltar);
  stage.addEventListener('pointercancel', function (e) { delete punteros[e.pointerId]; gesto = null; });

  var grupos = svg.querySelectorAll('.df-nodes > g');
  function texto(el, t) { el.textContent = t == null ? '' : String(t); return el; }
  function seleccionar(destino) {
    var g = destino && destino.closest ? destino.closest('.df-nodes > g') : null;
    for (var i = 0; i < grupos.length; i++) grupos[i].classList.remove('df-node--active');
    if (!g) { card.hidden = true; return; }
    var idx = Array.prototype.indexOf.call(grupos, g);
    var n = (datos.nodos || [])[idx];
    if (!n) { card.hidden = true; return; }
    g.classList.add('df-node--active');
    card.innerHTML = '';
    var cerrar = document.createElement('button'); cerrar.className = 'v-close'; cerrar.setAttribute('aria-label', 'Cerrar'); cerrar.textContent = '×';
    cerrar.onclick = function () { card.hidden = true; g.classList.remove('df-node--active'); };
    card.appendChild(cerrar);
    card.appendChild(texto(document.createElement('h2'), n.nombre));
    card.appendChild(texto(document.createElement('small'), n.tipo + (n.subtitulo ? ' · ' + n.subtitulo : '')));
    if (n.descripcion) card.appendChild(texto(document.createElement('p'), n.descripcion));
    var listas = [['Recibe de', n.entradas], ['Envía a', n.salidas]];
    for (var j = 0; j < listas.length; j++) {
      if (!listas[j][1] || !listas[j][1].length) continue;
      card.appendChild(texto(document.createElement('small'), listas[j][0]));
      var ul = document.createElement('ul');
      for (var k = 0; k < listas[j][1].length; k++) ul.appendChild(texto(document.createElement('li'), listas[j][1][k]));
      card.appendChild(ul);
    }
    card.hidden = false;
  }

  document.getElementById('df-in').onclick = function () { var c = centro(); zoom(1.25, c[0], c[1]); };
  document.getElementById('df-out').onclick = function () { var c = centro(); zoom(0.8, c[0], c[1]); };
  document.getElementById('df-fit').onclick = encuadrar;
  document.addEventListener('keydown', function (e) {
    var c = centro();
    if (e.key === '+' || e.key === '=') zoom(1.25, c[0], c[1]);
    else if (e.key === '-') zoom(0.8, c[0], c[1]);
    else if (e.key === '0' || e.key === '1') encuadrar();
    else if (e.key === 'Escape') seleccionar(null);
  });
})();
`

