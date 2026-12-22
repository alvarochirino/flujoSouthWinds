/* =====================================================================
 * Motor de los flujos en vivo
 * ---------------------------------------------------------------------
 * SW.flujo(def)        registra un flujo (ver js/flujos/*.js)
 * SW.Motor.montar(...) dibuja el escenario de un flujo/variante
 * SW.Motor.ir(i)       muestra el paso i (−1 = antes de empezar; n = resultado)
 * Reglas del escenario:
 *   · Solo aparecen los actores que participan en la variante elegida
 *     (si un actor declarado no interviene, no ocupa espacio).
 *   · Cada paso con «a» dibuja una flecha entre carriles y hace viajar el
 *     artefacto; un paso sin «a» es una acción interna del actor.
 * ===================================================================== */
SW.FLUJOS = [];
SW.flujo = def => {
  const variantes = def.variantes || [{ id: 'base', nombre: '', tono: 'ok', pasos: def.pasos, resultado: def.resultado }];
  variantes.forEach(v => { v.resultado = v.resultado || def.resultado; });
  // Validación para quien edita: actores y artefactos declarados
  variantes.forEach(v => v.pasos.forEach((p, i) => {
    [p.de, p.a, p.ve].filter(Boolean).forEach(a => {
      if (!SW.ACTORES[a]) console.warn(`[${def.id}/${v.id}] paso ${i + 1}: actor desconocido «${a}»`);
      if (!def.actores.includes(a)) console.warn(`[${def.id}/${v.id}] paso ${i + 1}: «${a}» no está en actores del flujo`);
    });
    if (p.art && !SW.ARTEFACTOS[p.art]) console.warn(`[${def.id}] paso ${i + 1}: artefacto desconocido «${p.art}»`);
  }));
  SW.FLUJOS.push({ ...def, variantes });
};

SW.Motor = (() => {
  const I = SW.icono, esc = SW.P.esc;
  const FILA = 58, ARRIBA = 14;
  let F = null, V = null, actores = [], el = {}, actual = -1, velocidad = 1;

  // Actores que participan en la variante, en el orden declarado por el flujo
  const participantes = (f, v) => {
    const usados = new Set(v.pasos.flatMap(p => [p.de, p.a, p.ve]).filter(Boolean));
    return f.actores.filter(a => usados.has(a));
  };
  const col = id => actores.indexOf(id);
  const centro = i => ((i + 0.5) / actores.length) * 100;

  function tarjeta(id) {
    const a = SW.ACTORES[id];
    const tipo = a.tipo === 'persona' ? 'persona' : a.tipo;
    const av = a.tipo === 'persona'
      ? `<span class="av" style="--c:${a.color}">${a.multiple ? I('persona') : esc(a.ini)}${a.canal === 'app' || a.canal === 'ambos' ? `<span class="dv">${I('telefono')}</span>` : a.canal === 'web' ? `<span class="dv web">${I('monitor')}</span>` : ''}</span>`
      : `<span class="av">${I(a.icono)}</span>`;
    const tag = a.insignia ? `<span class="tag ${a.cls}">${esc(a.insignia)}</span>` : '';
    return `<div class="actor ${tipo}" data-a="${id}">${av}<b><span class="largo">${esc(a.nombre)}</span><span class="corto">${esc(a.corto)}</span></b><span class="rol">${esc(a.rol)}</span>${tag}</div>`;
  }

  function montar(contenedor, panel, f, v) {
    F = f; V = v; actores = participantes(f, v); actual = -1;
    contenedor.innerHTML = `
      <div class="escena-h"><span class="eyebrow">Escenario · ${actores.length} participantes</span>
        <div class="leyenda"><span><i></i>Persona en la app</span><span><i class="w"></i>Persona en la web</span><span><i class="s"></i>Atlas Ocoro</span><span><i class="e"></i>Externo</span></div></div>
      <div class="actores ${actores.length >= 6 ? 'denso' : ''}" style="--n:${actores.length}">${actores.map(tarjeta).join('')}</div>
      <div class="carriles"><div class="carriles-i" style="height:${ARRIBA + v.pasos.length * FILA + 16}px">
        ${actores.map((_, i) => `<div class="vida" style="left:${centro(i)}%"></div>`).join('')}
        <div class="msgs"></div></div></div>
      <div class="res-slot"></div>`;
    el = { cont: contenedor, panel, msgs: contenedor.querySelector('.msgs'), carr: contenedor.querySelector('.carriles'), inner: contenedor.querySelector('.carriles-i'), res: contenedor.querySelector('.res-slot') };
    pintarPanel();
  }

  function mensaje(p, k, activo) {
    const top = ARRIBA + k * FILA;
    const n = `<em>${k + 1}</em>`;
    const t = activo ? ` style="--t:${(1.1 / velocidad).toFixed(2)}s"` : '';
    if (!p.a || p.a === p.de) {
      const c = centro(col(p.de));
      const borde = col(p.de) === 0 ? 'ini' : col(p.de) === actores.length - 1 ? 'fin' : '';
      return `<div class="msg auto ${borde} ${activo ? 'act' : ''}" style="top:${top}px;left:${c}%;width:0"${t}><span class="bur">${n}${esc(p.titulo)}</span></div>`;
    }
    const i = col(p.de), j = col(p.a), x1 = centro(Math.min(i, j)), x2 = centro(Math.max(i, j));
    const al = x1 < 20 && x2 < 60 ? 'al-i' : x2 > 80 && x1 > 40 ? 'al-d' : '';
    return `<div class="msg ${j > i ? 'der' : 'izq'} ${al} ${activo ? 'act' : ''}" style="top:${top}px;left:${x1}%;width:${x2 - x1}%"${t}><span class="lb" title="${esc(p.titulo)}">${n}${esc(p.titulo)}</span><span class="ln"></span><span class="pt"></span></div>`;
  }

  function viajar(p, k) {
    if (!p.a || p.a === p.de || !p.art) return;
    const art = SW.ARTEFACTOS[p.art];
    const f = document.createElement('div');
    f.className = `ficha t-${art.tono}`;
    f.innerHTML = `${I(art.icono)}<span class="tx">${esc(art.nombre)}</span>`;
    f.style.top = (ARRIBA + k * FILA + 30) + 'px';
    f.style.left = centro(col(p.de)) + '%';
    el.inner.appendChild(f);
    const dur = 1100 / velocidad;
    const anim = f.animate([{ left: centro(col(p.de)) + '%', offset: 0 }, { left: centro(col(p.a)) + '%', offset: 1 }], { duration: dur, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    anim.onfinish = () => { f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 900 / velocidad, fill: 'forwards' }).onfinish = () => f.remove(); };
  }

  let pendiente = null;
  function resaltar(p) {
    clearTimeout(pendiente);
    el.cont.querySelectorAll('.actor').forEach(a => a.classList.remove('envia', 'recibe', 'solo'));
    if (!p) return;
    const q = id => el.cont.querySelector(`.actor[data-a="${id}"]`);
    if (!p.a || p.a === p.de) { q(p.de)?.classList.add('solo'); return; }
    q(p.de)?.classList.add('envia');
    pendiente = setTimeout(() => q(p.a)?.classList.add('recibe'), 1000 / velocidad);
  }

  function ir(i) {
    const n = V.pasos.length;
    actual = Math.max(-1, Math.min(n, i));
    el.inner.querySelectorAll('.ficha').forEach(f => f.remove());
    el.msgs.innerHTML = V.pasos.slice(0, Math.min(actual + 1, n)).map((p, k) => mensaje(p, k, k === actual)).join('');
    const p = V.pasos[actual];
    resaltar(p);
    if (p) {
      viajar(p, actual);
      const y = ARRIBA + actual * FILA;
      if (y < el.carr.scrollTop || y > el.carr.scrollTop + el.carr.clientHeight - FILA * 1.6) el.carr.scrollTop = Math.max(0, y - FILA * 2);
    }
    el.res.innerHTML = actual === n ? `<div class="resultado ${V.tono === 'bad' ? 'bad' : ''}">${I(V.tono === 'bad' ? 'escudo' : 'check')}<div><b>Resultado${V.nombre ? ' · ' + esc(V.nombre) : ''}</b>${esc(V.resultado || '')}</div></div>` : '';
    if (actual === n) el.carr.scrollTop = el.carr.scrollHeight;
    pintarPanel();
    return actual;
  }

  function chip(id) {
    const a = SW.ACTORES[id];
    const i = a.tipo === 'persona' ? (a.multiple ? I('persona') : esc(a.ini)) : I(a.icono);
    return `<span class="q"><i style="--c:${a.tipo === 'persona' ? a.color : 'var(--muted)'}">${i}</i>${esc(a.nombre)}</span>`;
  }

  function pintarPanel() {
    const n = V.pasos.length, P = el.panel;
    if (actual < 0) {
      P.innerHTML = `<div class="pas"><span class="k">Listo para empezar</span></div><h3>${esc(F.titulo)}</h3>
        <p class="tx">${esc(F.resumen)}</p>
        <div class="quien">${actores.map(chip).join('')}</div>
        <div class="caja"><b>Cómo verlo</b>Pulse ▶ para reproducir el proceso paso a paso, o use las flechas del teclado. Cada flecha del escenario es un intercambio entre actores; el chip que viaja es el artefacto.</div>`;
      return;
    }
    if (actual >= n) {
      P.innerHTML = `<div class="pas"><span class="k">Proceso terminado</span></div><h3>Resultado</h3><p class="tx">${esc(V.resultado || '')}</p>
        <div class="caja otro"><b>Recorrido</b>${V.pasos.map((p, k) => `${k + 1}. ${esc(p.titulo)}`).join('<br>')}</div>`;
      return;
    }
    const p = V.pasos[actual];
    const art = p.art ? SW.ARTEFACTOS[p.art] : null;
    const ve = p.ve || p.de;
    P.innerHTML = `<div class="pas"><span class="k">Paso ${actual + 1} de ${n}</span></div>
      <h3>${esc(p.titulo)}</h3>
      <div class="quien">${chip(p.de)}${p.a && p.a !== p.de ? `<span class="fl">→</span>${chip(p.a)}` : ''}${art ? `<span class="art t-${art.tono}">${I(art.icono)}${esc(art.nombre)}</span>` : ''}</div>
      <p class="tx">${esc(p.texto)}</p>
      ${p.regla ? `<div class="caja"><b>Regla de negocio</b>${esc(p.regla)}</div>` : ''}
      ${p.otro ? `<div class="caja otro"><b>Del otro lado</b>${esc(p.otro)}</div>` : ''}
      ${p.pantalla ? `<div class="pantalla"><span class="cap">Lo que ve ${esc(SW.ACTORES[ve].tipo === 'sistema' ? 'el ' + SW.ACTORES[ve].nombre.toLowerCase() : SW.ACTORES[ve].nombre)}</span><div class="vv">${p.pantalla()}</div></div>` : ''}`;
  }

  // Duración de lectura del paso actual (para la reproducción automática)
  function duracion() {
    const p = V.pasos[actual];
    if (!p) return 2600 / velocidad;
    const palabras = (p.titulo + ' ' + p.texto + ' ' + (p.regla || '') + ' ' + (p.otro || '')).split(/\s+/).length;
    return Math.max(4200, 1200 + palabras * 190) / velocidad;
  }

  return { montar, ir, duracion, get actual() { return actual; }, get total() { return V ? V.pasos.length : 0; }, set velocidad(v) { velocidad = v; }, get velocidad() { return velocidad; }, participantes };
})();
