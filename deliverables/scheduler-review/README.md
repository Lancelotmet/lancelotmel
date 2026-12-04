# Agenda semanal del estudiante

Implementada en **Mi portal → Mi agenda**. Acceso directo: `/portal/academico?section=agenda`, conservado también al iniciar sesión.

## Comportamiento

- Selecciona una semana y un horario por cada una de sus tres clases diferentes.
- Revisa fechas, horas de Colombia y cupos antes de confirmar toda la selección en una sola operación. También admite una o dos clases para completar después.
- Al abrir la agenda se prioriza la próxima semana publicada. Las nuevas reservas se realizan durante la semana anterior.
- Un cambio exige al menos 24 horas tanto para la sesión original como para la nueva, y cupo disponible. El servidor vuelve a verificar estas condiciones.
- Nunca más de 20 personas por sesión; se respeta una capacidad menor si el centro la configura.
- Si una elección falla, la transacción revierte todos los cambios de esa selección. Las reservas anteriores se conservan. Los reintentos no duplican reservas.
- Sesiones llenas, canceladas, pasadas, clases con asistencia confirmada y matrículas inactivas muestran el motivo del bloqueo.
- La selección sin confirmar se distingue de las reservas guardadas. La hora de referencia avanza desde la hora del servidor, para que no quede congelado el límite de las 24 horas.
- Reservar no confirma asistencia ni desbloquea materiales.

## Capturas

Estas capturas usan un estudiante ficticio y datos sintéticos en el navegador local; no representan reservas reales.

- [Escritorio](agenda-1440.png)
- [Tableta](agenda-768.png)
- [Móvil](agenda-360.png)
- [Reservas y restricciones en móvil](agenda-confirmada-360.png)

## Archivos principales

- `components/academy/WeeklyScheduler.tsx` y `WeeklyScheduler.module.css`: interfaz semanal.
- `components/academy/StudentPortal.tsx`: integración con los datos y acciones del portal.
- `lib/academy/scheduling.ts`: selección de semana y orientación de disponibilidad.
- `app/api/academy/action/route.ts`: acción autenticada `reserveWeek`.
- `supabase/migrations/20261204_academy_weekly_reservations.sql`: transacción de reservas, permisos y bloqueo concurrente.
- `lib/academy/navigation.ts` y `app/portal/academico/page.tsx`: acceso directo a la agenda después de iniciar sesión.
- `tests/academy-scheduling.test.mjs`, `tests/academy-weekly.sql`, `tests/academy-concurrency.mjs` y `tests/academy-navigation.test.mjs`: comprobaciones.
- `scripts/scheduler-ui-check.mjs`: revisión de interfaz local con datos ficticios; crea una ruta temporal de desarrollo y la elimina al terminar.
- `package.json`: incorpora la suite de agenda.

## Evidencia y alcance

- Suite Node del proyecto: **33 pruebas aprobadas**.
- Compilación Next.js, verificación TypeScript y preparación standalone: correctas. La ruta temporal de pruebas no está incluida en el build final.
- PostgreSQL local: suite académica existente aprobada; pruebas de reservas semanales aprobadas, incluyendo propiedad de matrícula, estado activo, semana y contenido correctos, reintentos, reversión completa y restricciones de tiempo.
- Concurrencia real en PostgreSQL local: dos estudiantes solicitan el último cupo; exactamente uno obtiene la reserva y la ocupación queda en 20.
- Interfaz real en Chrome con respuestas HTTP sintéticas: 360, 768 y 1440 px, selección por teclado, envío único de tres clases, éxito, conflicto de cupo, actualización de disponibilidad, límites de tiempo, estados vacíos e inactivos y ausencia de desbordamiento. [Resultados](checks.json).
- Revisión visual de las capturas. No se crearon cuentas ni reservas de estudiantes en producción.

## Publicación pendiente

Esta entrega está preparada en el repositorio y **no está desplegada**. La migración se aplicó y probó únicamente en PostgreSQL local.

Al autorizar la publicación, aplicar primero `supabase/migrations/20261204_academy_weekly_reservations.sql` en la base correspondiente y después desplegar la aplicación. La migración añade una función, conserva la reserva individual existente y recarga el esquema de PostgREST. El calendario lo publica el centro mediante el flujo administrativo existente; esta implementación no inventa ni modifica sus fechas.

## Repetir comprobaciones

Con Node 22 o 24 desde la raíz:

```powershell
npm test
npm run build
psql -h 127.0.0.1 -p 55437 -U academy_test -d postgres -v ON_ERROR_STOP=1 -f tests/academy-weekly.sql
node tests/academy-concurrency.mjs --weekly
```

Para repetir las capturas, iniciar `npm run dev -- -H 127.0.0.1 -p 3018` y ejecutar en otra terminal:

```powershell
$env:PLAYWRIGHT_MODULE = 'C:/Users/cbote/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
node scripts/scheduler-ui-check.mjs
```

El script admite únicamente direcciones locales, con Chrome instalado. Las pruebas SQL utilizan la base local de pruebas del proyecto con las migraciones aplicadas; no deben ejecutarse contra datos de estudiantes reales.
