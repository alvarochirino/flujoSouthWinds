/* =====================================================================
 * Actores y artefactos de Southwinds
 * ---------------------------------------------------------------------
 * ACTORES: personas, sistemas y terceros que participan en los procesos.
 *   tipo  : 'persona' (usa la plataforma) · 'sistema' (Atlas Ocoro) · 'externo' (fuera de la plataforma)
 *   canal : 'app' (App Southwinds Residentes) · 'web' (plataforma web) · 'ambos' · '' (no aplica)
 *   corto : nombre que se muestra en pantallas angostas
 * Cada flujo declara qué actores usa: solo esos aparecen en escena.
 * ===================================================================== */
SW.ACTORES = {
  // --- Personas dentro del software ---
  prop_app:  { nombre: 'María Delgado', corto: 'Propietaria', rol: 'Propietaria · App Residentes', tipo: 'persona', canal: 'app', icono: 'persona', ini: 'MD', color: 'var(--d2)', insignia: 'Propietario', cls: 'rb-prop' },
  prop_web:  { nombre: 'María Delgado', corto: 'Propietaria', rol: 'Propietaria · Mi propiedad (web)', tipo: 'persona', canal: 'web', icono: 'persona', ini: 'MD', color: 'var(--d2)', insignia: 'Propietario', cls: 'rb-prop' },
  prop_nuevo:{ nombre: 'Ana Gutiérrez', corto: 'Nueva propietaria', rol: 'Compradora del lote M1-09', tipo: 'persona', canal: 'app', icono: 'persona', ini: 'AG', color: 'var(--d2)', insignia: 'Propietario', cls: 'rb-prop' },
  propietarios:{ nombre: 'Propietarios', corto: 'Propietarios', rol: 'Todos los del desarrollo', tipo: 'persona', canal: 'ambos', icono: 'persona', ini: '84', color: 'var(--d2)', insignia: 'Propietario', cls: 'rb-prop', multiple: true },
  admin:     { nombre: 'Álvaro Chirino', corto: 'Adm. general', rol: 'Administrador general', tipo: 'persona', canal: 'web', icono: 'directivo', ini: 'AC', color: '#002E6D', insignia: 'Admin', cls: 'rb-admin' },
  operativo: { nombre: 'Coordinación de Obra', corto: 'Adm. operativo', rol: 'Administrador operativo', tipo: 'persona', canal: 'web', icono: 'casco', ini: 'AO', color: '#3C6799', insignia: 'Operativo', cls: 'rb-op' },
  operativo2:{ nombre: 'Supervisión técnica', corto: 'Supervisor', rol: 'Segundo usuario (doble revisión)', tipo: 'persona', canal: 'web', icono: 'verificador', ini: 'ST', color: '#3C6799', insignia: 'Operativo', cls: 'rb-op' },
  tecnico:   { nombre: 'Consultoría ARQPLAN', corto: 'Consultor', rol: 'Consultor técnico · análisis urbano', tipo: 'persona', canal: 'web', icono: 'regla', ini: 'CT', color: '#9C6A12', insignia: 'Técnico', cls: 'rb-tec' },
  inversor:  { nombre: 'Comité de inversión', corto: 'Inversor', rol: 'Inversor · banco (solo lectura)', tipo: 'persona', canal: 'web', icono: 'maletin', ini: 'IB', color: '#007900', insignia: 'Inversor', cls: 'rb-inv' },
  // --- Personas fuera del software ---
  prospecto: { nombre: 'Ana Gutiérrez', corto: 'Prospecto', rol: 'Prospecto interesado en un lote', tipo: 'externo', canal: '', icono: 'persona', ini: 'AG', color: '#566178' },
  huesped:   { nombre: 'Huésped', corto: 'Huésped', rol: 'Reserva por Booking.com', tipo: 'externo', canal: '', icono: 'maleta', ini: 'HR', color: '#566178' },
  verificador:{ nombre: 'Verificador MRV', corto: 'Verificador', rol: 'Tercero independiente', tipo: 'externo', canal: '', icono: 'verificador', ini: 'VI', color: '#566178' },
  // --- Plataforma Atlas Ocoro ---
  servidor:  { nombre: 'Servidor Atlas Ocoro', corto: 'Servidor', rol: 'API · permisos · reglas de negocio', tipo: 'sistema', canal: '', icono: 'servidor', color: 'var(--navy)' },
  base:      { nombre: 'Base de datos', corto: 'Base', rol: 'PostgreSQL · auditoría', tipo: 'sistema', canal: '', icono: 'base', color: 'var(--navy)' },
  tiemporeal:{ nombre: 'Tiempo real', corto: 'Tiempo real', rol: 'Eventos a la web al instante', tipo: 'sistema', canal: '', icono: 'evento', color: 'var(--navy)' },
  push:      { nombre: 'Notificaciones push', corto: 'Push', rol: 'Expo → Firebase · APNs', tipo: 'sistema', canal: '', icono: 'campana', color: 'var(--navy)' },
  // --- Terceros ---
  banco:     { nombre: 'Banco del propietario', corto: 'Banco', rol: 'Zelle · Wire · Transferencia · PayPal', tipo: 'externo', canal: '', icono: 'banco', color: '#566178' },
  canales:   { nombre: 'Canales de venta', corto: 'Canales', rol: 'Booking · Airbnb · Expedia · Trivago · Google · Web', tipo: 'externo', canal: '', icono: 'globo', color: '#566178' },
  mensajeria:{ nombre: 'SMS y correo', corto: 'SMS/correo', rol: 'Confirmaciones automáticas', tipo: 'externo', canal: '', icono: 'sobre', color: '#566178' },
  drive:     { nombre: 'Data room en Drive', corto: 'Drive', rol: '9_DATA ROOM IMAGENES ATLAS', tipo: 'externo', canal: '', icono: 'carpeta', color: '#566178' }
};

/* ARTEFACTOS: lo que viaja de un actor a otro en cada paso. tono: color del chip. */
SW.ARTEFACTOS = {
  credenciales: { nombre: 'Correo y contraseña', icono: 'llave', tono: 'navy' },
  sesion:       { nombre: 'Sesión segura (token)', icono: 'escudo', tono: 'navy' },
  transferencia:{ nombre: 'Transferencia US$', icono: 'monedas', tono: 'gold' },
  comprobante:  { nombre: 'Comprobante', icono: 'comprobante', tono: 'gold' },
  declaracion:  { nombre: 'Pago declarado', icono: 'cargo', tono: 'gold' },
  recibo:       { nombre: 'Recibo PDF', icono: 'recibo', tono: 'ok' },
  rechazo:      { nombre: 'Rechazo + motivo', icono: 'cruz', tono: 'bad' },
  notificacion: { nombre: 'Notificación', icono: 'campana', tono: 'info' },
  evento:       { nombre: 'Evento en vivo', icono: 'evento', tono: 'info' },
  cargo:        { nombre: 'Cargo', icono: 'cargo', tono: 'gold' },
  cobro:        { nombre: 'Cobro registrado', icono: 'monedas', tono: 'ok' },
  aviso:        { nombre: 'Aviso', icono: 'aviso', tono: 'info' },
  lectura:      { nombre: 'Leído', icono: 'ojo', tono: 'ok' },
  solicitud:    { nombre: 'Solicitud de servicio', icono: 'herramienta', tono: 'gold' },
  programacion: { nombre: 'Servicio programado', icono: 'calendario', tono: 'info' },
  completado:   { nombre: 'Servicio completado', icono: 'check', tono: 'ok' },
  reserva:      { nombre: 'Reserva', icono: 'calendario', tono: 'gold' },
  bloqueo:      { nombre: 'Fechas bloqueadas', icono: 'calendario', tono: 'navy' },
  liquidacion:  { nombre: 'Liquidación', icono: 'monedas', tono: 'ok' },
  visita:       { nombre: 'Visita agendada', icono: 'calendario', tono: 'gold' },
  confirmacion: { nombre: 'Confirmación', icono: 'sobre', tono: 'info' },
  venta:        { nombre: 'Reserva / venta', icono: 'lote', tono: 'gold' },
  usuario:      { nombre: 'Usuario propietario', icono: 'usuario_mas', tono: 'navy' },
  enlace:       { nombre: 'Enlace de la app', icono: 'telefono', tono: 'info' },
  dispositivo:  { nombre: 'Teléfono registrado', icono: 'telefono', tono: 'navy' },
  obra:         { nombre: 'Obra nueva', icono: 'grua', tono: 'gold' },
  documento:    { nombre: 'Documento + SHA-256', icono: 'comprobante', tono: 'navy' },
  informe:      { nombre: 'Informe de avance', icono: 'portapapeles', tono: 'gold' },
  alerta:       { nombre: 'Alerta', icono: 'alerta', tono: 'bad' },
  movimiento:   { nombre: 'Movimiento POA', icono: 'monedas', tono: 'gold' },
  evidencia:    { nombre: 'Evidencia MRV', icono: 'hoja', tono: 'ok' },
  reporte:      { nombre: 'Reporte de reducción', icono: 'grafico', tono: 'ok' },
  predio:       { nombre: 'Datos del predio', icono: 'regla', tono: 'gold' },
  verificacion: { nombre: 'Verificación normativa', icono: 'check', tono: 'ok' },
  paquete:      { nombre: 'Paquete data room', icono: 'paquete', tono: 'gold' },
  consulta:     { nombre: 'Consulta', icono: 'lupa', tono: 'navy' },
  exportacion:  { nombre: 'CSV / JSON', icono: 'descarga', tono: 'ok' },
  foto:         { nombre: 'Fotos', icono: 'imagen', tono: 'gold' },
  prueba:       { nombre: 'Notificación de prueba', icono: 'campana', tono: 'info' },
  entrega:      { nombre: 'Recibo de entrega', icono: 'check', tono: 'ok' },
  auditoria:    { nombre: 'Registro de auditoría', icono: 'escudo', tono: 'navy' }
};
