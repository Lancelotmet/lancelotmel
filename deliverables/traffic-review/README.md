# Menos consultas y transferencias en el portal

Estado: implementación local lista para revisión. No publicada en producción.

## Cambios

- Se elimina la consulta completa del portal cada 60 segundos. El reloj de la interfaz continúa actualizándose sin red. Hay una acción explícita «Actualizar portal».
- Cambiar pestañas, filtrar y buscar usa los datos cargados. Guardar el teléfono actualiza el estado local; confirmar reservas consulta únicamente agenda, sesiones y asistencia. Pagos y exámenes tienen consultas acotadas.
- La biblioteca comparte una sesión de datos entre sus rutas. Favoritos y finalización de prácticas actualizan el estado local; no vuelven a descargar el catálogo.
- Las lecturas simultáneas se unen en una sola solicitud. Se reutilizan documentos de apoyo por versión inmutable; los permisos y los identificadores de publicación se verifican en vivo.
- Se agrupan los cambios rápidos de posición de audio y preferencias. Los hitos de preguntas y juegos se guardan antes de avanzar. Los cambios pequeños pendientes sobreviven a una recarga mediante una cola temporal por usuario en esta pestaña; no se guardan credenciales, respuestas ni permisos en ella.
- Los archivos privados usan ETag y respuestas 304 después de comprobar autorización. Un archivo previamente descargado no permite eludir una matrícula revocada. No se usa caché pública para archivos privados.
- Se evita la precarga automática de decenas de enlaces del catálogo y se compacta su texto de búsqueda.
- La portada del taller recibe tres contadores exactos de práctica, sin descargar el historial completo de respuestas ni posiciones de todas las actividades. Los intentos y la posición se consultan al abrir su recurso. Los contadores utilizan consultas HEAD sin cuerpo de respuesta.
- Pulsaciones simultáneas en «Actualizar biblioteca» comparten una sola operación; el botón indica que está ocupado. Esto también evita repetir el envío de preferencias pendientes durante el montaje de la interfaz.
- Seleccionar una preferencia que ya estaba activa no genera un guardado.

## Límites y actualización

Las cachés tienen límites de entradas y vencimiento: catálogo de servidor 2 minutos, documentos versionados 30 minutos, etiquetas 1 minuto, lecturas del taller en navegador 2 minutos y panel académico 1 minuto. La retirada de una publicación se detecta mediante sus identificadores vigentes, sin esperar el vencimiento del documento. El editor invalida el catálogo y las etiquetas al publicar o guardar.

Las decisiones de acceso, cobros, cupos, cambios con 24 horas y propiedad de los datos no se toman desde la caché del navegador. Una reserva siempre vuelve a validarse en el servidor. Los cambios de cuenta limpian el estado privado; las cachés del portal están separadas por usuario.

El ahorro de factura no se ha medido en el panel de Supabase. Los resultados siguientes cuentan solicitudes de recorridos concretos, no son una promesa de reducción porcentual del egreso mensual.

## Evidencia

Revisión final: compilación de Next.js correcta, 51 pruebas automatizadas, ocho comprobaciones de tráfico en interfaz y 16 comprobaciones autenticadas contra el servidor local compilado y Supabase. La regresión de biblioteca completó las ocho familias de actividades y los ocho juegos. Los datos sintéticos de la comprobación autenticada se eliminaron al terminar.

- [Prueba de tráfico en interfaz](ui-results.json): filtros sin nuevas solicitudes; favorito sin recarga de catálogo; volver a una referencia reutiliza su contenido; seis cambios de línea y tres preferencias producen dos guardados agrupados; siete pestañas y guardar perfil no recargan el panel; dos minutos inactivo no consultan automáticamente.
- La comprobación de actualización rápida pulsa ocho veces el control y verifica una sola consulta adicional.
- [Regresión de biblioteca](support-regression/ui-results.json): ocho familias de actividad con reanudación, preferencias después de recarga, guía con ayudas y ocho partidas completas de seis estaciones.
- [Agendador](../scheduler-review/checks.json): 360, 768 y 1440 px; semana completa, teclado, último cupo y conservación de reservas ante error.
- `tests/academy-traffic.test.mjs`: concurrencia de lecturas, vencimiento, separación por usuario, errores recuperables, cola de escrituras, versiones y revocación.
- [API autenticada](api/api-results.json) y [limpieza de datos sintéticos](api/api-cleanup.json): comprobación contra el servidor local compilado y Supabase. No se hacen cobros ni envíos de correo.

## Archivos principales

`lib/academy/{read-cache,coalesced-writer,pending-writes}.ts`, `lib/support/{server,practice-summary}.ts`, `components/support/{SupportSession,SupportLibrary,ResourceView,ReferenceTool,api}.tsx/ts`, `components/academy/StudentPortal.tsx`, `app/api/academy/{dashboard,support}/`, layouts privados, pruebas y scripts de revisión.

No requiere migraciones ni cambios de configuración en Supabase.
