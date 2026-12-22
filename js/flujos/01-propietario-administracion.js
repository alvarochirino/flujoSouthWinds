/* =====================================================================
 * Grupo 1 · Propietario ↔ Administración (app móvil y web en tiempo real)
 * Procesos del manual: 10.1, 10.2, 10.3, 10.4 · B7, B8, B9, B10, B11 · F1–F5 · G3–G7
 * ---------------------------------------------------------------------
 * Paso: { de, a (uno o varios), art (artefacto que viaja), titulo, texto,
 *         regla (lógica de negocio), otro (qué ve la otra parte),
 *         ve (de quién es la pantalla; por defecto «de»), pantalla() }
 * ===================================================================== */
(() => {
  const P = SW.P;
  const G = 'Propietario y administración';

  // ---------------- 1. Pago de cuotas o cargos ----------------
  const pagoComun = [
    { de: 'prop_app', titulo: 'Revisa su estado de cuenta', texto: 'En «Mi cuenta» María ve su plan: 31 de 120 cuotas pagadas. La próxima es la cuota 32, de US$ 1.282,36.',
      regla: 'Sistema francés · vivienda al 10 % anual, 120 cuotas, 10 % de inicial y 3 % de impuesto prorrateado.',
      pantalla: () => P.app({ tab: 'cuenta', titulo: 'Mi cuenta', sub: 'Villa · M3-13 · Paraíso Escondido', cuerpo:
        P.kpis([['Plan pagado', '31 / 120', 'cuotas'], ['Saldo de capital', 'US$ 78.705,70', '']]) + P.barra(26, 'gold', '26 % del plan') +
        P.seccion('Cuotas pendientes') + P.fila('Cuota 32', 'vence 20-12-2026', P.pill('US$ 1.282,36', 'gold'), { foco: true }) + P.fila('Cuota 33', 'vence 20-01-2027', P.pill('US$ 1.282,36')) +
        P.btn('Pagar 1 cuota · US$ 1.282,36', { primario: true, foco: true }) }) },
    { de: 'prop_app', a: 'banco', art: 'transferencia', titulo: 'Paga por su banco', texto: 'La plataforma no cobra con tarjeta: María transfiere el monto exacto por Zelle desde su banco, a la cuenta del desarrollo.',
      regla: 'El monto lo calcula el servidor; el propietario paga exactamente ese importe.', ve: 'banco',
      pantalla: () => P.ext({ icono: 'banco', titulo: 'Banco de María', sub: 'Zelle', cuerpo: P.comprobanteImg('US$ 1.282,36', 'ZL-7741-0932') + P.alerta('ok', 'Transferencia enviada a Southwinds Development') }) },
    { de: 'prop_app', a: 'servidor', art: 'comprobante', titulo: 'Declara el pago con foto del comprobante', texto: 'Elige el medio (Zelle), escribe la referencia, la fecha y toma la foto del comprobante con la cámara. La app la reduce sola y la envía.',
      regla: 'Foto JPG, PNG o WebP, o PDF, hasta 10 MB. El comprobante se guarda como archivo privado.',
      pantalla: () => P.app({ tab: 'cuenta', titulo: 'Declarar pago', sub: 'Cuota 32 · US$ 1.282,36', cuerpo:
        P.campo('Medio de pago', 'Zelle') + P.campo('Referencia', 'ZL-7741-0932') + P.campo('Fecha del pago', 'Hoy · 22-12-2026') +
        `<div class="pfoto foco">${SW.icono('comprobante')}<span>comprobante.jpg · 412 KB</span></div>` + P.btn('Enviar comprobante', { primario: true, foco: true }) }) },
    { de: 'servidor', a: 'base', art: 'declaracion', titulo: 'El servidor valida y guarda', texto: 'Comprueba la sesión, que la unidad sea de María, calcula el monto y que no haya otra declaración de cuotas en revisión. Guarda el pago «En revisión».',
      regla: 'Las cuotas se pagan en orden, desde la siguiente impaga, hasta 24 a la vez. Solo una declaración de cuotas en revisión por unidad.',
      pantalla: () => P.consola({ lineas: [['ok', 'Sesión válida · rol <b>prop</b> · unidad M3-13'], ['ok', 'Cuota 32 = siguiente impaga'], ['ok', 'Monto calculado: <b>US$ 1.282,36</b>'], ['ok', 'Sin otra declaración en revisión'], ['ok', 'Comprobante privado · SHA-256 guardado'], ['info', 'INSERT residente.pagos → <b>En revisión</b>'], ['info', 'Auditoría: «declarar_pago»']] }) },
    { de: 'base', a: 'tiemporeal', art: 'evento', titulo: 'Se emite el evento en vivo', texto: 'La base avisa por el canal «gestión» que hay un pago nuevo por revisar.',
      regla: 'PostgreSQL LISTEN/NOTIFY: funciona aunque haya varias instancias del servidor.',
      pantalla: () => P.base({ tabla: 'residente.pagos', cols: ['Id', 'Unidad', 'Concepto', 'Monto', 'Estado'], filas: [['P-118', 'M1-04', 'Expensas', '45,00', P.pill('Validado', 'ok')], ['P-119', 'M3-13', 'Cuota 32', '1.282,36', P.pill('En revisión', 'gold')]], nota: 'NOTIFY atlas_cambios → gestion' }) },
    { de: 'tiemporeal', a: 'admin', art: 'evento', titulo: 'La administración lo ve al instante', texto: 'Sin recargar la página aparece el mensaje y sube el contador de «App de residentes».',
      otro: 'María ve su pago «En revisión» en la app.', ve: 'admin',
      pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', contador: 1, cuerpo:
        P.titulo('Pagos declarados', '1 por revisar') + P.fila('María Delgado · M3-13', 'Cuota 32 · Zelle · ZL-7741-0932', P.pill('US$ 1.282,36', 'gold'), { foco: true, nuevo: true, icono: 'comprobante' }) +
        `<div class="prow">${P.btn('Ver comprobante', { foco: true })}${P.btn('Validar', { primario: true })}${P.btn('Rechazar')}</div>`, toast: P.toast('Pago declarado por María Delgado · M3-13', 'info') }) }
  ];
  SW.flujo({ id: 'pago', grupo: G, titulo: 'Pago de cuotas o cargos', canales: ['app', 'web'],
    resumen: 'La propietaria paga por su banco, declara el pago desde la app con la foto del comprobante y la administración lo valida en la web. Ella recibe la notificación y el recibo.',
    actores: ['prop_app', 'banco', 'servidor', 'base', 'tiemporeal', 'admin', 'push'],
    variantes: [
      { id: 'validado', nombre: 'Pago validado', tono: 'ok', resultado: 'Recibo AO-M3-13-P119 emitido: el plan avanza a 32/120 en la app y en la web.', pasos: [...pagoComun,
        { de: 'admin', a: 'servidor', art: 'recibo', titulo: 'Confirma el ingreso y valida', texto: 'Compara medio, referencia y fecha con el movimiento de la cuenta bancaria. Pulsa «Validar y emitir recibo».',
          regla: 'Validar exige además Contabilidad con edición: solo el Administrador general. Las cuotas se validan en orden.',
          pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.titulo('Validar pago', 'Cuota 32 · M3-13') + P.comprobanteImg('US$ 1.282,36', 'ZL-7741-0932') + P.campo('Ingreso en cuenta', 'Confirmado · 22-12-2026') + P.btn('Validar y emitir recibo', { primario: true, foco: true }) }) },
        { de: 'servidor', a: 'base', art: 'recibo', titulo: 'Avanza el plan y emite el recibo', texto: 'La cuota 32 pasa a pagada, su cargo «Cuota de casa a crédito» pasa a Pagado y se numera el recibo.',
          regla: 'Recibo AO-<unidad>-P<id>. Queda en la auditoría con usuario, fecha e IP.',
          pantalla: () => P.consola({ lineas: [['ok', 'Rol admin + Contabilidad (E)'], ['ok', 'Cuota 32 es la siguiente impaga'], ['info', 'Plan M3-13: 31 → <b>32 / 120</b>'], ['info', 'Cargo F74 → <b>Pagado</b>'], ['ok', 'Recibo <b>AO-M3-13-P119</b>'], ['info', 'Auditoría: «validar_pago»']] }) },
        { de: 'servidor', a: 'push', art: 'notificacion', titulo: 'Envía la notificación', texto: 'El servidor pide a Expo que entregue «Pago validado» al teléfono de María (Firebase en Android, APNs en iPhone).',
          pantalla: () => P.consola({ titulo: 'Servicio push', lineas: [['info', 'usuario:m.delgado → 1 teléfono'], ['ok', 'Expo ticket aceptado'], ['ok', 'Firebase FCM → entregado'], ['info', 'Recibo de entrega en 60 s']] }) },
        { de: 'push', a: 'prop_app', art: 'notificacion', titulo: 'María recibe la notificación', texto: 'Le llega aunque la app esté cerrada. Al tocarla se abre el detalle del pago.', ve: 'prop_app',
          pantalla: () => P.app({ tab: 'cuenta', titulo: 'Mi cuenta', noti: P.noti('Southwinds Residentes', 'Pago validado', 'Cuota 32 · US$ 1.282,36 · Recibo AO-M3-13-P119'), cuerpo: P.kpis([['Plan pagado', '32 / 120', 'cuotas', 'ok']]) + P.barra(27, 'ok', '27 % del plan') + P.fila('Cuota 32', 'pagada 22-12-2026', P.pill('Validado', 'ok'), { foco: true }) }) },
        { de: 'prop_app', titulo: 'Descarga el recibo en PDF', texto: 'En «Pagos declarados» abre el detalle y toca «Descargar recibo (PDF)» para guardarlo o compartirlo por WhatsApp.',
          otro: 'En la web, «Estado de cuenta» de María muestra lo mismo.',
          pantalla: () => P.app({ tab: 'mas', titulo: 'Detalle del pago', sub: 'Cuota 32', cuerpo: `<div class="precibo"><b>Recibo AO-M3-13-P119</b><span>Cuota 32 de 120 · Villa M3-13</span><div><span>Amortización</span><b>US$ 600,08</b></div><div><span>Interés</span><b>US$ 655,88</b></div><div><span>Impuesto</span><b>US$ 26,40</b></div><div class="tot"><span>Total</span><b>US$ 1.282,36</b></div></div>` + P.btn('Descargar recibo (PDF)', { primario: true, foco: true, icono: 'descarga' }) }) }
      ] },
      { id: 'rechazado', nombre: 'Pago rechazado', tono: 'bad', resultado: 'El pago queda «Rechazado» con su motivo; María puede declararlo de nuevo con el comprobante correcto.', pasos: [...pagoComun,
        { de: 'admin', a: 'servidor', art: 'rechazo', titulo: 'El dinero no llegó: rechaza con motivo', texto: 'La referencia no aparece en la cuenta. Escribe el motivo y pulsa «Rechazar».',
          regla: 'El motivo es obligatorio: entre 5 y 300 caracteres. El propietario lo lee en la app y en la web.',
          pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.titulo('Rechazar pago', 'Cuota 32 · M3-13') + P.campo('Motivo', 'La referencia ZL-7741-0932 no figura en la cuenta. Adjunte el comprobante del banco.', { foco: true }) + P.btn('Rechazar', { peligro: true, foco: true }) }) },
        { de: 'servidor', a: 'push', art: 'rechazo', titulo: 'Guarda el rechazo y avisa', texto: 'El pago pasa a «Rechazado»; la cuota 32 sigue pendiente y se libera para declararla otra vez.',
          pantalla: () => P.consola({ lineas: [['ok', 'Motivo: 86 caracteres'], ['info', 'P-119 → <b>Rechazado</b>'], ['info', 'Cuota 32 sigue pendiente'], ['ok', 'Push «Pago rechazado» encolado'], ['info', 'Auditoría: «rechazar_pago»']] }) },
        { de: 'push', a: 'prop_app', art: 'notificacion', titulo: 'María lee el motivo', texto: 'La notificación abre el detalle con el motivo. Corrige el comprobante y vuelve a declararlo.', ve: 'prop_app',
          pantalla: () => P.app({ tab: 'mas', titulo: 'Pagos declarados', noti: P.noti('Southwinds Residentes', 'Pago rechazado', 'Cuota 32 · toque para ver el motivo'), cuerpo: P.fila('Cuota 32 · Zelle', 'ZL-7741-0932', P.pill('Rechazado', 'bad'), { foco: true }) + P.alerta('bad', 'La referencia ZL-7741-0932 no figura en la cuenta. Adjunte el comprobante del banco.') + P.btn('Declarar de nuevo', { primario: true, foco: true }) }) }
      ] }
    ] });

  // ---------------- 2. Solicitud de un servicio ----------------
  SW.flujo({ id: 'servicio', grupo: G, titulo: 'Solicitud de un servicio para la casa', canales: ['app', 'web'],
    resumen: 'La propietaria pide limpieza desde la app; el servidor crea el cargo, la administración lo programa y lo completa, y ella recibe cada cambio en el teléfono.',
    actores: ['prop_app', 'servidor', 'tiemporeal', 'admin', 'push'],
    resultado: 'Servicio completado y su cargo de US$ 120 listo para pagarse en «Mi cuenta» (flujo de pago).',
    pasos: [
      { de: 'prop_app', titulo: 'Elige el servicio del catálogo', texto: 'Limpieza, mantenimiento, catering, conductor, internet satelital y más, con precio por día o por mes.',
        pantalla: () => P.app({ tab: 'servicios', titulo: 'Servicios para su casa', cuerpo: P.fila('Limpieza o aseo de casas', 'por día', P.pill('US$ 40', 'gold'), { foco: true, icono: 'herramienta' }) + P.fila('Reparación preventiva', 'por día', P.pill('US$ 75')) + P.fila('Limpieza de piscinas', 'por día', P.pill('US$ 30')) + P.fila('Internet satelital', 'por mes', P.pill('US$ 65')) }) },
      { de: 'prop_app', a: 'servidor', art: 'solicitud', titulo: 'Pide 3 días desde mañana', texto: 'Indica los días, la fecha de inicio y una nota para el equipo. Revisa el total y confirma.',
        regla: 'El precio sale del catálogo del servidor, no de la app.',
        pantalla: () => P.app({ tab: 'servicios', titulo: 'Limpieza o aseo de casas', cuerpo: P.campo('Días', '3') + P.campo('Inicio', 'Mañana · 23-12-2026') + P.campo('Nota', 'Llaves en portería') + P.kpis([['Total', 'US$ 120', '3 × US$ 40']]) + P.btn('Confirmar solicitud', { primario: true, foco: true }) }) },
      { de: 'servidor', a: 'tiemporeal', art: 'cargo', titulo: 'Crea la solicitud y su cargo', texto: 'La solicitud queda «Solicitada» y se agrega un cargo pendiente de US$ 120 al estado de cuenta.',
        regla: 'Cada solicitud crea un cargo pendiente. Si se cancela, el cargo se quita (salvo que esté pagado o en revisión).',
        pantalla: () => P.consola({ lineas: [['ok', 'Catálogo: Limpieza o aseo de casas · US$ 40/día'], ['info', 'Solicitud S-31 → <b>Solicitada</b>'], ['info', 'Cargo «Limpieza» US$ 120 → <b>Pendiente</b>'], ['info', 'Evento gestion: solicitud nueva']] }) },
      { de: 'tiemporeal', a: 'admin', art: 'evento', titulo: 'Aviso en la web', texto: 'Aparece en «App de residentes › Solicitudes de servicio» y suma al contador del menú.', ve: 'admin',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', contador: 1, cuerpo: P.titulo('Solicitudes de servicio') + P.fila('Limpieza o aseo de casas · M3-13', '3 días desde 23-12 · «Llaves en portería»', P.pill('Solicitada', 'gold'), { foco: true, nuevo: true }) + `<div class="prow">${P.btn('Programar', { primario: true, foco: true })}${P.btn('Cancelar')}</div>`, toast: P.toast('Solicitud nueva · María Delgado', 'info') }) },
      { de: 'admin', a: 'push', art: 'programacion', titulo: 'Programa el servicio', texto: 'Asigna el equipo y pulsa «Programar». María recibe «Servicio programado».',
        regla: 'Desde «Programada» la propietaria ya no puede cancelarla en la app.',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.fila('Limpieza o aseo de casas · M3-13', 'Equipo B · 23-12 08:00', P.pill('Programada', 'info'), { foco: true }) + `<div class="prow">${P.btn('Completar', { primario: true })}</div>`, toast: P.toast('Solicitud programada') }) },
      { de: 'push', a: 'prop_app', art: 'notificacion', titulo: 'María ve el cambio', texto: 'En «Mis solicitudes» el estado pasó a Programada.', ve: 'prop_app',
        pantalla: () => P.app({ tab: 'servicios', titulo: 'Mis solicitudes', noti: P.noti('Southwinds Residentes', 'Servicio programado', 'Limpieza · 23-12 08:00'), cuerpo: P.fila('Limpieza o aseo de casas', '3 días · desde 23-12', P.pill('Programada', 'info'), { foco: true }) }) },
      { de: 'admin', a: 'push', art: 'completado', titulo: 'Lo marca completado', texto: 'Al terminar, pulsa «Completar». La notificación llega al teléfono de María.',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.fila('Limpieza o aseo de casas · M3-13', 'realizado 25-12', P.pill('Completada', 'ok'), { foco: true }), toast: P.toast('Solicitud completada') }) },
      { de: 'push', a: 'prop_app', art: 'notificacion', titulo: 'Servicio completado', texto: 'El cargo de US$ 120 queda en «Mi cuenta» para declararlo con el flujo de pago.', ve: 'prop_app',
        pantalla: () => P.app({ tab: 'cuenta', titulo: 'Mi cuenta', noti: P.noti('Southwinds Residentes', 'Servicio completado', 'Limpieza o aseo de casas'), cuerpo: P.seccion('Cargos por pagar') + P.fila('Limpieza', 'servicio S-31', P.pill('US$ 120', 'gold'), { foco: true }) + P.btn('Pagar 1 cargo · US$ 120', { primario: true }) }) }
    ] });

  // ---------------- 3. Aviso a los propietarios ----------------
  SW.flujo({ id: 'aviso', grupo: G, titulo: 'Aviso a todos los propietarios', canales: ['web', 'app'],
    resumen: 'La administración publica un aviso de corte programado de agua; llega como notificación a todos los teléfonos y aparece en «Mi unidad» de la web.',
    actores: ['operativo', 'servidor', 'push', 'propietarios'],
    resultado: 'Aviso entregado a los propietarios de Paraíso Escondido; la web muestra cuántos lo leyeron.',
    pasos: [
      { de: 'operativo', titulo: 'Redacta el aviso', texto: 'En «App de residentes › Avisos» pulsa «Nuevo aviso», elige el tipo «Servicio», el título y el texto.',
        regla: 'Tipos: General, Servicio, Clima o Pagos. Título hasta 120 caracteres: es el título de la notificación.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.titulo('Nuevo aviso') + P.campo('Tipo', 'Servicio') + P.campo('Título', 'Corte programado de agua · Mz 4–6', { foco: true }) + P.campo('Texto', 'Martes 29-12 de 09:00 a 13:00 por conexión de la estación de presurización.') + P.btn('Publicar', { primario: true, foco: true }) }) },
      { de: 'operativo', a: 'servidor', art: 'aviso', titulo: 'Publica', texto: 'El aviso se guarda para el desarrollo Paraíso Escondido.',
        pantalla: () => P.consola({ lineas: [['ok', 'Rol operativo · módulo residentes (E)'], ['info', 'Aviso A-12 · tipo Servicio'], ['info', 'Destino: propietarios:sart'], ['info', 'Auditoría: «publicar_aviso»']] }) },
      { de: 'servidor', a: 'push', art: 'notificacion', titulo: 'Notificación a todos los teléfonos', texto: 'Se envía una notificación a cada teléfono registrado del desarrollo.',
        pantalla: () => P.consola({ titulo: 'Servicio push', lineas: [['info', 'propietarios:sart → 41 teléfonos'], ['ok', 'Expo: 41 tickets aceptados'], ['ok', 'FCM 33 · APNs 8 → entregados']] }) },
      { de: 'push', a: 'propietarios', art: 'aviso', titulo: 'Llega a cada propietario', texto: 'En la app suma al número rojo de «Avisos»; en la web aparece en «Mi unidad» con la marca «nuevo».', ve: 'propietarios',
        pantalla: () => P.app({ tab: 'avisos', avisos: 1, titulo: 'Avisos', noti: P.noti('Southwinds Residentes', 'Corte programado de agua · Mz 4–6', 'Martes 29-12 de 09:00 a 13:00'), cuerpo: P.fila('Corte programado de agua · Mz 4–6', 'Servicio · hoy', P.pill('nuevo', 'gold'), { foco: true, icono: 'aviso' }) + P.fila('Temporada de huracanes', 'Clima · 02-12', '') }) },
      { de: 'propietarios', a: 'servidor', art: 'lectura', titulo: 'Lo leen y queda registrado', texto: 'Al abrir la pestaña Avisos (o «Mi unidad» en la web) el aviso queda leído en ambos lados.', ve: 'operativo',
        otro: 'La administración ve el conteo de lecturas.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.titulo('Avisos publicados') + P.fila('Corte programado de agua · Mz 4–6', 'Servicio · publicado hoy', P.pill('27 de 41 leídos', 'ok'), { foco: true }) + P.barra(66, 'ok', '66 % leído') }) }
    ] });

  // ---------------- 4. Cargo nuevo o cobro en Contabilidad ----------------
  SW.flujo({ id: 'cargo', grupo: G, titulo: 'Cargo nuevo o cobro en Contabilidad', canales: ['web', 'app'],
    resumen: 'Contabilidad crea un cargo extraordinario a una unidad; la propietaria lo recibe en el teléfono y lo ve en su estado de cuenta. Un cargo ya declarado no se puede cobrar dos veces.',
    actores: ['admin', 'servidor', 'base', 'push', 'prop_app'],
    variantes: [
      { id: 'nuevo', nombre: 'Cargo nuevo', tono: 'gold', resultado: 'Cargo C7 pendiente en el estado de cuenta de M3-13, visible en la app y en la web.', pasos: [
        { de: 'admin', titulo: 'Crea el cargo', texto: 'En «Contabilidad › Libro de cargos» pulsa «Nuevo cargo», elige la unidad M3-13, el concepto y el monto.',
          regla: 'Solo unidades reservadas o vendidas. Concepto de 3 a 80 caracteres. Monto mayor que 0 y hasta US$ 100.000.',
          pantalla: () => P.web({ grupo: 'Finanzas', modulo: 'Contabilidad', cuerpo: P.titulo('Nuevo cargo') + P.campo('Unidad', 'M3-13 · María Delgado') + P.campo('Concepto', 'Reparación de cerco perimetral', { foco: true }) + P.campo('Monto', 'US$ 240,00') + P.btn('Crear cargo', { primario: true, foco: true }) }) },
        { de: 'admin', a: 'servidor', art: 'cargo', titulo: 'El servidor valida', texto: 'Comprueba que la unidad tenga propietario y numera el cargo.',
          pantalla: () => P.consola({ lineas: [['ok', 'Contabilidad (E)'], ['ok', 'M3-13 vendida · propietaria María Delgado'], ['ok', 'Monto 240,00 dentro del rango'], ['info', 'Número asignado: <b>C7</b>']] }) },
        { de: 'servidor', a: 'base', art: 'cargo', titulo: 'Se guarda en el libro de cargos', texto: 'Queda «Pendiente» en el estado de cuenta de la unidad.',
          pantalla: () => P.base({ tabla: 'comercial.cargos', cols: ['Id', 'Unidad', 'Concepto', 'Monto', 'Estado'], filas: [['F77', 'M3-13', 'Agua potable', '58,50', P.pill('Pendiente', 'gold')], ['C7', 'M3-13', 'Reparación de cerco', '240,00', P.pill('Pendiente', 'gold')]] }) },
        { de: 'servidor', a: 'push', art: 'notificacion', titulo: 'Notificación «Nuevo cargo»', texto: 'Se envía a los teléfonos de la propietaria de la unidad.',
          pantalla: () => P.consola({ titulo: 'Servicio push', lineas: [['info', 'usuario:m.delgado'], ['ok', 'Entregado']] }) },
        { de: 'push', a: 'prop_app', art: 'notificacion', titulo: 'María lo ve en «Mi cuenta»', texto: 'Puede pagarlo declarándolo con el flujo de pago.', ve: 'prop_app',
          pantalla: () => P.app({ tab: 'cuenta', titulo: 'Mi cuenta', noti: P.noti('Southwinds Residentes', 'Nuevo cargo', 'Reparación de cerco perimetral · US$ 240'), cuerpo: P.seccion('Cargos por pagar') + P.fila('Reparación de cerco perimetral', 'C7', P.pill('US$ 240', 'gold'), { foco: true, nuevo: true }) + P.fila('Agua potable', 'F77', P.pill('US$ 58,50')) }) }
      ] },
      { id: 'doble', nombre: 'Cobro ya declarado', tono: 'bad', resultado: 'No hay cobro duplicado: el cargo se valida una sola vez, desde «App de residentes».', pasos: [
        { de: 'prop_app', a: 'servidor', art: 'declaracion', titulo: 'María ya declaró el cargo', texto: 'Desde la app declaró el pago del cargo de agua (US$ 58,50) con su comprobante.',
          pantalla: () => P.app({ tab: 'cuenta', titulo: 'Mi cuenta', cuerpo: P.fila('Agua potable', 'F77 · Transferencia', P.pill('En revisión', 'gold'), { foco: true }) }) },
        { de: 'servidor', a: 'base', art: 'declaracion', titulo: 'El cargo queda en revisión', texto: 'El cargo F77 se marca con un pago declarado pendiente.',
          pantalla: () => P.base({ tabla: 'comercial.cargos', cols: ['Id', 'Concepto', 'Monto', 'Estado'], filas: [['F77', 'Agua potable', '58,50', P.pill('En revisión', 'gold')]] }) },
        { de: 'admin', a: 'servidor', art: 'cobro', titulo: 'Contabilidad intenta cobrarlo en caja', texto: 'En el libro de cargos pulsa «Registrar pago» sobre F77.', ve: 'admin',
          pantalla: () => P.web({ grupo: 'Finanzas', modulo: 'Contabilidad', cuerpo: P.titulo('Libro de cargos') + P.fila('F77 · Agua potable · M3-13', 'US$ 58,50', P.pill('En revisión', 'gold'), { foco: true }) + P.btn('Ver en la app', { foco: true }) }) },
        { de: 'servidor', a: 'admin', art: 'alerta', titulo: 'El servidor lo impide', texto: 'Responde que el cargo ya tiene un pago en revisión y remite a «App de residentes» para validarlo allí.',
          regla: 'Un cargo con pago declarado no se cobra dos veces.', ve: 'admin',
          pantalla: () => P.web({ grupo: 'Finanzas', modulo: 'Contabilidad', cuerpo: P.fila('F77 · Agua potable · M3-13', 'US$ 58,50', P.pill('En revisión', 'gold')) + P.alerta('bad', 'Este cargo ya tiene un pago declarado por la propietaria. Valídelo en <b>App de residentes</b>.'), toast: P.toast('Cobro rechazado: pago en revisión', 'bad') }) }
      ] }
    ] });
})();
