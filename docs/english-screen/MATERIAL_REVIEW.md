# Revisión de claridad y experiencia de los materiales

17 de diciembre de 2026. Esta revisión responde a los problemas de comprensión, monotonía visual y falta de interacción señalados sobre el portal publicado.

## Diagnóstico comprobado

El registro contiene 60 unidades de inglés y 24 cápsulas: 432 actividades y 1.643 ítems principales en total. La revisión recorre los contratos completos y extrae situación, explicación, ejemplos, consignas, opciones, claves y ayudas con `scripts/review-learning-materials.cjs`. El informe local `deliverables/material-review/content-audit.json` permite consultar el contenido por ID.

Se encontraron problemas transversales concretos:

- Las explicaciones extensas y los campos de respuesta tenían una presentación casi idéntica. Faltaba señalar la decisión central de cada tema.
- La situación inicial dejaba de estar visible durante los ejercicios; las tareas avanzadas exigían recordar el dossier de páginas anteriores.
- Las ayudas generadas a partir de opciones podían mostrar IDs como `b`, `2` o `clarify>confirm`, incomprensibles como explicación.
- La línea temporal se presentaba principalmente como selectores y el simulador no mostraba un historial legible de consecuencias.
- Las piezas de construcción se añadían sin controles propios para deshacer o retirar una pieza.
- La biblioteca de fuentes ofrecía referencias sin una aplicación local inmediata. Los videos sin permiso confirmado no tenían una entrada directa a su alternativa propia.

## Correcciones por alcance

| Material | Cobertura de esta revisión | Comportamiento añadido |
| --- | --- | --- |
| A1 | 12 guías propias | Persona, forma, cantidad, ubicación, rutina, capacidad y trayecto explicados mediante tres decisiones y vocabulario adyacente |
| A2 | 12 guías propias | Chunks, pasado, sonido, planes, cantidad, normas, descripción y transporte con un propósito explícito |
| B1 | 12 guías propias | Tiempo, narración, hipótesis, fuentes, foco, escucha y coordinación relacionados con la necesidad del interlocutor |
| B2 | 12 guías propias | Resultado/proceso, alternativas, deducción, atribución, plazos, registro y mediación bajo restricciones |
| C1 | 12 guías propias | Postura, alcance, evidencia, énfasis, condiciones, inferencias y recomendaciones; gráfico del dossier C1-03 |
| Aprender a aprender | 24 cápsulas | Mapa conceptual que utiliza la explicación, la demostración y la transferencia propias de cada cápsula |
| Catálogo anterior | Componente compartido LessonJourney | Comparador interactivo de sus ejemplos, traducción y razón; al interactuar se detiene el avance automático |
| Fuentes externas | 8 referencias y 7 candidatos audiovisuales | Pregunta de lectura y enlace a una cápsula original pertinente; conserva permisos y estados de revisión |

Las 60 guías contienen preguntas distintas y 180 decisiones explicadas. Se encuentran en `lib/stream/teaching-guides.ts`; no son 60 ejercicios adicionales ni aumentan los contadores de unidades.

## Representaciones visuales y controles

El catálogo utiliza diagramas originales según el tema: personas, objetos, tiempo, trayectos, evidencia y mensajes. Se conserva la paleta oscura de LANCELOT con dorado, contraste turquesa y los recursos autorizados existentes. Los SVG se dibujaron para esta interfaz; no representan fotografías de los casos ni añaden hechos al canon de FRECUENCIA MUERTA.

El laboratorio marca las palabras modificadas entre antes y después y explica la consecuencia. El esquema temporal separa hecho, marco e intención; se identifica como esquema sin escala de duración. El mapa muestra orientación, destino y calles recorridas. El simulador conserva la secuencia textual de decisiones y consecuencias. El constructor permite quitar piezas, deshacer y vaciar sin enviar la respuesta. Los ejemplos pueden ocultarse para intentar recordar y recuperarse sin bloqueo.

El gráfico C1-03 representa 12/40 y 4/40 con el mismo denominador. Seleccionar el día muestra filtro e interferencia; el texto explica por qué la diferencia no aísla causalidad. No se añadieron porcentajes de eficacia ni datos inventados.

La situación de partida y el glosario se consultan desde la actividad. Se distingue expresamente el contexto original de los datos nuevos de transferencia. No se muestra ese panel en escucha S3. Las respuestas de mapa, simulación y opciones se traducen a nombres y decisiones legibles solo al presentarlas; se conservan sus IDs de almacenamiento y evaluación.

## Compatibilidad y verificación

No cambian IDs, claves aceptadas, reglas de acceso, historial, favoritos ni evaluadores. No hay migración de base de datos. Las ayudas siguen registrándose como apoyo y las producciones abiertas mantienen su revisión propia, sin una nota automática inventada.

- 98 pruebas aprobadas, incluidas cinco nuevas pruebas de comportamiento sobre cobertura de guías, ayudas legibles, trayectos, comparación de palabras e instrucciones diferenciadas.
- TypeScript aprobado.
- Navegador local: filtros del catálogo, guías, recuperación del ejemplo, teclado, móvil de 360 px, laboratorio con respuesta incorrecta, mapa, línea temporal, gráfico C1, cápsula AA05 y siete alternativas locales de videos. Cero errores de ejecución del navegador; cuenta temporal y eventos eliminados.
- Capturas observadas: catálogo, explicación móvil y gráfico C1. Los informes de recorridos completos y producción se guardan por separado en `deliverables/material-review/` durante la publicación.
- Recorridos locales A1-06, B1-01 y C1-03 completados de principio a fin con guardado, recarga, cambio de modo, idempotencia, aislamiento de cuentas y recuperación tras fallo de red. La construcción con piezas comprueba añadir, deshacer y quitar antes de enviar. Informe: `deliverables/material-review/full-journey-local/browser-check.json`. Las cuentas temporales y sus eventos se eliminaron.

Esta revisión de autoría y presentación no equivale a una revisión editorial independiente de todas las respuestas ni a una auditoría completa con lector de pantalla o teléfono físico. No confirma licencias audiovisuales pendientes ni incorpora videos como si ya estuvieran autorizados.

## Repetir las comprobaciones

```powershell
npm test
npm run typecheck
npm run build
node scripts/review-learning-materials.cjs
node scripts/material-browser-check.cjs
node scripts/material-full-journey.cjs
```

Las pruebas de navegador requieren el servidor local en 3034, las variables existentes de Supabase y Edge/Playwright del entorno Codex. Crean cuentas temporales y eliminan sus eventos al terminar. `node scripts/material-full-journey.cjs --production` comprueba los recorridos del dominio publicado. Los informes identifican la URL y la fecha real de la ejecución; un build local no acredita despliegue.
