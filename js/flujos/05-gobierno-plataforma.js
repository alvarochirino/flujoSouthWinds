/* =====================================================================
 * Grupo 5 · Gobierno de la plataforma: acceso, usuarios, imágenes y notificaciones
 * Procesos del manual: A1, A3, B1, B2, B3, B12, B13 · mensajes de seguridad
 * ===================================================================== */
(() => {
  const P = SW.P;
  const G = 'Gobierno de la plataforma';

  // ---------------- 15. Ingreso seguro ----------------
  const ingIni = { de: 'operativo', a: 'servidor', art: 'credenciales', titulo: 'Escribe correo y contraseña', texto: 'En la pantalla de acceso escribe su correo y su contraseña y pulsa «Ingresar».',
    pantalla: () => P.web({ rol: 'operativo', grupo: '', modulo: 'Acceso', cuerpo: `<div class="web-login"><img src="img/logo-southwinds.png" alt="Southwinds"><b>Plataforma de gestión</b>${P.campo('Correo', 'operaciones@atlasocoro.com')}${P.campo('Contraseña', '••••••••', { foco: true })}${P.btn('Ingresar', { primario: true, foco: true })}</div>` }) };
  SW.flujo({ id: 'ingreso', grupo: G, titulo: 'Ingreso seguro a la plataforma', canales: ['web', 'app'],
    resumen: 'Cada usuario entra con su correo y contraseña; el servidor emite una sesión segura y muestra solo los módulos de su perfil. Los intentos fallidos repetidos bloquean la cuenta.',
    actores: ['operativo', 'servidor', 'base'],
    variantes: [
      { id: 'ok', nombre: 'Ingreso correcto', tono: 'ok', resultado: 'Entra a su Portal con los módulos de su perfil; la sesión dura 8 horas en la web (30 días en la app).', pasos: [ingIni,
        { de: 'servidor', a: 'base', art: 'consulta', titulo: 'Verifica la contraseña', texto: 'Compara la contraseña con su versión cifrada; nunca se guarda en texto plano.',
          pantalla: () => P.consola({ lineas: [['info', 'Usuario operaciones@atlasocoro.com'], ['ok', 'Cuenta activa · sin bloqueo'], ['ok', 'bcrypt: contraseña correcta'], ['info', 'Sesión jti 7c1e… · 8 h'], ['info', 'Auditoría: «ingresar» · IP 190.129.…']] }) },
        { de: 'servidor', a: 'operativo', art: 'sesion', titulo: 'Entra con los módulos de su perfil', texto: 'El menú lateral muestra solo lo que su perfil puede ver; Comercialización y Alquileres aparecen en consulta.',
          regla: 'Cerrar sesión revoca el token en el servidor. Cambiar la contraseña, el perfil o desactivar al usuario cierra todas sus sesiones.', ve: 'operativo',
          pantalla: () => P.web({ rol: 'operativo', grupo: 'Dirección', modulo: 'Portal de módulos', cuerpo: P.titulo('Hola, Coordinación de Obra', 'Administrador operativo') + `<div class="tarjetas">${['Visor GEOHABITAT', 'Gestión de obras', 'POA 2027', 'Energía solar', 'Agua', 'MRV de carbono'].map((t, i) => `<span class="${i === 0 ? 'foco' : ''}">${t}</span>`).join('')}</div>` }) }
      ] },
      { id: 'bloqueo', nombre: 'Cinco intentos fallidos', tono: 'bad', resultado: 'Cuenta bloqueada 15 minutos; el Administrador general puede desbloquearla desde «Usuarios y permisos».', pasos: [ingIni,
        { de: 'servidor', a: 'base', art: 'alerta', titulo: 'Contraseña incorrecta, otra vez', texto: 'Cada intento fallido suma al contador y queda en la auditoría.',
          pantalla: () => P.consola({ lineas: [['bad', 'Intento 1 · contraseña incorrecta'], ['bad', 'Intento 2'], ['bad', 'Intento 3'], ['bad', 'Intento 4'], ['bad', 'Intento 5 → <b>bloqueo 15 min</b>'], ['info', 'Auditoría: «ingreso_fallido» × 5']] }) },
        { de: 'servidor', a: 'operativo', art: 'alerta', titulo: 'La cuenta queda bloqueada', texto: 'La pantalla explica cuándo podrá intentar de nuevo.',
          regla: '5 intentos fallidos → bloqueo de 15 minutos. También se limita por conexión.', ve: 'operativo',
          pantalla: () => P.web({ rol: 'operativo', grupo: '', modulo: 'Acceso', cuerpo: `<div class="web-login"><img src="img/logo-southwinds.png" alt="Southwinds">${P.alerta('bad', 'Demasiados intentos fallidos. Intente de nuevo en 15 minutos.')}${P.btn('Ingresar', { primario: true })}</div>` }) }
      ] }
    ] });

  // ---------------- 16. Usuarios, permisos y auditoría ----------------
  SW.flujo({ id: 'usuarios', grupo: G, titulo: 'Desactivar un usuario y auditar', canales: ['web'],
    resumen: 'El Administrador general quita el acceso a un usuario: sus sesiones se cierran al instante en todos sus equipos y la acción queda en la auditoría.',
    actores: ['admin', 'servidor', 'base', 'tecnico'],
    resultado: 'Usuario inactivo, sin sesiones abiertas, y el evento registrado con fecha, usuario e IP.',
    pasos: [
      { de: 'admin', titulo: 'Elige el usuario', texto: 'En «Usuarios y permisos › Usuarios» busca al consultor que terminó su contrato.',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'Usuarios y permisos', cuerpo: P.titulo('Usuarios', '5 activos') + P.fila('Consultoría técnica ARQPLAN', 'tecnico@arqplan.com · Consultor técnico', P.pill('Activo', 'ok'), { foco: true, icono: 'regla' }) + P.fila('Comité de inversión', 'inversion@atlasocoro.com · Inversor', P.pill('Activo', 'ok')) + `<div class="prow">${P.btn('Editar')}${P.btn('Desactivar', { peligro: true, foco: true })}</div>` }) },
      { de: 'admin', a: 'servidor', art: 'usuario', titulo: 'Desactiva y confirma', texto: 'Pulsa «Desactivar» y confirma.',
        regla: 'Siempre debe quedar al menos un Administrador general activo, y nadie puede desactivarse a sí mismo.',
        pantalla: () => P.consola({ lineas: [['ok', 'Capacidad «usuarios»'], ['ok', 'No es el último admin · no es uno mismo'], ['info', 'tecnico@arqplan.com → <b>Inactivo</b>'], ['info', 'Sesiones revocadas: 2']] }) },
      { de: 'servidor', a: 'tecnico', art: 'alerta', titulo: 'Sus sesiones se cierran', texto: 'En su próxima acción la plataforma le pide ingresar de nuevo, y ya no puede.', ve: 'tecnico',
        pantalla: () => P.web({ rol: 'tecnico', grupo: '', modulo: 'Acceso', cuerpo: `<div class="web-login"><img src="img/logo-southwinds.png" alt="Southwinds">${P.alerta('bad', 'La cuenta está desactivada. Contacte al Administrador general.')}</div>` }) },
      { de: 'servidor', a: 'base', art: 'auditoria', titulo: 'Queda en la auditoría', texto: 'La pestaña «Auditoría» filtra por usuario, acción o entidad.', ve: 'admin',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'Usuarios y permisos', cuerpo: P.titulo('Auditoría') + P.tabla(['Fecha', 'Usuario', 'Acción', 'Entidad'], [['22-12 15:41', 'admin@atlasocoro.com', 'actualizar', 'usuarios · tecnico@…'], ['22-12 15:38', 'operaciones@…', 'informe_avance', 'obras · O4'], ['22-12 15:30', 'm.delgado@…', 'declarar_pago', 'pagos · P-119']], 0) }) }
    ] });

  // ---------------- 17. Imágenes del sistema ----------------
  SW.flujo({ id: 'imagenes', grupo: G, titulo: 'Cargar las imágenes del sistema', canales: ['web'],
    resumen: 'Las fotos se ordenan en el data room de Drive con su convención de nombres y el Administrador general las sube en bloque: cada una se ubica sola en la pantalla de acceso, el catálogo o la obra que le corresponde.',
    actores: ['drive', 'admin', 'servidor', 'base'],
    resultado: 'Fotos reales en el acceso, el Resumen, el catálogo de modelos y las fichas de obra.',
    pasos: [
      { de: 'drive', a: 'admin', art: 'foto', titulo: 'Descarga la carpeta del proyecto', texto: 'En «9_DATA ROOM IMAGENES ATLAS › PE_Paraiso Escondido» descarga el ZIP con las fotos nombradas.',
        regla: 'Nombre: PROYECTO_CÓDIGO_NN_descripción.jpg · por ejemplo PE_MOD-VILLA_01_fachada.jpg', ve: 'drive',
        pantalla: () => P.ext({ icono: 'carpeta', titulo: 'PE_Paraiso Escondido', sub: 'Google Drive', cuerpo: P.fila('PE_ACCESO_01_vista-aerea.jpg', '01_Portada y acceso', P.pill('2400 px')) + P.fila('PE_MOD-VILLA_01_fachada.jpg', '02_Modelos de vivienda', P.pill('3300 px'), { foco: true }) + P.fila('PE_OBRA-O4_2026-12-20_red.jpg', '04_Obras y avance', P.pill('1490 px', 'gold')) }) },
      { de: 'admin', a: 'servidor', art: 'foto', titulo: 'Sube todas de una vez', texto: 'En «Dirección › Imágenes del sistema» pulsa «Seleccionar fotos» y marca todas.',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'Imágenes del sistema', cuerpo: P.titulo('Imágenes del sistema', 'Paraíso Escondido') + P.btn('Seleccionar fotos', { primario: true, foco: true, icono: 'imagen' }) }) },
      { de: 'servidor', a: 'base', art: 'foto', titulo: 'Ubica cada foto por su nombre', texto: 'Lee el código del nombre, revisa formato, peso y resolución, y guarda la foto en su espacio.',
        regla: 'JPG, PNG o WebP · hasta 20 MB · aviso si mide menos de 1600 px · máximo 8 por espacio.',
        pantalla: () => P.consola({ lineas: [['ok', 'PE_ACCESO_01 → acceso'], ['ok', 'PE_MOD-VILLA_01 → mod-villa'], ['warn', 'PE_OBRA-O4 → obra-O4 · 1490 px: poco nítida'], ['info', 'Espacio mod-villa: 1 de 8']] }) },
      { de: 'base', a: 'admin', art: 'foto', titulo: 'Las fotos aparecen en el sistema', texto: 'La tabla muestra Cargada, Revisar o Error. La foto de acceso ya se ve en el login para todos.', ve: 'admin',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'Imágenes del sistema', cuerpo: P.fila('PE_ACCESO_01_vista-aerea.jpg', 'Pantalla de acceso', P.pill('Cargada', 'ok')) + P.fila('PE_MOD-VILLA_01_fachada.jpg', 'Catálogo · Mi unidad', P.pill('Cargada', 'ok'), { foco: true }) + P.fila('PE_OBRA-O4_2026-12-20_red.jpg', 'Ficha de obra O4', P.pill('Revisar', 'gold')), toast: P.toast('3 fotos procesadas') }) }
    ] });

  // ---------------- 18. Diagnóstico de notificaciones ----------------
  SW.flujo({ id: 'push', grupo: G, titulo: 'Diagnóstico de notificaciones push', canales: ['web', 'app'],
    resumen: 'La administración comprueba que las notificaciones lleguen: envía una prueba a un teléfono y, un minuto después, la plataforma lee el recibo de entrega de Firebase o Apple.',
    actores: ['admin', 'servidor', 'push', 'prop_app'],
    resultado: 'Credenciales «verificadas»: los avisos, pagos y servicios llegan a los teléfonos.',
    pasos: [
      { de: 'admin', titulo: 'Revisa el estado del envío', texto: 'En «App de residentes › Notificaciones» ve el servicio, las credenciales, enviados, entregados y fallidos.',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.titulo('Notificaciones') + P.kpis([['Servicio', 'Expo', 'Firebase · APNs'], ['Enviados', '128', ''], ['Fallidos', '0', '', 'ok']]) + P.fila('María Delgado · M3-13', 'Android · registrado 14-12', P.btn('Probar', { foco: true })) }) },
      { de: 'admin', a: 'servidor', art: 'prueba', titulo: 'Envía una prueba', texto: 'Pulsa «Probar» en el teléfono de María.',
        pantalla: () => P.consola({ titulo: 'Servicio push', lineas: [['info', 'Prueba → 1 token Expo'], ['ok', 'Ticket aceptado']] }) },
      { de: 'servidor', a: 'push', art: 'notificacion', titulo: 'Expo la entrega por Firebase', texto: 'Expo la pasa a Firebase Cloud Messaging (Android) o a APNs (iPhone).',
        pantalla: () => P.consola({ titulo: 'Expo Push', lineas: [['info', 'FCM v1 · bz.southwinds.residentes'], ['ok', 'Entregado a Firebase']] }) },
      { de: 'push', a: 'prop_app', art: 'notificacion', titulo: 'Llega al teléfono', texto: 'María ve la notificación de prueba.', ve: 'prop_app',
        pantalla: () => P.app({ tab: 'inicio', titulo: 'Hola, María', noti: P.noti('Southwinds Residentes', 'Notificación de prueba', 'Las notificaciones funcionan correctamente.'), cuerpo: P.kpis([['Plan', '32 / 120', 'cuotas'], ['Próxima cuota', 'US$ 1.282,36', '20-01-2027']]) }) },
      { de: 'push', a: 'servidor', art: 'entrega', titulo: 'Recibo de entrega', texto: 'A los 60 segundos el servidor consulta el recibo; si Firebase rechazara las credenciales, la pantalla mostraría el error y su solución.',
        regla: 'Los teléfonos donde se desinstaló la app (DeviceNotRegistered) se quitan solos de la lista.', ve: 'admin',
        pantalla: () => P.web({ grupo: 'Dirección', modulo: 'App de residentes', cuerpo: P.kpis([['Credenciales', 'Verificadas', 'recibo de entrega OK', 'ok'], ['Entregados', '129', '']]) + P.alerta('ok', 'Último envío entregado por Firebase hace 1 minuto.') }) }
    ] });
})();
