# Flujos en vivo · Southwinds

Demostración interactiva de **cómo funciona Southwinds Integrated Development dentro de la Plataforma Atlas Ocoro**: cada proceso se reproduce paso a paso, con los actores que participan (personas en la web, en la app móvil, sistemas y terceros), el artefacto que viaja en cada intercambio, la regla de negocio que se aplica y la pantalla que ve cada actor en ese momento.

Los procesos salen del **Manual de usuario 2.0** y del repositorio `alvarochirino/SouthWInds` (plataforma web, API y app móvil **Southwinds Residentes**).

## Abrirlo

No necesita instalar nada. Abra `index.html` con doble clic, o en VS Code con la extensión **Live Server**.
Las tipografías (DM Serif Display, Montserrat, IBM Plex Mono) se cargan de Google Fonts; sin internet se usan las de respaldo.

Enlace directo a un proceso: `index.html#pago-rechazado`, `index.html#alquiler-sobreventa`, `index.html#poa-excede`…

Teclado: **espacio** reproduce o pausa · **← →** paso anterior o siguiente · **Inicio / Fin**.

## Los 18 procesos

| # | Grupo | Proceso | Variantes | Canal |
|---|---|---|---|---|
| 01 | Propietario y administración | Pago de cuotas o cargos | validado · rechazado | App + web |
| 02 | | Solicitud de un servicio para la casa | — | App + web |
| 03 | | Aviso a todos los propietarios | — | Web + app |
| 04 | | Cargo nuevo o cobro en Contabilidad | cargo nuevo · cobro ya declarado | Web + app |
| 05 | Comercial | Visita de un prospecto | — | Web |
| 06 | | Venta y acceso de una propietaria nueva | — | Web + app |
| 07 | | Reserva de alquiler vacacional | confirmada · sobreventa | Web + app |
| 08 | Obra y presupuesto | Obra nueva y avance por etapas (E01–E09) | — | Web |
| 09 | | Informe de avance de obra | — | Web |
| 10 | | Movimiento del POA 2027 | aceptado · excede el presupuesto | Web |
| 11 | Clima, territorio e inversión | Monitoreo MRV de carbono | — | Web |
| 12 | | Verificación normativa de un predio | — | Web |
| 13 | | Actualizar el Data Room del plan maestro | — | Web |
| 14 | | El inversor consulta y exporta | — | Web |
| 15 | Gobierno de la plataforma | Ingreso seguro | correcto · bloqueo | Web + app |
| 16 | | Desactivar un usuario y auditar | — | Web |
| 17 | | Cargar las imágenes del sistema | — | Web |
| 18 | | Diagnóstico de notificaciones push | — | Web + app |

En cada flujo **solo aparecen los actores que participan en la variante elegida**: el motor los calcula a partir de los pasos, así que un actor que no interviene nunca ocupa espacio.

## Estructura

```
flujos-en-vivo-southwinds/
├── index.html                 Estructura de la página
├── css/
│   ├── tokens.css             Colores y tipografías Southwinds (copia de la plataforma, claro y oscuro)
│   └── flujos.css             Estilos del escenario, panel en vivo y maquetas de pantalla
├── img/
│   ├── logo-southwinds.png
│   ├── logo-arqplan-negativo.png   Logo blanco con fondo transparente (cabecera y modo oscuro)
│   └── logo-arqplan-color.png      Logo a color con fondo transparente (pie en modo claro)
└── js/
    ├── iconos.js              Íconos SVG
    ├── actores.js             Catálogo de actores y artefactos
    ├── pantallas.js           Maquetas: app móvil, plataforma web, servidor, base de datos, terceros
    ├── motor.js               Escenario, flechas, artefacto que viaja, panel en vivo
    ├── app.js                 Menú de procesos, variantes, reproducción, teclado, tema
    └── flujos/                Los procesos, uno por bloque
        ├── 01-propietario-administracion.js
        ├── 02-comercial.js
        ├── 03-obra-presupuesto.js
        ├── 04-clima-territorio.js
        └── 05-gobierno-plataforma.js
```

## Cómo editar

**Un texto o una cifra.** Están en `js/flujos/*.js`. Cada paso tiene:

```js
{ de: 'prop_app', a: 'servidor', art: 'comprobante',
  titulo: 'Declara el pago con foto del comprobante',
  texto: 'Lo que pasa en este paso…',
  regla: 'La regla de negocio que se aplica (opcional)',
  otro: 'Lo que ve la otra parte en ese momento (opcional)',
  ve: 'admin',                      // de quién es la pantalla (por defecto, «de»)
  pantalla: () => P.app({ … }) }    // maqueta de la pantalla (opcional)
```

Sin `a`, el paso es una acción interna del actor (burbuja sobre su carril).

**Un proceso nuevo.** Agregue un bloque `SW.flujo({ id, grupo, titulo, resumen, canales, actores, pasos, resultado })` en el archivo del grupo, o un archivo nuevo en `js/flujos/` incluido en `index.html`. Para ramas del mismo proceso use `variantes: [{ id, nombre, tono: 'ok' | 'bad' | 'gold', resultado, pasos }]`. Aparece solo en el menú.

**Un actor o artefacto.** En `js/actores.js`. Tipos de actor: `persona` (usa la plataforma), `sistema` (Atlas Ocoro) y `externo`. `canal: 'app' | 'web' | 'ambos'` pone el distintivo de teléfono o computadora.

**Las pantallas.** `js/pantallas.js` trae las piezas: `P.app()`, `P.web()`, `P.consola()`, `P.base()`, `P.ext()` y dentro `P.kpis()`, `P.fila()`, `P.campo()`, `P.btn()`, `P.pill()`, `P.alerta()`, `P.barra()`, `P.toast()`, `P.noti()`. La opción `{ foco: true }` marca con el recuadro dorado el botón o campo que se usa en ese paso, como las capturas del manual.

**Colores.** Solo en `css/tokens.css`; cada color está para modo claro, oscuro automático y oscuro elegido con el botón.

**Revisión automática.** Al abrir la página, la consola del navegador avisa si un paso usa un actor o artefacto que no existe o que no está en la lista del flujo.

## Datos

Los datos son los de demostración de la plataforma (Paraíso Escondido, María Delgado · Villa M3-13, POA 2027, plan maestro de US$ 1.200 M). Los montos siguen las reglas reales: sistema francés, comisiones de canal, gestión del 20 %, limpieza de US$ 55, tope de compromiso del POA. Al 29-09-2026 Southwinds está en preinversión: el avance, las ventas y la operación son ilustrativos.
