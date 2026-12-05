# PROGRESS — EVENTFLOW AI Admin Web

## Estado actual (fecha: 2026-12-05)

- **Fase 1 (Landing page):** ✅ Completada y desplegada.
- **Hito 2 (Auth + Dashboard Protegido):** ✅ Completado.
- **Hito 3 (Gestión de Eventos, Invitados, Salones):** ✅ Completado.
  - ✅ CRUD de Eventos, con mapa (Leaflet) y configuración de salón/garantía.
  - ✅ Gestión de Salones recurrentes (medidas, aforo, tipo de montaje).
  - ✅ Módulo de Invitados: alta individual, pases QR, exportación a PDF.
  - ✅ Importación de invitados desde texto pegado, con agrupación por familia/amigos mediante encabezados.
- **Hito 4 (Inventario, Garantía y Usuarios):** ✅ Completado.
  - ✅ Stock general + cálculo de lo que necesita cada evento (`event_items`) contra el stock disponible.
  - ✅ Código QR por tipo de ítem de inventario (no por unidad física), con impresión de varias copias.
  - ✅ Generación automática de las mesas de un evento (`seating_tables`) a partir de las mesas y sillas asignadas, repartiendo la capacidad — alimenta la distribución de la app móvil.
  - ✅ Liquidación de garantía: daños/pérdidas por evento y cálculo del monto a devolver o cobrar.
  - ✅ Gestión de usuarios (organizador/staff): alta con o sin correo, credenciales imprimibles, asignación a eventos.
  - ✅ Reportes de asistencia, mesas, inventario y equipo con exportación CSV.
  - ✅ Migración del modelo de roles de Firestore a admin/organizador/staff/pendiente, con reglas de seguridad reevaluadas.

## Decisiones técnicas recientes

- **QR de inventario:** se cambió de un QR por unidad física a un QR por tipo de ítem — el valor se escribe en la colección `scan_items`, que es la que realmente lee el escáner de la app móvil (antes no se escribía nada ahí y el escaneo fallaba siempre).
- **Mesas de distribución:** `seating_tables` no se llenaba nunca automáticamente, así que la distribución de la app móvil mostraba 0 sillas disponibles. Se agregó un generador que reparte las sillas pedidas entre las mesas pedidas de cada evento.
- **Importación de invitados:** se agrega agrupación por encabezado (línea terminada en ":") para que el motor de distribución pueda sentar juntas a las personas de un mismo grupo familiar o de amistad.
- **Mapas:** se descartó `react-leaflet` por conflictos con React 19; Leaflet nativo con `useRef`/`useEffect`.
- **Framer Motion:** `Variants` con `as const` para evitar errores de tipado en `easeOut`.
- **Comunicación de componentes:** `CustomEvent` (`collapse-sidebar`, `restore-sidebar`) entre el modal de eventos y el sidebar, sin Context API.

## Próximos pasos pendientes

- [ ] **Distribución IA en el panel web:** la pantalla `ai-seating` sigue siendo un placeholder; la distribución real solo se genera y aprueba desde la app móvil.
- [ ] **Indicador de cierre de inventario:** el panel no muestra si el inventario de un evento ya fue cerrado desde la app móvil (`inventoryClosed` en `events`).
- [ ] **Paginación de listas largas** (invitados, inventario) para eventos con cientos de registros.
- [ ] **Validación de campo con un organizador real:** prevista originalmente, no se llegó a ejecutar por restricciones de tiempo.

## Notas

- No subir secretos ni datos reales. Usar `.env.local` (ignorado).
- Antes de cada commit: `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores.
