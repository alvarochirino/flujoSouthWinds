/* =====================================================================
 * Grupo 4 · Clima, territorio e inversión
 * Procesos del manual: C4, C5, D1, D2, E1 · respaldos climáticos (M5) y Data Room (M2)
 * ===================================================================== */
(() => {
  const P = SW.P;
  const G = 'Clima, territorio e inversión';

  // ---------------- 11. Monitoreo MRV de carbono ----------------
  SW.flujo({ id: 'mrv', grupo: G, titulo: 'Monitoreo MRV de carbono', canales: ['web'],
    resumen: 'Se registra una lectura de reducción de CO₂ con su evidencia, un verificador independiente la revisa y la reducción neta alimenta los respaldos climáticos que ve el inversor.',
    actores: ['operativo', 'servidor', 'base', 'verificador', 'inversor'],
    resultado: 'Lectura del parque solar verificada: la reducción neta entra al reporte de finanzas climáticas.',
    pasos: [
      { de: 'operativo', titulo: 'Nuevo registro de monitoreo', texto: 'En «Servicios urbanos › MRV de carbono» elige la fuente Solar, la fecha, la evidencia (lectura del medidor) y el responsable.',
        pantalla: () => P.web({ rol: 'operativo', grupo: 'Servicios urbanos', modulo: 'MRV de carbono', cuerpo: P.titulo('Nuevo registro de monitoreo') + P.campo('Fuente', 'Solar · parque FV') + P.campo('Evidencia', 'Lectura medidor bidireccional · 174 MWh (dic)', { foco: true }) + P.campo('Responsable', 'Unidad de Energía') + P.btn('Guardar', { primario: true, foco: true }) }) },
      { de: 'operativo', a: 'servidor', art: 'evidencia', titulo: 'Sube la evidencia', texto: 'La foto del medidor viaja con su huella SHA-256: no se puede alterar sin que se note.',
        pantalla: () => P.consola({ lineas: [['ok', 'Archivo 1,8 MB · imagen/jpeg'], ['info', 'SHA-256 a71c…09fe'], ['info', 'Evidencia E-22 → <b>Cargada</b>']] }) },
      { de: 'servidor', a: 'base', art: 'reporte', titulo: 'Calcula la reducción neta', texto: 'Línea base = dato × factor de emisión; reducción neta = línea base − emisiones del proyecto.',
        regla: 'Metodología CDM AMS-I.D · factor 0,55 t CO₂/MWh evitado de red: 174 MWh × 0,55 = 95,7 t de línea base.',
        pantalla: () => P.base({ tabla: 'comercial.mrv_bitacora', cols: ['Fecha', 'Fuente', 'Detalle', 'Estado'], filas: [['30-09', 'Solar', 'Medidor: 196 MWh (sep)', P.pill('Verificada', 'ok')], ['22-12', 'Solar', 'Medidor: 174 MWh · 95,7 t', P.pill('Cargada', 'gold')]] }) },
      { de: 'base', a: 'verificador', art: 'evidencia', titulo: 'El verificador revisa', texto: 'Compara la lectura con la telemetría y la huella del archivo. La marca Verificada u Observada.',
        regla: 'Estados de evidencia: Cargada → Verificada u Observada.', ve: 'verificador',
        pantalla: () => P.ext({ icono: 'verificador', titulo: 'Verificación independiente', sub: 'Evidencia E-22', cuerpo: P.fila('Lectura del medidor', 'SHA-256 a71c…09fe coincide', P.pill('Íntegra', 'ok')) + P.fila('Telemetría del inversor FV', '173,8 MWh', P.pill('±0,1 %', 'ok')) + `<div class="prow">${P.btn('Verificar', { primario: true, foco: true })}${P.btn('Observar')}</div>` }) },
      { de: 'verificador', a: 'servidor', art: 'verificacion', titulo: 'Queda verificada', texto: 'La evidencia y la reducción quedan respaldadas en la auditoría.',
        pantalla: () => P.consola({ lineas: [['ok', 'E-22 → <b>Verificada</b>'], ['info', 'Reducción neta acumulada actualizada'], ['info', 'Auditoría: «verificar_evidencia»']] }) },
      { de: 'servidor', a: 'inversor', art: 'reporte', titulo: 'El inversor ve los respaldos', texto: 'En «Finanzas climáticas y agua» la reducción verificada suma a las ventanas de financiamiento climático.', ve: 'inversor',
        pantalla: () => P.web({ rol: 'inversor', grupo: 'Clima', modulo: 'Finanzas climáticas y agua', soloLectura: true, cuerpo: P.kpis([['Reducción neta estimada', '2.479 t CO₂e/año', '8 fuentes MRV', 'ok'], ['Solar FV', '1.133 t', 'neto anual']]) + P.fila('Solar · diciembre', '174 MWh · 95,7 t CO₂ · E-22', P.pill('Verificada', 'ok'), { foco: true, icono: 'hoja' }) }) }
    ] });

  // ---------------- 12. Verificar un predio ----------------
  SW.flujo({ id: 'predio', grupo: G, titulo: 'Verificación normativa de un predio', canales: ['web'],
    resumen: 'La consultoría técnica carga las dimensiones de un proyecto y la calculadora verifica al instante FOS, FOT, alturas, permeabilidad y retiros frente a la norma Belize/Southwinds.',
    actores: ['tecnico', 'servidor'],
    resultado: 'Tabla de verificación con lo que cumple y lo que se debe ajustar antes del permiso.',
    pasos: [
      { de: 'tecnico', titulo: 'Elige el uso del predio', texto: 'En «Análisis urbano–construcción › Calculadora del predio» elige Hotelero.',
        pantalla: () => P.web({ rol: 'tecnico', grupo: 'Análisis urbano', modulo: 'Análisis urbano–construcción', cuerpo: P.titulo('Calculadora del predio') + P.campo('Uso', 'Hotelero', { foco: true }) + P.campo('Distrito', 'D5 · Hotelería') }) },
      { de: 'tecnico', a: 'servidor', art: 'predio', titulo: 'Escribe las dimensiones', texto: 'Lote, huella, superficie construida, niveles, entrepiso, permeable, separación, frente costero y retiro.',
        pantalla: () => P.web({ rol: 'tecnico', grupo: 'Análisis urbano', modulo: 'Análisis urbano–construcción', cuerpo: P.campo('Lote', '6.000 m²') + P.campo('Huella', '2.100 m²') + P.campo('Construida', '7.200 m²') + P.campo('Niveles · entrepiso', '4 · 3,4 m', { foco: true }) + P.campo('Retiro costero', '24 m') }) },
      { de: 'servidor', a: 'tecnico', art: 'verificacion', titulo: 'Verificación al instante', texto: 'Cada parámetro muestra su valor, el límite y si cumple. Los resultados se recalculan al escribir.',
        regla: 'Matriz normativa Belize/Southwinds: FOS, FOT, altura máxima, permeabilidad mínima y retiro de la línea costera.', ve: 'tecnico',
        pantalla: () => P.web({ rol: 'tecnico', grupo: 'Análisis urbano', modulo: 'Análisis urbano–construcción', cuerpo: P.tabla(['Parámetro', 'Valor', 'Límite', ''], [['FOS', '0,35', '≤ 0,40', P.pill('Cumple', 'ok')], ['FOT', '1,20', '≤ 1,20', P.pill('Cumple', 'ok')], ['Altura', '13,6 m', '≤ 12 m', P.pill('Ajustar', 'bad')], ['Permeable', '38 %', '≥ 30 %', P.pill('Cumple', 'ok')], ['Retiro costero', '24 m', '≥ 20 m', P.pill('Cumple', 'ok')]], 2) }) }
    ] });

  // ---------------- 13. Paquete del Data Room ----------------
  SW.flujo({ id: 'dataroom', grupo: G, titulo: 'Actualizar el Data Room del plan maestro', canales: ['web'],
    resumen: 'El paquete documental del plan maestro (matriz A0–A7 por distrito) se valida antes de aplicarse; al aplicarlo, todos los perfiles con acceso ven la matriz actualizada.',
    actores: ['admin', 'servidor', 'base', 'tecnico'],
    resultado: 'Matriz documental A0–A7 actualizada para todos los distritos.',
    pasos: [
      { de: 'admin', titulo: 'Importa el paquete', texto: 'En «Data Room › Importar paquete» elige el archivo southwinds-dataroom.json generado desde Drive.',
        pantalla: () => P.web({ grupo: 'Seguimiento de obra', modulo: 'Data Room', cuerpo: P.titulo('Importar paquete') + `<div class="pfoto foco">${SW.icono('paquete')}<span>southwinds-dataroom-v2.json · 184 KB</span></div>` + `<div class="prow">${P.btn('Validar', { primario: true, foco: true })}${P.btn('Aplicar a la plataforma')}</div>` }) },
      { de: 'admin', a: 'servidor', art: 'paquete', titulo: 'Valida antes de aplicar', texto: 'El sistema revisa el tipo del paquete, la versión, los distritos y los documentos.',
        regla: 'Solo se aplica un JSON con tipo «southwinds-dataroom».',
        pantalla: () => P.consola({ lineas: [['ok', 'tipo = southwinds-dataroom'], ['ok', 'versión 2 · corte 15-12-2026'], ['ok', '9 distritos · 8 paquetes'], ['warn', 'D7: A5 Licencia ambiental pendiente']] }) },
      { de: 'servidor', a: 'base', art: 'paquete', titulo: 'Aplica el paquete', texto: 'Se guarda en la colección «módulos» y se difunde a las pantallas abiertas.',
        pantalla: () => P.base({ tabla: 'operacion.modulos', cols: ['Id', 'Versión', 'Corte', 'Aplicó'], filas: [['dataroom', 'v1', '29-09-2026', 'semilla'], ['dataroom', 'v2', '15-12-2026', 'Á. Chirino']] }) },
      { de: 'base', a: 'tecnico', art: 'consulta', titulo: 'La consultoría ve la matriz', texto: 'En solo lectura, con los documentos A0–A7 de cada distrito y los pendientes resaltados.', ve: 'tecnico',
        pantalla: () => P.web({ rol: 'tecnico', grupo: 'Seguimiento de obra', modulo: 'Data Room', soloLectura: true, cuerpo: `<div class="matriz">${['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'].map(d => `<b>${d}</b>${Array.from({ length: 8 }, (_, k) => `<i class="${d === 'D7' && k === 5 ? 'pend foco' : (k + d.charCodeAt(1)) % 7 === 0 ? 'pend' : 'ok'}"></i>`).join('')}`).join('')}</div><div class="matriz-l"><span>A0 … A7</span><span>${P.pill('Completo', 'ok')} ${P.pill('Pendiente', 'gold')}</span></div>` }) }
    ] });

  // ---------------- 14. El inversor consulta y exporta ----------------
  SW.flujo({ id: 'inversor', grupo: G, titulo: 'El inversor consulta y exporta', canales: ['web'],
    resumen: 'El comité de inversión revisa el avance, las finanzas y el POA en solo lectura y descarga los archivos para su propio análisis.',
    actores: ['inversor', 'servidor', 'base'],
    resultado: 'Partidas con ejecución (CSV), movimientos (CSV) y base completa (JSON) descargados.',
    pasos: [
      { de: 'inversor', a: 'servidor', art: 'credenciales', titulo: 'Ingresa con su perfil', texto: 'Ve solo sus módulos de consulta: Portal, Resumen, visor GEOHABITAT, POA 2027, Administración financiera y Finanzas climáticas.',
        regla: 'Perfil Inversor · banco: todo en solo lectura. El servidor rechaza cualquier escritura.',
        pantalla: () => P.web({ rol: 'inversor', grupo: 'Resumen', modulo: 'Portal de módulos', soloLectura: true, cuerpo: P.titulo('Hola, Comité de inversión', 'Southwinds Integrated Development') + P.kpis([['Programa', 'US$ 1.200 M', '8 paquetes P1–P8'], ['Avance físico', '59,9 %', 'ponderado · demo'], ['POA 2027', 'US$ 7,76 M', '143 partidas']]) }) },
      { de: 'servidor', a: 'base', art: 'consulta', titulo: 'Lee las cifras de la base', texto: 'Presupuesto, comprometido, gasto ejecutado y saldo por capítulo, tramo y mes.',
        pantalla: () => P.consola({ lineas: [['ok', 'Rol inversor · lectura poa_*'], ['info', 'SELECT v_poa_ejecucion · 143 partidas'], ['bad', 'Escritura: no permitida para este perfil']] }) },
      { de: 'base', a: 'inversor', art: 'consulta', titulo: 'Revisa el POA', texto: 'La franja «Solo lectura» indica que no puede modificar nada.', ve: 'inversor',
        pantalla: () => P.web({ rol: 'inversor', grupo: 'Finanzas', modulo: 'POA 2027 · Presupuesto', soloLectura: true, cuerpo: P.kpis([['Presupuesto 2027', 'US$ 7,76 M', '143 partidas'], ['CAPEX', 'US$ 4,29 M', '', 'gold'], ['OPEX', 'US$ 3,47 M', '']]) + `<div class="curva"><svg viewBox="0 0 200 60" preserveAspectRatio="none"><polyline points="0,58 18,55 36,50 54,44 72,38 90,31 108,25 126,19 144,14 162,9 180,5 200,2" fill="none" stroke="var(--navy)" stroke-width="2"/><polyline points="0,58 18,56 36,53 54,49 72,45" fill="none" stroke="var(--gold)" stroke-width="2.5"/></svg></div>` }) },
      { de: 'servidor', a: 'inversor', art: 'exportacion', titulo: 'Exporta los archivos', texto: 'En la pestaña «Exportar» descarga partidas y movimientos en CSV y la base completa en JSON para Excel u otra herramienta.', ve: 'inversor',
        pantalla: () => P.web({ rol: 'inversor', grupo: 'Finanzas', modulo: 'POA 2027 · Exportar', soloLectura: true, cuerpo: P.fila('Partidas con ejecución', 'poa-2027-partidas.csv', P.btn('CSV', { icono: 'descarga', foco: true })) + P.fila('Movimientos', 'poa-2027-movimientos.csv', P.btn('CSV', { icono: 'descarga' })) + P.fila('Base completa', 'poa-2027.json', P.btn('JSON', { icono: 'descarga' })), toast: P.toast('poa-2027-partidas.csv descargado') }) }
    ] });
})();
