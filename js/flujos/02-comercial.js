/* =====================================================================
 * Grupo 2 · Comercial: visitas, ventas, alta de propietarios y alquiler vacacional
 * Procesos del manual: B4, B5, B6, B1 · 10.5 · G1, G2 · F4/G8 (alquiler)
 * ===================================================================== */
(() => {
  const P = SW.P;
  const G = 'Comercial';

  // ---------------- 5. Visita de un prospecto ----------------
  SW.flujo({ id: 'visita', grupo: G, titulo: 'Visita de un prospecto', canales: ['web'],
    resumen: 'Una interesada pide conocer un lote. La administración agenda la visita con su vendedor, el sistema le confirma por SMS y correo y, tras la visita, el estado registra el resultado.',
    actores: ['prospecto', 'admin', 'servidor', 'mensajeria'],
    resultado: 'Visita registrada como «Reservó»: el lote M1-09 pasa al flujo de venta.',
    pasos: [
      { de: 'prospecto', a: 'admin', art: 'consulta', titulo: 'Ana pregunta por un lote', texto: 'Escribe por la web Atlas interesada en el lote M1-09 de Paraíso Escondido (300 m², US$ 9.000).', ve: 'admin',
        pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Comercialización', cuerpo: P.titulo('Plano de lotes', 'Paraíso Escondido') + `<div class="plano">${Array.from({ length: 28 }, (_, i) => `<i class="${i === 8 ? 'disp foco' : [1, 4, 9, 13, 17, 22].includes(i) ? 'res' : [0, 2, 3, 5, 10, 11, 14, 18, 20, 23, 25].includes(i) ? 'vend' : i === 6 ? 'mora' : 'disp'}"></i>`).join('')}</div>` + P.fila('M1-09 · Lote', '300 m² · Sandra Flores', P.pill('Disponible', 'ok'), { foco: true }) }) },
      { de: 'admin', a: 'servidor', art: 'visita', titulo: 'Agenda la visita', texto: 'En «Agenda de visitas» completa nombre, correo, WhatsApp, fecha, hora, lote de interés y vendedor.',
        pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Comercialización', cuerpo: P.titulo('Agendar visita') + P.campo('Prospecto', 'Ana Gutiérrez') + P.campo('Fecha y hora', '28-12-2026 · 09:00', { foco: true }) + P.campo('Lote de interés', 'M1-09') + P.campo('Vendedor', 'Sandra Flores') + P.btn('Agendar', { primario: true, foco: true }) }) },
      { de: 'servidor', a: 'mensajeria', art: 'confirmacion', titulo: 'Confirmación automática', texto: 'La visita queda «Agendada» y se envía la confirmación por SMS y correo.',
        pantalla: () => P.consola({ lineas: [['info', 'Visita V13 → <b>Agendada</b>'], ['ok', 'SMS +501 ··· enviado'], ['ok', 'Correo ana.guti.rrez@… enviado']] }) },
      { de: 'mensajeria', a: 'prospecto', art: 'confirmacion', titulo: 'Ana recibe la cita', texto: 'Con fecha, hora, punto de encuentro y nombre del vendedor.', ve: 'prospecto',
        pantalla: () => P.ext({ icono: 'sobre', titulo: 'SMS de Southwinds', cuerpo: `<div class="sms">Hola Ana, su visita al lote M1-09 de Paraíso Escondido quedó agendada el lunes 28-12 a las 09:00 con Sandra Flores. Responda C para confirmar.</div>` }) },
      { de: 'admin', titulo: 'Registra el resultado', texto: 'Después de la visita cambia el estado: Realizada, No asistió o Reservó. Ana decide reservar.',
        pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Comercialización', cuerpo: P.titulo('Agenda de visitas') + P.fila('Ana Gutiérrez · M1-09', '28-12 09:00 · Sandra Flores', P.pill('Reservó', 'ok'), { foco: true }) + P.fila('Ana Rojas · M2-07', '30-12 15:00 · Luis Pedrazas', P.pill('Agendada', 'gold')), toast: P.toast('Estado actualizado: Reservó') }) }
    ] });

  // ---------------- 6. Venta y acceso de una propietaria nueva ----------------
  SW.flujo({ id: 'venta', grupo: G, titulo: 'Venta y acceso de una propietaria nueva', canales: ['web', 'app'],
    resumen: 'La administración reserva el lote, crea el usuario propietario y le envía el enlace de la app. Ella instala la app, ingresa y su teléfono queda listo para recibir avisos.',
    actores: ['admin', 'servidor', 'base', 'prop_nuevo', 'push'],
    resultado: 'Ana Gutiérrez entra a la app con su lote M1-09 y su teléfono aparece en «Notificaciones».',
    pasos: [
      { de: 'admin', a: 'servidor', art: 'venta', titulo: 'Reserva el lote en el plano', texto: 'En «Comercialización › Plano de lotes» abre M1-09, pulsa «Reservar», escribe la compradora y elige crédito.',
        regla: 'Lote a crédito: 24 % anual, 60 cuotas, sin inicial, 20 % de impuesto prorrateado → cuota de US$ 288,91.',
        pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Comercialización', cuerpo: P.titulo('Reservar M1-09', 'Lote · 300 m² · US$ 9.000') + P.campo('Compradora', 'Ana Gutiérrez') + P.campo('Modalidad', 'Crédito · 60 cuotas de US$ 288,91', { foco: true }) + P.btn('Guardar reserva', { primario: true, foco: true }) }) },
      { de: 'servidor', a: 'base', art: 'venta', titulo: 'El lote cambia de estado', texto: 'Pasa de Disponible a Reservado, con compradora y modalidad. Queda auditado.',
        otro: 'El lote se pinta dorado en el plano y en el catálogo.',
        pantalla: () => P.base({ tabla: 'comercial.unidades', cols: ['Lote', 'Estado', 'Propietaria', 'Modalidad'], filas: [['M1-08', P.pill('Vendido', 'navy'), 'Rosa Paz', 'contado'], ['M1-09', P.pill('Reservado', 'gold'), 'Ana Gutiérrez', 'crédito']] }) },
      { de: 'admin', a: 'servidor', art: 'usuario', titulo: 'Crea su usuario propietario', texto: 'En «Usuarios y permisos» pulsa «Nuevo usuario», perfil Propietario, desarrollo Paraíso Escondido y unidad M1-09, con contraseña inicial.',
        regla: 'Solo se asigna una unidad reservada o vendida: si estuviera disponible, el alta se rechaza.',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'Usuarios y permisos', cuerpo: P.titulo('Nuevo usuario') + P.campo('Nombre', 'Ana Gutiérrez') + P.campo('Perfil', 'Propietario') + P.campo('Unidad', 'M1-09 · Reservado', { foco: true }) + P.campo('Contraseña inicial', '•••••••••••') + P.btn('Crear usuario', { primario: true, foco: true }) }) },
      { de: 'servidor', a: 'base', art: 'usuario', titulo: 'Usuario activo', texto: 'La contraseña se guarda cifrada (bcrypt). La auditoría registra quién la creó.',
        pantalla: () => P.consola({ lineas: [['ok', 'Capacidad «usuarios» · Adm. general'], ['ok', 'M1-09 reservada → se puede asignar'], ['ok', 'Contraseña: 11 caracteres, letras y números'], ['info', 'bcrypt (costo 12) guardado'], ['info', 'Auditoría: «crear usuario»']] }) },
      { de: 'admin', a: 'prop_nuevo', art: 'enlace', titulo: 'Le envía acceso y enlace de la app', texto: 'Por un canal seguro (correo o WhatsApp) le entrega el correo, la contraseña inicial y el enlace de descarga.', ve: 'prop_nuevo',
        pantalla: () => P.ext({ icono: 'telefono', titulo: 'Southwinds Residentes', sub: 'Descarga · Android', cuerpo: `<div class="qr">${Array.from({ length: 49 }, (_, i) => `<i class="${(i * 7 + (i % 5)) % 3 ? '' : 'on'}"></i>`).join('')}</div>` + P.btn('Install', { primario: true, foco: true }) }) },
      { de: 'prop_nuevo', a: 'servidor', art: 'credenciales', titulo: 'Instala la app e ingresa', texto: 'Escribe el mismo correo y contraseña de la web. La app solo deja entrar a usuarios con perfil Propietario.',
        regla: 'Sesión de 30 días guardada cifrada en el llavero del teléfono.',
        pantalla: () => P.app({ bloqueado: true, cuerpo: `<div class="app-login"><img src="img/logo-southwinds.png" alt="Southwinds"><b>Residentes</b>${P.campo('Correo', 'ana.gutierrez@correo.com')}${P.campo('Contraseña', '•••••••••••')}${P.btn('Ingresar', { primario: true, foco: true })}</div>` }) },
      { de: 'prop_nuevo', a: 'push', art: 'dispositivo', titulo: 'Permite las notificaciones', texto: 'Toca «Permitir»: su teléfono queda registrado para recibir pagos validados, servicios y avisos.',
        otro: 'El teléfono aparece en «App de residentes › Notificaciones» de la web.',
        pantalla: () => P.app({ tab: 'inicio', titulo: 'Hola, Ana', sub: 'Lote M1-09 · Paraíso Escondido', cuerpo: `<div class="permiso">${SW.icono('campana')}<b>«Southwinds Residentes» quiere enviarle notificaciones</b><div>${P.btn('No permitir')}${P.btn('Permitir', { primario: true, foco: true })}</div></div>` + P.kpis([['Plan', '0 / 60', 'cuotas'], ['Próxima cuota', 'US$ 288,91', 'vence 20-01-2027']]) }) },
      { de: 'prop_nuevo', titulo: 'Cambia su contraseña', texto: 'En «Más › Cambiar contraseña» reemplaza la contraseña inicial. Sirve igual para la web.',
        regla: '10 o más caracteres, con letras y números; las demás sesiones se cierran.',
        pantalla: () => P.app({ tab: 'mas', titulo: 'Cambiar contraseña', cuerpo: P.campo('Actual', '•••••••••••') + P.campo('Nueva', '••••••••••••••', { foco: true }) + P.campo('Repita la nueva', '••••••••••••••') + P.btn('Guardar contraseña', { primario: true, foco: true }), toast: P.toast('Contraseña actualizada') }) }
    ] });

  // ---------------- 7. Reserva de alquiler vacacional ----------------
  const alqInicio = [
    { de: 'huesped', a: 'canales', art: 'reserva', titulo: 'Un huésped reserva en Booking.com', texto: 'Elige la Villa M3-13 (pool de alquiler de María) del 18 al 21 de diciembre: 3 noches a US$ 253.',
      ve: 'canales', pantalla: () => P.ext({ icono: 'globo', titulo: 'Booking.com', sub: 'Villa M3-13 · Paraíso Escondido', cuerpo: P.fila('18 → 21 dic · 3 noches', 'Huésped: Romero · 2 adultos', P.pill('US$ 759', 'gold'), { foco: true }) + P.btn('Reservar', { primario: true, foco: true }) }) },
    { de: 'canales', a: 'admin', art: 'reserva', titulo: 'Llega a Alquileres vacacionales', texto: 'La administración la registra con «Nueva reserva»: unidad, canal, huésped, entrada y noches.', ve: 'admin',
      pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Alquileres vacacionales', cuerpo: P.titulo('Nueva reserva') + P.campo('Unidad', 'M3-13 · Villa') + P.campo('Canal', 'Booking.com · comisión 15 %') + P.campo('Entrada · noches', '18-12 · 3 noches', { foco: true }) + P.btn('Confirmar', { primario: true, foco: true }) }) },
    { de: 'admin', a: 'servidor', art: 'reserva', titulo: 'Control de sobreventa', texto: 'Antes de guardar, el sistema revisa el calendario de esa unidad en los 6 canales.',
      regla: 'Se rechaza toda reserva que se superponga con otra de la misma unidad, en cualquier canal.' }
  ];
  SW.flujo({ id: 'alquiler', grupo: G, titulo: 'Reserva de alquiler vacacional', canales: ['web', 'app'],
    resumen: 'Una reserva de un canal de venta entra a la plataforma, se controla la sobreventa, se bloquean las fechas en los 6 canales y la propietaria ve su liquidación.',
    actores: ['huesped', 'canales', 'admin', 'servidor', 'prop_app'],
    variantes: [
      { id: 'ok', nombre: 'Reserva confirmada', tono: 'ok', resultado: 'Fechas bloqueadas en los 6 canales y liquidación de US$ 461,12 para María.', pasos: [...alqInicio.slice(0, 2),
        { ...alqInicio[2], pantalla: () => P.consola({ lineas: [['info', 'M3-13 · 18 → 21 dic'], ['ok', 'R16 Carter 11 → 15: sin cruce'], ['ok', 'Sin cruces en los 6 canales'], ['info', 'Reserva R31 → <b>Confirmada</b>']] }) },
        { de: 'servidor', a: 'canales', art: 'bloqueo', titulo: 'Bloquea las fechas en todos los canales', texto: '«Sincronizar canales» envía disponibilidad y tarifas: el 18–21 queda ocupado en Booking, Airbnb, Expedia, Trivago, Google y la web Atlas.',
          ve: 'admin', pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Alquileres vacacionales', cuerpo: P.titulo('Calendario · diciembre', 'M3-13') + `<div class="cal">${Array.from({ length: 31 }, (_, i) => { const d = i + 1; const c = d >= 2 && d < 7 ? 'exp' : d >= 9 && d < 11 ? 'boo' : d >= 11 && d < 15 ? 'exp' : d >= 18 && d < 21 ? 'boo nuevo' : ''; return `<i class="${c}">${d}</i>`; }).join('')}</div>`, toast: P.toast('Reserva R31 confirmada · 6 canales sincronizados') }) },
        { de: 'servidor', a: 'prop_app', art: 'liquidacion', titulo: 'María ve su liquidación', texto: 'En «Mi alquiler» aparece la reserva con lo que le queda neto.',
          regla: 'Neto = bruto − comisión del canal − gestión 20 % − limpieza US$ 55 por reserva.', ve: 'prop_app',
          pantalla: () => P.app({ tab: 'mas', titulo: 'Mi alquiler', sub: 'Villa M3-13 · diciembre', cuerpo: P.fila('Romero · Booking.com', '18 → 21 dic · 3 noches', P.pill('nueva', 'gold'), { foco: true, nuevo: true }) + `<div class="precibo"><div><span>Bruto 3 × US$ 253</span><b>US$ 759,00</b></div><div><span>Comisión Booking 15 %</span><b>− US$ 113,85</b></div><div><span>Gestión 20 %</span><b>− US$ 129,03</b></div><div><span>Limpieza</span><b>− US$ 55,00</b></div><div class="tot"><span>Neto para María</span><b>US$ 461,12</b></div></div>` }) }
      ] },
      { id: 'sobreventa', nombre: 'Intento de sobreventa', tono: 'bad', resultado: 'La reserva no se guarda: la unidad ya está ocupada esas noches en otro canal.', pasos: [
        { ...alqInicio[0], texto: 'Elige la Villa M3-13 del 12 al 14 de diciembre en Booking.com.', pantalla: () => P.ext({ icono: 'globo', titulo: 'Booking.com', sub: 'Villa M3-13', cuerpo: P.fila('12 → 14 dic · 2 noches', 'Huésped: Romero', P.pill('US$ 506', 'gold'), { foco: true }) }) },
        { ...alqInicio[1], pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Alquileres vacacionales', cuerpo: P.titulo('Nueva reserva') + P.campo('Unidad', 'M3-13 · Villa') + P.campo('Canal', 'Booking.com') + P.campo('Entrada · noches', '12-12 · 2 noches', { foco: true }) + P.btn('Confirmar', { primario: true, foco: true }) }) },
        { ...alqInicio[2], pantalla: () => P.consola({ lineas: [['info', 'M3-13 · 12 → 14 dic'], ['bad', 'Cruce con R16 Carter · Expedia · 11 → 15 dic'], ['bad', 'Reserva rechazada: sobreventa']] }) },
        { de: 'servidor', a: 'admin', art: 'alerta', titulo: 'La administración ve el motivo', texto: 'Ofrece al huésped otra unidad del pool o fechas libres.', ve: 'admin',
          pantalla: () => P.web({ grupo: 'Comercial', modulo: 'Alquileres vacacionales', cuerpo: P.alerta('bad', 'M3-13 ya está reservada del 11 al 15 de diciembre por Expedia (R16). Elija otra unidad o fechas.') + P.fila('Unidades libres del 12 al 14', 'M2-03 · M4-06 · M5-11', P.pill('3 disponibles', 'ok')), toast: P.toast('Sobreventa evitada', 'bad') }) }
      ] }
    ] });
})();
