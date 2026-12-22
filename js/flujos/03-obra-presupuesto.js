/* =====================================================================
 * Grupo 3 · Obra y presupuesto
 * Procesos del manual: C1, C2, C3 · reglas de doble revisión, póliza y POA
 * ===================================================================== */
(() => {
  const P = SW.P;
  const G = 'Obra y presupuesto';
  const ETAPAS = ['Preinversión', 'Diseño', 'Permisos Belize', 'Licitación privada', 'Adjudicación', 'Contrato EPC y póliza', 'Ejecución y supervisión', 'Recepción', 'Cierre'];
  const stepper = act => `<div class="stepper">${ETAPAS.map((e, i) => `<span class="${i < act ? 'hecho' : i === act ? 'act' : ''}"><i>E0${i + 1}</i>${e}</span>`).join('')}</div>`;

  // ---------------- 8. Obra nueva y avance por etapas ----------------
  SW.flujo({ id: 'obra', grupo: G, titulo: 'Obra nueva y avance por etapas', canales: ['web'],
    resumen: 'La Coordinación de Obra registra una obra, la avanza por las etapas E01–E09 con sus documentos, y un segundo usuario verifica cada documento. Sin póliza, no hay ejecución.',
    actores: ['operativo', 'servidor', 'base', 'operativo2'],
    resultado: 'La obra pasa a «Ejecución y supervisión» con documentos verificados por un segundo usuario y póliza vigente.',
    pasos: [
      { de: 'operativo', a: 'servidor', art: 'obra', titulo: 'Registra la obra', texto: 'En «Gestión de obras GEOHABITAD › Registro de obras» pulsa «Nueva obra»: nombre, distrito, componente, paquete, monto y modalidad.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Seguimiento de obra', modulo: 'Gestión de obras', cuerpo: P.titulo('Nueva obra') + P.campo('Nombre', 'Muelle ecológico y restauración de manglar') + P.campo('Distrito', 'D7 · Frente costero') + P.campo('Paquete · monto', 'P5 · US$ 2,4 M', { foco: true }) + P.campo('Modalidad', 'Contrato EPC') + P.btn('Registrar', { primario: true, foco: true }) }) },
      { de: 'servidor', a: 'base', art: 'obra', titulo: 'Queda en Preinversión', texto: 'La obra entra al ciclo en la etapa E01.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Seguimiento de obra', modulo: 'Gestión de obras', cuerpo: P.titulo('Expedientes y etapas', 'Muelle ecológico') + stepper(0), toast: P.toast('Obra registrada en Preinversión') }), ve: 'operativo' },
      { de: 'operativo', a: 'servidor', art: 'documento', titulo: 'Carga los documentos de cada etapa', texto: 'Sube el contrato EPC firmado. El navegador calcula su huella SHA-256 y el servidor la vuelve a calcular al recibirlo.',
        regla: 'Cada documento guarda versión, huella SHA-256 y quién lo cargó.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Seguimiento de obra', modulo: 'Gestión de obras', cuerpo: stepper(5) + P.fila('Contrato EPC firmado.pdf', 'SHA-256 3f9a…c21e · v1', P.pill('Cargado', 'gold'), { foco: true, icono: 'comprobante' }) + P.fila('Póliza de cumplimiento', 'pendiente', P.pill('Falta', 'bad')) }) },
      { de: 'operativo', a: 'servidor', art: 'alerta', titulo: 'Intenta pasar a Ejecución', texto: 'Sin la póliza de cumplimiento el servidor no permite avanzar a E07.',
        regla: 'Una obra no pasa a ejecución sin póliza de cumplimiento.',
        pantalla: () => P.consola({ lineas: [['info', 'Avance E06 → E07 solicitado'], ['ok', 'Contrato EPC cargado'], ['bad', 'Falta póliza de cumplimiento'], ['bad', 'Avance rechazado']] }) },
      { de: 'operativo', a: 'operativo2', art: 'documento', titulo: 'Carga la póliza y pide verificación', texto: 'Sube la póliza. Quien carga un documento no puede verificarlo: lo hace otro usuario.',
        regla: 'Doble revisión: cargador ≠ verificador.', ve: 'operativo2',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Seguimiento de obra', modulo: 'Gestión de obras', cuerpo: P.fila('Póliza de cumplimiento.pdf', 'cargó: Coordinación de Obra', P.pill('Por verificar', 'gold'), { foco: true, icono: 'comprobante' }) + `<div class="prow">${P.btn('Verificar', { primario: true, foco: true })}${P.btn('Observar')}</div>` }) },
      { de: 'operativo2', a: 'servidor', art: 'verificacion', titulo: 'Supervisión verifica', texto: 'Un segundo usuario revisa vigencia y monto de la póliza y la verifica.',
        pantalla: () => P.consola({ lineas: [['ok', 'Verificador ≠ cargador'], ['info', 'Póliza → <b>Verificada</b>'], ['info', 'Auditoría: «verificar_documento»']] }) },
      { de: 'servidor', a: 'base', art: 'obra', titulo: 'La obra entra a Ejecución', texto: 'Con póliza verificada, la obra avanza a «Ejecución y supervisión» y empieza su curva S.', ve: 'operativo',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Seguimiento de obra', modulo: 'Gestión de obras', cuerpo: P.titulo('Expedientes y etapas', 'Muelle ecológico') + stepper(6), toast: P.toast('Obra en Ejecución y supervisión') }) }
    ] });

  // ---------------- 9. Informe de avance de obra ----------------
  SW.flujo({ id: 'informe', grupo: G, titulo: 'Informe de avance de obra', canales: ['web'],
    resumen: 'La Coordinación de Obra registra el avance físico y financiero; el sistema compara, genera alertas y actualiza el visor GEOHABITAT que consulta el inversor.',
    actores: ['operativo', 'servidor', 'base', 'inversor'],
    resultado: 'Avance actualizado y alerta visible: el financiero supera al físico en 14 puntos.',
    pasos: [
      { de: 'operativo', titulo: 'Abre la obra', texto: 'En «Obras y unidades» despliega O4 · Red de agua potable y estación de presurización Mz 4–6.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Seguimiento de obra', modulo: 'Obras y unidades', cuerpo: P.fila('O4 · Red de agua potable Mz 4–6', 'Ejecución · último informe hace 34 días', P.pill('Desactualizado', 'bad'), { foco: true, icono: 'grua' }) + P.barra(30, 'navy', 'Físico 30 %') + P.barra(52, 'gold', 'Financiero 52 %') }) },
      { de: 'operativo', a: 'servidor', art: 'informe', titulo: 'Registra el informe de avance', texto: 'Escribe avance físico 38 %, financiero 52 % y la fecha del informe.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Seguimiento de obra', modulo: 'Obras y unidades', cuerpo: P.titulo('Informe de avance', 'O4') + P.campo('Avance físico', '38 %', { foco: true }) + P.campo('Avance financiero', '52 %') + P.campo('Fecha del informe', '22-12-2026') + P.btn('Guardar', { primario: true, foco: true }) }) },
      { de: 'servidor', a: 'base', art: 'alerta', titulo: 'Compara y genera alertas', texto: 'El informe deja de estar desactualizado, pero el avance financiero sigue por encima del físico.',
        regla: 'Alertas de obra: informe con más de 30 días; financiero > físico en más de 10 puntos; garantía por vencer en 30 días; sin contrato firmado.',
        pantalla: () => P.consola({ lineas: [['ok', 'Informe al día (0 días)'], ['warn', 'Financiero 52 % − físico 38 % = <b>14 pts</b> > 10'], ['info', 'Alerta «Avance financiero supera al físico»'], ['info', 'Auditoría: «informe_avance»']] }) },
      { de: 'base', a: 'inversor', art: 'consulta', titulo: 'El inversor lo ve en el visor', texto: 'El visor GEOHABITAT recalcula el avance ponderado del distrito y muestra el semáforo.',
        regla: 'Físico − programado ≥ −3: en plazo · ≥ −10: atraso leve · menor: atraso crítico.', ve: 'inversor',
        pantalla: () => P.web({ rol: 'inversor', grupo: 'Resumen', modulo: 'Visor de avance GEOHABITAT', soloLectura: true, cuerpo: P.kpis([['Avance físico ponderado', '59,9 %', 'programado 60,8 % · en plazo', 'ok'], ['Avance financiero', '56,5 %', 'por presupuesto']]) + P.fila('O4 · Red de agua Mz 4–6', 'Financiero supera al físico en 14 pts', P.pill('Alerta', 'bad'), { foco: true, icono: 'alerta' }) }) }
    ] });

  // ---------------- 10. Movimiento del POA 2027 ----------------
  const poaIni = [
    { de: 'operativo', titulo: 'Busca la partida', texto: 'En «POA 2027 › Partidas y actividades» busca SW-01-001 · Taller de arranque y aprobación formal del POA 2027 (presupuesto US$ 12.000).',
      pantalla: () => P.web({ rol: 'operativo', grupo: 'Finanzas', modulo: 'POA 2027 · Presupuesto', cuerpo: P.titulo('Partidas y actividades', 'Base compartida') + P.fila('SW-01-001 · Taller de arranque del POA', 'CAP-11 · OPEX · Dirección Ejecutiva', P.pill('US$ 12.000', 'navy'), { foco: true }) + P.fila('SW-01-002 · Misiones en Belice', 'CAP-11 · OPEX', P.pill('US$ 36.000')) + P.btn('Ficha', { foco: true }) }) }
  ];
  SW.flujo({ id: 'poa', grupo: G, titulo: 'Movimiento del POA 2027', canales: ['web'],
    resumen: 'La Coordinación registra un compromiso sobre una partida del presupuesto; el servidor y la base aplican las reglas, y el inversor lo ve al instante en solo lectura.',
    actores: ['operativo', 'servidor', 'base', 'tiemporeal', 'inversor'],
    variantes: [
      { id: 'ok', nombre: 'Compromiso aceptado', tono: 'ok', resultado: 'Compromiso de US$ 5.000 registrado: saldo de la partida US$ 7.000, visible para el inversor.', pasos: [...poaIni,
        { de: 'operativo', a: 'servidor', art: 'movimiento', titulo: 'Registra un compromiso', texto: 'Tipo Compromiso, US$ 5.000, contrato CTR-014 y la orden de compra como documento.',
          pantalla: () => P.web({ rol: 'operativo', grupo: 'Finanzas', modulo: 'POA 2027 · Presupuesto', cuerpo: P.titulo('Registrar movimiento', 'SW-01-001') + P.campo('Tipo', 'Compromiso') + P.campo('Monto', 'US$ 5.000', { foco: true }) + P.campo('Documento', 'OC-001 · CTR-014') + P.btn('Guardar', { primario: true, foco: true }) }) },
        { de: 'servidor', a: 'base', art: 'movimiento', titulo: 'Reglas en el servidor y en la base', texto: 'El servidor revisa permisos y montos; un trigger de PostgreSQL repite la regla antes de guardar.',
          regla: 'El compromiso acumulado no supera el presupuesto de la partida. Un pago no supera el gasto registrado.',
          pantalla: () => P.consola({ lineas: [['ok', 'Rol operativo · poa_mov (E)'], ['ok', 'Monto 5.000 > 0'], ['ok', 'Comprometido 0 + 5.000 ≤ 12.000'], ['ok', 'Trigger validar_movimiento ✔'], ['info', 'Partida: No iniciada → <b>En ejecución</b>']] }) },
        { de: 'base', a: 'tiemporeal', art: 'evento', titulo: 'Se difunde el cambio', texto: 'Todas las pantallas abiertas del POA se actualizan solas.',
          pantalla: () => P.base({ tabla: 'operacion.v_poa_ejecucion', cols: ['Partida', 'Presupuesto', 'Comprometido', 'Saldo'], filas: [['SW-01-001', '12.000', '5.000', '7.000']], nota: 'NOTIFY atlas_cambios → poa_mov' }) },
        { de: 'tiemporeal', a: 'inversor', art: 'evento', titulo: 'El inversor lo ve sin recargar', texto: 'Su vista del POA, en solo lectura, ya muestra el compromiso y el saldo.', ve: 'inversor',
          pantalla: () => P.web({ rol: 'inversor', grupo: 'Finanzas', modulo: 'POA 2027 · Presupuesto', soloLectura: true, cuerpo: P.kpis([['Presupuesto', 'US$ 12.000', 'SW-01-001'], ['Comprometido', 'US$ 5.000', '42 %', 'gold'], ['Saldo', 'US$ 7.000', '']]) + P.barra(42, 'gold', 'Ejecución de la partida') }) }
      ] },
      { id: 'excede', nombre: 'Compromiso excede el presupuesto', tono: 'bad', resultado: 'Movimiento rechazado: se necesita una reformulación aprobada del POA.', pasos: [...poaIni,
        { de: 'operativo', a: 'servidor', art: 'movimiento', titulo: 'Intenta comprometer US$ 15.000', texto: 'Más que el presupuesto de la partida.',
          pantalla: () => P.web({ rol: 'operativo', grupo: 'Finanzas', modulo: 'POA 2027 · Presupuesto', cuerpo: P.titulo('Registrar movimiento', 'SW-01-001') + P.campo('Tipo', 'Compromiso') + P.campo('Monto', 'US$ 15.000', { foco: true }) + P.btn('Guardar', { primario: true, foco: true }) }) },
        { de: 'servidor', a: 'operativo', art: 'alerta', titulo: 'El servidor lo rechaza y explica', texto: 'No se guarda nada. La pantalla muestra el motivo.',
          regla: 'Tolerancia 0,01 %: el compromiso acumulado no puede superar el presupuesto.', ve: 'operativo',
          pantalla: () => P.web({ rol: 'operativo', grupo: 'Finanzas', modulo: 'POA 2027 · Presupuesto', cuerpo: P.alerta('bad', 'El compromiso supera el presupuesto de la partida. Se requiere una reformulación aprobada.') + P.kpis([['Presupuesto', 'US$ 12.000'], ['Intento', 'US$ 15.000', '', 'bad']]), toast: P.toast('Movimiento rechazado', 'bad') }) }
      ] }
    ] });
})();
