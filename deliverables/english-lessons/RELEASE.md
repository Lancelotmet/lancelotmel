# Lección antes de la actividad · English Screen

El catálogo de 54 experiencias ahora abre una lección guiada antes de mostrar la actividad interactiva. Cada recorrido tiene cuatro capítulos: significado y contexto, estructura, ejemplos bilingües y repaso. El alumno puede usar avance automático, pausar, escuchar ejemplos y regresar a capítulos ya cubiertos. La práctica se abre al completar el repaso.

## Contenido y experiencia

- 36 guías nuevas, escritas para los temas de vocabulario, gramática, conversaciones y lectura de las misiones. Las seis misiones de escucha enseñan las estructuras, traducciones y palabras de sus escenas originales. Los doce episodios originales también pasan por el reproductor guiado.
- Portada cinematográfica, rutas por nivel, portadas con metadatos de lección y práctica, carruseles con botones de navegación y progreso por capítulo.
- Las grabaciones naturales existentes se reutilizan en sus ejemplos originales. Los ejemplos nuevos y palabras sueltas usan síntesis del navegador, identificada en cada control. No se generaron grabaciones nuevas ni se consumió cuota de HeyGen.
- `lessonStep` guarda entre 0 y 4 capítulos cubiertos, con validación al persistir. Las respuestas anteriores se conservan; no se marca una lección nueva como vista por haber resuelto un juego anteriormente.
- Reiniciar elimina el avance de la lección y las respuestas de esa experiencia, conservando favoritos y otras actividades. Repasar una lección terminada conserva sus respuestas.

## Validación

- 67 pruebas automáticas aprobadas; cobertura de contenido para las 54 experiencias, avance secuencial, datos inválidos, compatibilidad del progreso anterior y reinicio aislado.
- Compilación de producción Next.js y TypeScript aprobada.
- Integración local con cuenta temporal: siete tipos de juego y reproductor original; capítulos guardados y recuperados, práctica oculta antes de terminar, práctica disponible al terminar, reinicio y rechazo de guardado sin autenticación. Ver `local-integration.json`.
- Recorrido manual en Brave: lección de phrasal verbs, transición automática, pausa al escuchar, entrada al juego, respuesta correcta, recarga y reinicio. Revisión a 390 px de portadas, navegación horizontal, lección y controles. Capturas adjuntas.
- Las pruebas HTTP siembran estados de evaluación para comprobar persistencia y renderizado; no equivalen a jugar manualmente las 54 experiencias. La revisión móvil utiliza emulación, no un teléfono físico.

La comprobación de producción y el SHA servido se registran después de publicar en `production-integration.json` y `deployment.json`.
