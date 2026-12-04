# Revisión de biblioteca y agenda

Accesos de la implementación:

- Estudiante: `/portal/apoyo` — Biblioteca de apoyo / Tu taller de inglés.
- Administración: `/admin/academia/apoyo`.
- Agenda semanal: `/portal/academico?section=agenda`.

## Entrega

El [manual de contenido y administración](../../content/support/README.md) incluye inventario, taxonomía, permisos, esquema, importación, versionado, audio, archivos y comandos. El [inventario estructurado](../../content/support/inventory.json) contiene los recuentos comprobables.

Las migraciones añaden datos auxiliares separados y reserva semanal transaccional. La reserva semanal vuelve a verificar matrícula, semana, lección, cupo máximo de 20 y 24 horas para ambas sesiones en un cambio. Un fallo conserva toda la selección anterior.

## Evidencia

- [Portada móvil](library-360.png), [tableta](library-768.png) y [escritorio](library-1440.png).
- [Guía en móvil](guide-360.png), [conversación bilingüe](conversation-1440.png).
- [Escenas originales](scenes-contact.jpg).
- [Resultados de interfaz](ui-results.json): ocho familias, reanudación y partidas completas de seis estaciones en los ocho juegos. Fixtures locales, sin cuentas reales.
- [Resultados de audio](audio-results.json): resaltado por eventos, pausa, repetición, velocidad, turnos, recuperación de errores y posición nativa de una grabación de prueba.
- [Partidas en móvil](games-mobile-results.json): los ocho juegos completos a 360 píxeles, sin desbordamiento; el runner conserva la pausa tras error y no admite eludirla con la barra espaciadora.
- [Resultados de API autenticada](api-results.json) y [limpieza de registros sintéticos](api-cleanup.json), generados por la prueba de integración.
- [Agenda y sus pruebas](../scheduler-review/README.md).

La compilación usa el empaquetado standalone del proyecto e incluye los 22 archivos privados del manifiesto. Las comprobaciones Node cubren 240 preguntas distintas, alternativas válidas, ocho formatos por nivel, formas verbales, estructura editorial, archivos, normalización e imposibilidad de saltar el runner con una respuesta incorrecta.

Las pruebas SQL comprueban que cuenta, matrícula pendiente y estado activo sin pago no habilitan apoyo; que el pago acreditado lo habilita sin asistencia; que los materiales curriculares permanecen bloqueados; y que pistas, soluciones, versiones y progresos no alteran exámenes ni promoción.

La evidencia de pago usada en la prueba de API es sintética, identificada como QA y eliminada. No se ha realizado un nuevo cobro real. La síntesis disponible es la del navegador; la calidad de la voz depende del dispositivo. La administración permite añadir grabaciones con marcas verificadas.

La comprobación de publicación se realiza contra `/api/version` con el SHA exacto del commit y queda en `deployment.json` después del despliegue, junto con las rutas verificadas.
