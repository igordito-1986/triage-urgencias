# Sistema de Monitores de Tiempo de Espera en Urgencias

Aplicación web para pantallas/monitores en la sala de espera de un hospital o clínica. Los pacientes consultan su turno y la estimación de atención mediante un **código anónimo** (ej. `URG-A84`). La identidad (nombre y RUT) solo se muestra en el panel de recepción y en la sección **En atención** del monitor, con el RUT **resumido** (últimos 3 dígitos + dígito verificador, ej. `…678-9`), protegiendo la privacidad (Ley de Protección de Datos / HIPAA).

## Arquitectura

```
TRIAGE/
├── package.json                 # scripts raíz (setup, dev, build, reset)
├── server/                      # Backend: Node.js + Express + Socket.io + SQLite (node:sqlite)
│   ├── index.js                 # bootstrap HTTP + WebSockets + rutas + emisión periódica
│   ├── db.js                    # capa SQLite, migración automática, seed de centro/avisos/demo
│   ├── store.js                 # estado en vivo: snapshot, eventos emitidos a clientes
│   ├── triage.js                # lógica: códigos URG-XXX, RUT (validación módulo 11), cola, ETA, ocupación
│   └── routes/
│       ├── pacientes.js         # REST: registro (RUT obligatorio) + acciones (llamar, re-llamar, box, alta, cancelar)
│       └── publico.js           # REST: consulta pública por código anónimo
└── client/                      # Frontend: React + Vite + Tailwind CSS
    └── src/
        ├── App.jsx              # enrutado por hash: #/monitor, #/admin, #/buscar
        ├── hooks/useCola.js     # suscripción Socket.io: snapshot + eventos de llamada
        ├── lib/                 # constantes de triaje y categorías de box, formateo, sonido Web Audio
        └── components/
            ├── monitor/         # Dashboard TV: cabecera, llamada, en atención, lista de espera, marquesina
            └── admin/           # Panel recepción: formulario, lista con acciones, resumen, estado socket
```

- **Tiempo real**: Socket.io. El servidor emite `cola:actualizada` (snapshot completo con ETAs y pacientes en atención) y `paciente:llamado` (código + categoría + triaje). El monitor nunca recarga la página.
- **Categorías de box**: `Triage, A1, A2, A3, ESI 4-5, Trauma, CX, Fast Track, ESI 2` + sectores de hospitalización `Sector 1, Sector 2, Sector B, Sector L`. Al llamar se elige la categoría; si no se elige, se asigna automáticamente la **menos ocupada**.
- **Re-categorización**: botón en el panel admin que cambia la categoría de un paciente activo. Si se re-categoriza a un sector, el paciente pasa automáticamente a estado **En atención** (hospitalizado).
- **Hospitalizados**: conteo de pacientes en los sectores `Sector 1, Sector 2, Sector B, Sector L` con estado no terminal, visible en la cabecera del monitor, en el panel En atención y en el resumen del admin.
- **En atención por categoría**: el snapshot incluye `enAtencion` (nombre + RUT resumido + categoría) y `estadisticas.enAtencionPorBox` con el conteo por categoría, visible en el monitor y en el resumen del admin.
- **RUT**: obligatorio al registrar. Se valida formato y **dígito verificador (módulo 11, dv 0-9/K)** y se guarda normalizado (`12345678-9`). Solo se muestra resumido `…678-9`.
- **Dashboard de registros** (`#/dashboard`, acceso desde el panel de recepción): métricas con gráficos (flujo diario, distribución por triaje y por categoría de box), promedios de espera y atención, y la tabla completa del registro de eventos con filtro por tipo. Rango consultable: Hoy / 7 días / 30 días / Todo / fechas personalizadas.
- **Log de eventos**: cada acción (registro, llamado, re-llamado, pase a box, re-categorización, alta, cancelación) queda registrada en la tabla `eventos` con código, detalle y fecha.
- **Descargas CSV**: el dashboard permite descargar `registro-eventos-*.csv` (todo el movimiento, con nombre y RUT) y `registro-pacientes-*.csv` (detalle por paciente con tiempos de espera y atención). CSV con BOM UTF-8 para abrir correctamente en Excel.
- **Estimación de espera**: cada nivel de triaje tiene un tiempo de atención base (C1: 0, C2: 10, C3: 15, C4: 20, C5: 30 min). La ETA de un paciente = suma de los tiempos base de los pacientes en cola con prioridad igual o superior, dividida por el número de boxes.
- **Orden de cola**: por gravedad (C1 → C5) y, dentro del mismo nivel, por hora de ingreso (FIFO).
- **Ocupación general**: ratio de pacientes activos vs. boxes → Baja (verde) / Media (amarillo) / Alta (rojo).
- **Códigos anónimos**: secuencia `URG-A01 … URG-A99, URG-B01 …` sin relación con datos personales.

## Requisitos

- Node.js **22.5+** (usa el módulo nativo `node:sqlite`; desarrollado y probado con Node 26)
- npm incluido con Node

## Ejecución en local (pasos mínimos)

```bash
# 1. Instalar dependencias (raíz, server y client)
npm run setup

# 2. Arrancar servidor API+Socket.io (:3001) y cliente Vite (:5173) a la vez
npm run dev
```

Abrir en el navegador:

| Pantalla            | URL                                      |
| ------------------- | ---------------------------------------- |
| Monitor público TV  | http://localhost:5173/#/monitor          |
| Panel de recepción  | http://localhost:5173/#/admin            |
| Dashboard registros | http://localhost:5173/#/dashboard        |
| Búsqueda móvil      | http://localhost:5173/#/buscar           |

Vite redirige `/api` y `/socket.io` al servidor de Node, por lo que no hay configuración de CORS. La base de datos SQLite (`server/data.db`) se crea sola con datos demo (10 pacientes, 4 avisos, centro por defecto).

**Migración**: si existía una base previa con el esquema antiguo (`box` numérico), al arrancar se detecta y se recrea la tabla automáticamente con los datos demo (se pierden los registros previos).

## Scripts útiles

```bash
npm run dev          # servidor + cliente en paralelo (modo desarrollo)
npm run build        # build de producción del cliente en client/dist
npm run start        # sirve API + cliente compilado en http://localhost:3001
npm run reset        # borra data.db y regenera los datos demo al reiniciar
```

## Flujo de trabajo (demo)

1. Abrir **#/admin** y registrar un paciente: triaje + **RUT obligatorio** (se valida el dígito verificador) + nombre opcional; el código `URG-XXX` se genera solo.
2. En **#/monitor** se ve al instante: la lista de espera (anónima) se actualiza sola y la cola se ordena por gravedad.
3. El panel central **En atención** muestra nombre + RUT resumido (`…678-9`) y los **conteos por categoría** (A1: 2, Trauma: 1, …).
4. Pulsar **Llamar** en el panel eligiendo la categoría en el selector (o dejar "Auto"): el monitor muestra la tarjeta del código + categoría con animación y sonido (beep generado con Web Audio API, sin archivos externos).
5. **Re-categorizar** cambia la categoría de un paciente activo (a un sector queda hospitalizado); **Re-llamar** re-emite el aviso; **Pasar a Box** lo marca en atención; **Dar de alta** lo quita de la cola.
6. En **#/buscar**, el paciente escribe su código y ve su posición y tiempo estimado, sin datos personales.

## Notas de privacidad

- La lista de espera pública y la búsqueda móvil muestran **solo** el código anónimo y el tiempo estimado.
- El nombre y el RUT completo viven solo en el panel de recepción, en el dashboard de registros y en los CSV descargados (accesibles sin autenticación en este demo, igual que el panel admin); el monitor expone únicamente el RUT resumido de los pacientes **en atención**.
- La base SQLite vive en el propio servidor; para producción real se recomienda autenticar el panel admin y cifrar el transporte (HTTPS).