/* =====================================================================
 * Pantallas en vivo: maquetas de lo que ve cada actor en cada paso.
 * Imitan la plataforma web (riel azul, barra blanca, mesa arena) y la app
 * Southwinds Residentes (pestañas Inicio · Mi cuenta · Servicios · Avisos · Más).
 * Todo es HTML simple: edite los textos en js/flujos/*.js.
 * ===================================================================== */
SW.P = (() => {
  const I = SW.icono;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- Piezas ----------
  const pill = (t, tono = 'neutro') => `<span class="pl pl-${tono}">${esc(t)}</span>`;
  const btn = (t, o = {}) => `<span class="pb ${o.primario ? 'pb-pri' : ''} ${o.peligro ? 'pb-bad' : ''} ${o.foco ? 'foco' : ''}">${o.icono ? I(o.icono) : ''}${esc(t)}</span>`;
  const campo = (l, v, o = {}) => `<div class="pc ${o.foco ? 'foco' : ''}"><span>${esc(l)}</span><b>${o.vacio ? '<i class="cursor"></i>' : esc(v)}</b></div>`;
  const kpis = arr => `<div class="pk">${arr.map(([l, v, s, tono]) => `<div class="pk-i"><span>${esc(l)}</span><b class="${tono ? 't-' + tono : ''}">${esc(v)}</b>${s ? `<small>${esc(s)}</small>` : ''}</div>`).join('')}</div>`;
  const fila = (t, s, der = '', o = {}) => `<div class="pf ${o.foco ? 'foco' : ''} ${o.nuevo ? 'nuevo' : ''}">${o.icono ? `<span class="pf-ic">${I(o.icono)}</span>` : ''}<div class="pf-t"><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</div><div class="pf-d">${der}</div></div>`;
  const alerta = (tono, t) => `<div class="pa pa-${tono}">${I(tono === 'ok' ? 'check' : tono === 'bad' ? 'alerta' : 'evento')}<span>${t}</span></div>`;
  const barra = (pct, tono = 'navy', etiqueta = '') => `<div class="pbar"><div class="pbar-i t-${tono}" style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>${etiqueta ? `<small class="pbar-l">${esc(etiqueta)}</small>` : ''}`;
  const titulo = (t, s) => `<div class="ph"><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</div>`;
  const seccion = t => `<div class="ps">${esc(t)}</div>`;
  const tabla = (cols, filas, foco = -1) => `<table class="pt"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map((f, i) => `<tr class="${i === foco ? 'foco-f' : ''}">${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const toast = (t, tono = 'ok') => `<div class="ptoast ptoast-${tono}">${I(tono === 'bad' ? 'alerta' : 'check')}<span>${t}</span></div>`;
  const noti = (app, t, s) => `<div class="pnoti"><div class="pnoti-a"><img src="img/logo-southwinds.png" alt=""><span>${esc(app)}</span><em>ahora</em></div><b>${esc(t)}</b><span>${esc(s)}</span></div>`;
  const comprobanteImg = (monto, ref) => `<div class="pcomp"><div class="pcomp-h">${I('banco')}<b>Transferencia enviada</b></div><span>Monto</span><b class="num">${esc(monto)}</b><span>Referencia</span><b class="num">${esc(ref)}</b><span>Beneficiario</span><b>Southwinds Development</b></div>`;

  // ---------- Marcos ----------
  const TABS = [['inicio', 'Inicio', 'telefono'], ['cuenta', 'Mi cuenta', 'cargo'], ['servicios', 'Servicios', 'herramienta'], ['avisos', 'Avisos', 'aviso'], ['mas', 'Más', 'menu']];
  function app({ tab = 'inicio', titulo: t, sub, cuerpo = '', toast: tt = '', noti: nn = '', avisos = 0, bloqueado = false } = {}) {
    return `<div class="dev dev-app"><div class="dev-notch"></div><div class="app-sb"><span>9:41</span><span>Southwinds</span><span>● ●</span></div>
      ${nn ? `<div class="app-noti">${nn}</div>` : ''}
      ${bloqueado ? '' : `<div class="app-h">${t ? `<b>${esc(t)}</b>` : ''}${sub ? `<span>${esc(sub)}</span>` : ''}</div>`}
      <div class="app-c">${cuerpo}</div>${tt ? `<div class="app-t">${tt}</div>` : ''}
      ${bloqueado ? '' : `<div class="app-tabs">${TABS.map(([k, l, ic]) => `<span class="${k === tab ? 'on' : ''}">${I(ic)}<i>${l}</i>${k === 'avisos' && avisos ? `<em>${avisos}</em>` : ''}</span>`).join('')}</div>`}</div>`;
  }
  const RIEL = { admin: ['Dirección', 'Comercial', 'Finanzas', 'Seguimiento de obra', 'Servicios urbanos'], operativo: ['Dirección', 'Seguimiento de obra', 'Finanzas', 'Servicios urbanos'], tecnico: ['Análisis urbano', 'Seguimiento de obra'], inversor: ['Resumen', 'Finanzas', 'Clima'], prop: ['Mi propiedad'] };
  function web({ rol = 'admin', grupo = 'Dirección', modulo = '', cuerpo = '', toast: tt = '', soloLectura = false, contador = 0 } = {}) {
    const a = { admin: SW.ACTORES.admin, operativo: SW.ACTORES.operativo, tecnico: SW.ACTORES.tecnico, inversor: SW.ACTORES.inversor, prop: SW.ACTORES.prop_web }[rol];
    return `<div class="dev dev-web"><div class="web-bar"><i></i><i></i><i></i><span>plataforma.southwinds.bz</span></div>
      <div class="web-g"><div class="web-rail"><img src="img/logo-southwinds.png" alt="Southwinds">${(RIEL[rol] || []).map(g => `<span class="${g === grupo ? 'on' : ''}">${esc(g)}${g === 'Dirección' && contador ? `<em>${contador}</em>` : ''}</span>`).join('')}</div>
      <div class="web-m"><div class="web-top"><span class="eyebrow">${esc(grupo)} › ${esc(modulo)}</span><span class="web-u"><i style="background:${a.color}">${a.ini}</i><em class="${a.cls}">${esc(a.insignia)}</em></span></div>
      ${soloLectura ? '<div class="web-ro">Solo lectura · su perfil consulta este módulo</div>' : ''}
      <div class="web-c">${cuerpo}</div>${tt ? `<div class="web-t">${tt}</div>` : ''}</div></div></div>`;
  }
  function consola({ titulo: t = 'Servidor Atlas Ocoro', lineas = [] } = {}) {
    return `<div class="dev dev-srv"><div class="srv-h">${I('servidor')}<b>${esc(t)}</b><span>en vivo</span></div><div class="srv-c">${lineas.map(([tono, txt], i) => `<div class="srv-l srv-${tono}" style="animation-delay:${i * 0.28}s"><span>${tono === 'ok' ? '✔' : tono === 'bad' ? '✖' : tono === 'warn' ? '!' : '›'}</span>${txt}</div>`).join('')}</div></div>`;
  }
  function base({ tabla: t, cols, filas, foco = filas.length - 1, nota = '' }) {
    return `<div class="dev dev-db"><div class="srv-h">${I('base')}<b>PostgreSQL</b><span>${esc(t)}</span></div>${tabla(cols, filas, foco)}${nota ? `<div class="db-n">${nota}</div>` : ''}</div>`;
  }
  function ext({ icono = 'globo', titulo: t, sub = '', cuerpo = '' }) {
    return `<div class="dev dev-ext"><div class="ext-h">${I(icono)}<div><b>${esc(t)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div></div><div class="ext-c">${cuerpo}</div></div>`;
  }

  return { esc, pill, btn, campo, kpis, fila, alerta, barra, titulo, seccion, tabla, toast, noti, comprobanteImg, app, web, consola, base, ext };
})();
