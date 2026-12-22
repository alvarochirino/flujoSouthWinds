/* =====================================================================
 * Interfaz: lista de procesos, variantes, controles de reproducción,
 * teclado, enlaces directos (#flujo/variante) y tema claro/oscuro.
 * ===================================================================== */
(() => {
  const $ = s => document.querySelector(s), I = SW.icono, esc = SW.P.esc, M = SW.Motor;
  let flujo = null, variante = null, timer = null, reproduciendo = false;
  [['bIni', 'inicio'], ['bAnt', 'anterior'], ['bSig', 'siguiente'], ['bFin', 'fin']].forEach(([id, ic]) => { $('#' + id).innerHTML = I(ic); });

  // ---------- Tema ----------
  const raiz = document.documentElement;
  let tema = null;
  try { tema = localStorage.getItem('sw-flujos-tema'); } catch (_) {}
  if (!tema) tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const aplicarTema = () => { raiz.dataset.theme = tema; $('#tema').innerHTML = tema === 'dark' ? `${I('sol')}Claro` : `${I('luna')}Oscuro`; };
  $('#tema').onclick = () => { tema = tema === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('sw-flujos-tema', tema); } catch (_) {} aplicarTema(); };
  aplicarTema();

  // ---------- Navegación ----------
  const grupos = [...new Set(SW.FLUJOS.map(f => f.grupo))];
  const canalIc = f => f.canales.map(c => c === 'app' ? I('telefono') : I('monitor')).join('');
  $('#nav').innerHTML = grupos.map(g => `<div class="g">${esc(g)}</div>` + SW.FLUJOS.filter(f => f.grupo === g).map(f =>
    `<button data-f="${f.id}"><span class="n">${String(SW.FLUJOS.indexOf(f) + 1).padStart(2, '0')}</span><span class="t">${esc(f.titulo)}</span><span class="cn">${canalIc(f)}</span></button>`).join('')).join('');
  $('#selMovil').innerHTML = grupos.map(g => `<optgroup label="${esc(g)}">${SW.FLUJOS.filter(f => f.grupo === g).map(f => `<option value="${f.id}">${String(SW.FLUJOS.indexOf(f) + 1).padStart(2, '0')} · ${esc(f.titulo)}</option>`).join('')}</optgroup>`).join('');
  $('#nav').onclick = e => { const b = e.target.closest('button[data-f]'); if (b) abrir(b.dataset.f); };
  $('#selMovil').onchange = e => abrir(e.target.value);

  function abrir(id, vid) {
    detener();
    flujo = SW.FLUJOS.find(f => f.id === id) || SW.FLUJOS[0];
    variante = flujo.variantes.find(v => v.id === vid) || flujo.variantes[0];
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.f === flujo.id));
    $('#selMovil').value = flujo.id;
    const idx = SW.FLUJOS.indexOf(flujo) + 1;
    $('#fh').innerHTML = `<div class="i"><span class="eyebrow">Proceso ${String(idx).padStart(2, '0')} de ${SW.FLUJOS.length} · ${esc(flujo.grupo)}</span><h2>${esc(flujo.titulo)}</h2><p>${esc(flujo.resumen)}</p>
      <div class="canales">${flujo.canales.map(c => `<span class="canal ${c}">${c === 'app' ? I('telefono') + 'App Southwinds Residentes' : I('monitor') + 'Plataforma web'}</span>`).join('')}</div></div>
      ${flujo.variantes.length > 1 ? `<div class="variantes" role="tablist" aria-label="Variantes del proceso">${flujo.variantes.map(v => `<button role="tab" data-v="${v.id}" class="t-${v.tono || 'ok'} ${v === variante ? 'on' : ''}" aria-selected="${v === variante}"><i></i>${esc(v.nombre)}</button>`).join('')}</div>` : ''}`;
    $('#fh').querySelectorAll('[data-v]').forEach(b => b.onclick = () => abrir(flujo.id, b.dataset.v));
    M.montar($('#escena'), $('#vivo'), flujo, variante);
    linea();
    const h = '#' + flujo.id + (flujo.variantes.length > 1 ? '-' + variante.id : '');
    if (location.hash !== h) history.replaceState(null, '', h);
    controles();
  }

  // ---------- Controles ----------
  function linea() {
    const n = M.total;
    $('#linea').innerHTML = Array.from({ length: n }, (_, k) => `${k ? '<span class="sep"></span>' : ''}<button data-k="${k}" aria-label="Paso ${k + 1}">${k + 1}</button>`).join('') + `<span class="sep"></span><button class="res" data-k="${n}">Resultado</button>`;
    $('#linea').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { detener(); paso(+b.dataset.k); } };
  }
  function controles() {
    const k = M.actual, n = M.total;
    document.querySelectorAll('#linea [data-k]').forEach(b => { const i = +b.dataset.k; b.classList.toggle('hecho', i < k); b.classList.toggle('act', i === k); });
    $('#linea [data-k].act')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    $('#bAnt').disabled = k < 0; $('#bIni').disabled = k < 0;
    $('#bSig').disabled = k >= n; $('#bFin').disabled = k >= n;
    $('#bPlay').innerHTML = reproduciendo ? I('pausa') : (k >= n ? I('repetir') : I('play'));
    $('#bPlay').setAttribute('aria-label', reproduciendo ? 'Pausar' : 'Reproducir');
    $('#cont').textContent = k < 0 ? `${n} pasos` : k >= n ? 'Terminado' : `Paso ${k + 1} / ${n}`;
  }
  function paso(i) { M.ir(i); controles(); }
  function programar() {
    clearTimeout(timer);
    if (!reproduciendo) return;
    timer = setTimeout(() => {
      if (M.actual >= M.total) { detener(); return; }
      paso(M.actual + 1);
      programar();
    }, M.actual < 0 ? 200 : M.duracion());
  }
  function reproducir() { if (M.actual >= M.total) M.ir(-1); reproduciendo = true; controles(); programar(); }
  function detener() { reproduciendo = false; clearTimeout(timer); if (flujo) controles(); }
  $('#bPlay').onclick = () => reproduciendo ? detener() : reproducir();
  $('#bSig').onclick = () => { detener(); paso(M.actual + 1); };
  $('#bAnt').onclick = () => { detener(); paso(M.actual - 1); };
  $('#bIni').onclick = () => { detener(); paso(-1); };
  $('#bFin').onclick = () => { detener(); paso(M.total); };
  $('#vel').onchange = e => { M.velocidad = +e.target.value; if (reproduciendo) programar(); };
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea')) return;
    if (e.key === ' ') { e.preventDefault(); $('#bPlay').click(); }
    else if (e.key === 'ArrowRight') $('#bSig').click();
    else if (e.key === 'ArrowLeft') $('#bAnt').click();
    else if (e.key === 'Home') $('#bIni').click();
    else if (e.key === 'End') $('#bFin').click();
  });
  window.addEventListener('hashchange', () => { const [f, v] = location.hash.slice(1).split('-'); if (f && (!flujo || f !== flujo.id || (v && v !== variante.id))) abrir(f, v); });

  const [f0, v0] = location.hash.slice(1).split('-');
  abrir(f0 || SW.FLUJOS[0].id, v0);
})();
