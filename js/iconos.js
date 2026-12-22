/* =====================================================================
 * Íconos (trazo de 1,8 px, cuadro de 24). Uso: SW.icono('banco')
 * Para agregar uno: una entrada nueva con los elementos SVG internos.
 * ===================================================================== */
window.SW = window.SW || {};
SW.ICONOS = {
  // Personas y sistemas
  persona: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.9 3.8-6 7.5-6s6.7 2.1 7.5 6"/>',
  directivo: '<circle cx="12" cy="7.6" r="3.4"/><path d="M4.5 20c.8-3.9 3.8-6 7.5-6s6.7 2.1 7.5 6"/><path d="m12 14 1.2 2.6L12 20l-1.2-3.4z"/>',
  casco: '<path d="M4 16h16M5.5 16a6.5 6.5 0 0 1 13 0"/><path d="M10 9.7V7h4v2.7"/><path d="M3.5 19h17"/>',
  regla: '<path d="m4 15 11-11 5 5-11 11z"/><path d="m7.5 11.5 2 2M10.5 8.5l2 2M13.5 5.5l2 2"/>',
  maletin: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17"/>',
  maleta: '<rect x="6" y="6.5" width="12" height="13" rx="2"/><path d="M9.5 6.5V4.5h5v2M9 10v6M15 10v6M8 21h1M15 21h1"/>',
  verificador: '<path d="M12 3.5 5 6.5v5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9v-5z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  telefono: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M10.5 18h3"/>',
  monitor: '<rect x="3" y="4" width="18" height="12.5" rx="1.6"/><path d="M9 20.5h6M12 16.5v4"/>',
  servidor: '<rect x="4" y="4" width="16" height="6.4" rx="1.4"/><rect x="4" y="13.6" width="16" height="6.4" rx="1.4"/><path d="M7.5 7.2h.01M7.5 16.8h.01M11 7.2h5M11 16.8h5"/>',
  base: '<ellipse cx="12" cy="5.8" rx="7" ry="2.8"/><path d="M5 5.8v12.4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V5.8M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
  campana: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.8H5z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  banco: '<path d="M3.5 9.5 12 4.5l8.5 5"/><path d="M5.5 10v7M9.8 10v7M14.2 10v7M18.5 10v7M3.5 19.5h17"/>',
  globo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5"/>',
  sobre: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.8"/><path d="m4 6.5 8 6.5 8-6.5"/>',
  carpeta: '<path d="M3.5 7.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5V9a1.5 1.5 0 0 0-1.5-1.5h-7l-2-2.5H5a1.5 1.5 0 0 0-1.5 1.5z"/>',
  // Artefactos
  comprobante: '<path d="M6.5 3.5h8l3.5 3.5v13.5h-11.5z"/><path d="M14.5 3.5V7H18"/><circle cx="10" cy="11.3" r="1.4"/><path d="m8 17.5 2.8-3 2 2 1.4-1.4 1.8 2.4"/>',
  recibo: '<path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>',
  cargo: '<rect x="4" y="4.5" width="16" height="15" rx="1.8"/><path d="M12 7.5v9M14.5 9.3c-.4-.8-1.3-1.3-2.5-1.3-1.5 0-2.5.8-2.5 1.9 0 2.6 5 1.4 5 4.1 0 1.1-1 1.9-2.5 1.9-1.2 0-2.1-.5-2.5-1.4"/>',
  aviso: '<path d="M4 10v4l3 .2 8.5 4.3V5.5L7 9.8z"/><path d="M7 14.2 8.3 19h2.2l-1-4.6M18 9.5a3.5 3.5 0 0 1 0 5"/>',
  herramienta: '<path d="M14.6 4.2a4.3 4.3 0 0 0-5 5.6L4 15.4 6.6 18l5.6-5.6a4.3 4.3 0 0 0 5.6-5L15 10.2l-2.1-.6-.6-2.1z"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>',
  portapapeles: '<rect x="5" y="4.5" width="14" height="16" rx="1.8"/><path d="M9 4.5V3.5h6v1M8.5 10h7M8.5 13.5h7M8.5 17h4"/>',
  monedas: '<ellipse cx="9" cy="7" rx="5" ry="2.3"/><path d="M4 7v4c0 1.3 2.2 2.3 5 2.3s5-1 5-2.3V7"/><path d="M10 15.4c.9 1 2.8 1.6 5 1.6 2.8 0 5-1 5-2.3V10.7c0-1.3-2.2-2.3-5-2.3"/><path d="M10 15.4V18c0 1.3 2.2 2.3 5 2.3s5-1 5-2.3v-3.3"/>',
  hoja: '<path d="M5 19c0-8.5 5-13.5 14.5-14 .3 9.3-4.8 14.5-13 14.5"/><path d="M5 19c3-4 6-6.5 9-8"/>',
  descarga: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"/>',
  llave: '<circle cx="8" cy="15" r="3.8"/><path d="m10.7 12.3 8.3-8.3M16 7l2.4 2.4M13.6 9.4l1.8 1.8"/>',
  imagen: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.8"/><circle cx="9" cy="9.5" r="1.6"/><path d="m4 18 5-5 3.5 3.5 2.5-2.5 5 5"/>',
  paquete: '<path d="m12 3.5 8 4v9l-8 4-8-4v-9z"/><path d="m4 7.5 8 4 8-4M12 11.5v9"/>',
  lote: '<path d="M12 21s-6.5-6.4-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.6 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
  grua: '<path d="M6 20.5V4.5l12 2.5H6M6 7l4 0M14 7v4M12.8 11h2.4v2.3h-2.4zM4 20.5h5"/>',
  usuario_mas: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.7-3.8 3.4-6 6.5-6 1.4 0 2.7.4 3.8 1.2M18 13.5v6M15 16.5h6"/>',
  escudo: '<path d="M12 3.5 5 6.5v5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9v-5z"/>',
  grafico: '<path d="M4 20V4M4 20h16"/><path d="m7.5 15 3.5-4 3 2.5 5-6"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  evento: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  // Interfaz
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  cruz: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
  alerta: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2h.01"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pausa: '<path d="M8 5.5h2.8v13H8zM13.2 5.5H16v13h-2.8z" fill="currentColor"/>',
  siguiente: '<path d="m9 6 6 6-6 6"/>',
  anterior: '<path d="m15 6-6 6 6 6"/>',
  inicio: '<path d="M7 6v12M18 6l-8 6 8 6z"/>',
  fin: '<path d="M17 6v12M6 6l8 6-8 6z"/>',
  repetir: '<path d="M5 12a7 7 0 1 0 2-4.9"/><path d="M5 4.5V8h3.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
  luna: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  ojo: '<path d="M2.8 12S6.3 5.5 12 5.5 21.2 12 21.2 12 17.7 18.5 12 18.5 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
  bandera: '<path d="M5.5 21V4M5.5 4.5h11.5l-2.5 4 2.5 4H5.5"/>'
};
SW.icono = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SW.ICONOS[n] || SW.ICONOS.persona}</svg>`;
