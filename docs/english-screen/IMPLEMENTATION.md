# English Screen — registro de implementación

## Diagnóstico comprobado

Checkout real en Windows, rama `main`; Next.js instalado 16.2.9, Node disponible en el runtime de Codex (24.22.1). Se conservan los cambios previos de GameDemo y los artefactos del propietario.

| Área | Existe y se reutiliza | Ampliación |
|---|---|---|
| Acceso | `app/portal/academico/page.tsx`, `lib/academy/server.ts` | Misma identidad y autorización |
| Catálogo | 110 experiencias en `lib/stream/content.ts` | Registro editorial de 60 posiciones, sin confundir planificación con disponibilidad |
| Clase | `LessonJourney.tsx`, cuatro capítulos | Pasos interactivos, explicación y ayuda graduada |
| Práctica | Siete motores en `ArcadePlayer.tsx` | Motores de experimentación y producción |
| Progreso | Bucket privado `learner-progress`, objetos por usuario | Eventos inmutables por usuario; evaluación en servidor; sin sobrescribir JSON legado |
| Escritura | `WritingStudio.tsx` | Rúbrica y versiones; autoevaluación separada |
| Audio | Grabaciones parciales y `useLessonAudio.ts` | Fuente explícita, alternativa textual, cancelación y espera limitada |

Los completados antiguos siguen siendo recorrido legado, nunca evidencia independiente inventada. No se cambia matrícula, agenda, pagos ni reservas. La progresión nueva es formativa y no certifica MCER.

## Arte verificado

| Ruta | Uso | Procedencia / permiso documentado |
|---|---|---|
| `public/stream/art/street.webp` | Ciudad / ambientación | Camilo Botero Sierra / Twinforge Studio; `public/stream/ART-CREDITS.md` |
| `public/stream/art/cargo.webp` | Puerto / logística | Mismos créditos; original Signal Run |
| `public/stream/art/newsroom.webp` | Redacción | Original Frecuencia Muerta, conversión documentada |
| `public/stream/art/vera.png` | Retrato de Vera | Original del propietario, adaptación educativa autorizada |
| `public/stream/audio/` | Voces existentes | `AUDIO-CREDITS.md`: 42 intervenciones, tres maestros WAV; no atribuir esos audios a diálogos nuevos |

Las situaciones nuevas son ficción educativa complementaria o casos cotidianos. El canon está en `Frecuencia Muerta/docs/01_CANON.md`.

## Compatibilidad de almacenamiento

Se conserva `<usuario>/english_screen.json` sin reinterpretar sus aciertos. La ampliación utiliza `<usuario>/english-learning/events/` dentro del mismo bucket privado. Cada evento se crea sin upsert. La sesión del servidor determina el usuario; el cliente no elige rutas de almacenamiento ni resultados. Reintentos con el mismo ID reconcilian el objeto existente. Los borradores son versiones inmutables; reiniciar abre un intento y no borra historia. No requiere recrear tablas ni ejecutar SQL destructivo.

La cola local se separa por ID de cuenta y se valida contra la sesión antes de enviarla. Guardado local, pendiente y confirmado tienen estados distintos. La proyección se deriva de eventos validados; una preferencia, temporizador o reproducción no produce evidencia independiente.

## Entrega de código — 17 de diciembre de 2026

La ampliación está integrada en el portal existente. No se modificaron matrícula, pagos, reservas ni reglas de agenda. No se publicó un despliegue ni se creó un sitio alternativo.

Accesos locales comprobados, con sesión del portal:

- `http://127.0.0.1:3034/portal/academico?modo=dirigido`
- `http://127.0.0.1:3034/portal/academico?modo=libre`
- `http://127.0.0.1:3034/portal/academico?modo=dirigido&unidad=A1-06`
- `http://127.0.0.1:3034/portal/academico?modo=libre&unidad=B1-01`
- `http://127.0.0.1:3034/portal/academico?modo=libre&unidad=C1-03`
- `http://127.0.0.1:3034/portal/academico?panel=aprender`
- `http://127.0.0.1:3034/portal/academico?panel=aprender&unidad=AA05`
- Paneles `recursos`, `videos` y `estrategias` en el mismo parámetro `panel`.

Los parámetros organizan la vista; no conceden permisos. Los enlaces anteriores con `episode` permanecen compatibles. Mi ruta y Explorar abren el mismo contenido, cursor, respuesta, borrador y evaluador.

## Cobertura contabilizada desde contenido

| Nivel | Posiciones | Redactadas e integradas | Actividades | Ítems principales | Recorrido completo en navegador |
|---|---:|---:|---:|---:|---|
| A1 | 12 | 12 | 72 | 312 | A1-06; mapa de A1-11 comprobado aparte |
| A2 | 12 | 12 | 72 | 312 | Sin partida completa individual de las doce |
| B1 | 12 | 12 | 72 | 312 | B1-01 |
| B2 | 12 | 12 | 72 | 312 | Sin partida completa individual de las doce |
| C1 | 12 | 12 | 72 | 312 | C1-03 |
| Total | 60 | 60 | 360 | 1.560 | Tres referencias completas |

Se añaden **325 ítems de recuperación/repaso**, contados aparte. Las **24 cápsulas AA01–AA24** también se cuentan aparte, con tres actividades sustanciales cada una; algunas incluyen varios casos de aplicación. Las quince orientaciones tienen correspondencia en `capsule-index.ts`. Crecimiento, pertenencia y propósito no se convierten en puntuaciones personales.

Las nuevas unidades usan once motores. Los siete motores anteriores permanecen en `ArcadePlayer.tsx`; al unir ambos conjuntos hay trece: se conservan `pairs`, `order`, `repair`, `sort`, `dialogue`, `evidence`, `listening` y se incorporan laboratorio, línea temporal, mapa, simulación, dictado segmentado y editor. No se cuenta `mixed` ni la autoescucha como motor adicional.

Las sesenta unidades tienen revisión inicial de autoría y validación automatizada de estructura, claves, variantes y referencias. Esa validación no equivale a una revisión editorial independiente ni demuestra la calidad de todas las interpretaciones posibles. Los ítems de respuesta abierta mantienen rúbrica, modelo posterior al borrador y autoevaluación; no reciben una nota automática de calidad.

El audio de los ítems nuevos es **síntesis identificada del navegador**, con segmentos, velocidad, pausa y alternativa escrita. No son grabaciones nuevas. Se conservan las 42 intervenciones grabadas del catálogo anterior; todos sus archivos existen. La disponibilidad de voces depende del dispositivo y no quedó verificada en teléfonos físicos.

## Archivos y responsabilidades

| Rutas | Responsabilidad |
|---|---|
| `app/portal/academico/page.tsx`, `components/stream/LearningHub.tsx` | Integración, modos, enlaces profundos, catálogo, favoritos, guardado y navegación |
| `lib/stream/curriculum.ts`, `curriculum-links.ts`, `pathway.ts` | Sesenta posiciones, dependencias sin ciclos y recomendación explicable |
| `lib/stream/units/`, `unit-authoring.ts`, `learning-registry.ts` | Contenido por unidad con carga diferida; referencias y bancos escritos |
| `lib/stream/learning-types.ts`, `content-validation.ts` | Contratos discriminados y validación runtime |
| `components/stream/LearningUnitPlayer.tsx`, `activities/` | Recorrido reanudable y mecánicas reales con controles de teclado |
| `components/stream/LearningFeedback.tsx`, `learning.module.css` | Feedback persistente, contraste, foco, móvil y movimiento reducido |
| `lib/stream/learning-evidence.ts`, `app/api/learning-events/route.ts` | Evaluación cerrada en servidor, apoyo, primer intento, transferencia y proyecciones |
| `lib/portal/learning-event-store.ts`, `components/stream/useLearningProgress.ts` | Eventos inmutables, idempotencia, cola por cuenta, reintento y conflictos |
| `lib/stream/placement.ts`, `app/api/learning-placement/route.ts`, `PlacementGuide.tsx` | Ubicación opcional: cuatro muestras por tramo, comprensión y construcción restringida |
| `lib/stream/learn-to-learn.ts`, `learning-mindsets.ts`, `learning-strategies.ts` | Veinticuatro cápsulas, quince orientaciones, estrategias y vínculo con inglés |
| `lib/stream/capsule-language.ts`, `CapsuleLanguage.tsx` | Explicación conceptual opcional en inglés y ejemplos por nivel; no se anuncia traducción íntegra de toda la cápsula |
| `lib/stream/learning-resources.ts`, `ExternalLearningResource.tsx` | Referencias, permisos y estado de revisión independientes |
| `lib/stream/legacy-learning-links.ts`, `SupplementaryLearning.tsx` | Correspondencia de 110 experiencias previas y accesos a Grammar, Spelling y apoyo |
| `lib/portal/account-storage.ts`, componentes de Grammar/Spelling y sus páginas | Separación de copias locales por usuario; confirmación de identidad al guardar |

## Compatibilidad y migración aditiva

No hay migración SQL pendiente: se reutiliza el bucket privado existente. Se verificó con una cuenta temporal que un estudiante no puede escribir directamente en el subárbol de eventos; el servidor autentica, evalúa y escribe. `scripts/learning-storage-check.cjs` repite esa comprobación y elimina la cuenta y sus datos de prueba.

Los IDs anteriores no cambian. Favoritos, capítulos, partidas y borradores remotos permanecen en sus objetos originales. El mapa de equivalencias enlaza esos recursos como apoyo y no convierte un completado antiguo en respuestas independientes. Las unidades nuevas tienen su identidad editorial propia porque incluyen un recorrido y una comprobación distintos; no se fusionan silenciosamente con un ejercicio breve anterior.

Grammar y Spelling usaban claves locales sin propietario. Se conservan esas claves, pero no se importan automáticamente a cualquier cuenta: no es posible atribuir con seguridad ese contenido local antiguo. El progreso remoto de la cuenta sigue cargándose. Si solo existe una copia local antigua sin sincronizar, su recuperación requiere identificar primero al propietario; no debe asignarse a la siguiente persona que inicie sesión.

Un reinicio crea otro intento sin borrar historial. Una respuesta revelada no recupera independencia al reiniciar. Las respuestas abiertas conservan versiones; un conflicto local/remoto permite elegir o guardar ambas. Los eventos pendientes se conservan por cuenta. Ante una incompatibilidad de versión/orden, la acción de reconciliar archiva la cola local y recarga el estado confirmado; no elimina los borradores.

Las fechas de eventos están en UTC y los intervalos 1/3/7/21 días se calculan con milisegundos UTC. Las fechas visibles de borradores usan la zona del dispositivo. No se envían recordatorios externos.

## Inventario y derechos

`deliverables/english-learning/inventory.json` contiene:

- 110 experiencias de English Screen vinculadas por objetivo a unidades, con IDs conservados.
- 221 cápsulas previas de Grammar, seis familias de Spelling y 93 recursos de apoyo: 320 elementos adicionales, sin inflar el conteo de unidades.
- Nueve archivos de `public/stream`, 53 recursos originales de los manifiestos de FRECUENCIA MUERTA y 42 segmentos de audio existentes. Las rutas de los recursos inventariados existen. El inventario de arte no supone revisión visual individual de todos ellos ni una nueva licencia.
- Quince candidatos externos con campos separados de descubrimiento, metadatos, contenido revisado, uso y permisos. Siete referencias de lectura se presentan como ampliación de consulta; no se importan sus textos. R08 quedó pendiente de lectura completa por la comprobación de acceso de la fuente.
- Siete videos candidatos; ninguno se anuncia como reproductor integrado, revisado o autorizado comercialmente. En cinco se localizaron metadatos; en Y06/Y07 queda pendiente verificación directa. No se anuncian duración, subtítulos ni timestamps desconocidos. Las cápsulas funcionan con enseñanza original aunque ninguna fuente externa cargue.

La licencia UNC NC-ND impide tratar su handout como contenido comercial propio. La consulta de las políticas de TED no es una licencia de integración. La licencia comunicada para Y07 no se presenta como confirmada. No se descargaron ni republicaron videos, transcripciones o materiales ajenos, ni se contactó a autores.

## Comprobaciones y límites de prueba

- **93 pruebas aprobadas**, cero fallos y cero omitidas, ejecutando el script `test` completo. Incluye screen, arcade, lessons, advanced, reglas académicas y 20 pruebas nuevas de dominio. La última recorre los pasos validados en servidor de las 60 unidades y las 24 cápsulas, utilizando claves conocidas; no es una partida de navegador ni una revisión editorial. Evidencia: `deliverables/english-learning/tests.txt`.
- **TypeScript aprobado** mediante `tsc --noEmit`; build Next 16.2.9 aprobado y paquete standalone preparado. Registro del build: `deliverables/english-learning/build.txt`. No existe script de lint configurado en este repositorio; no se declara un lint ejecutado.
- Cobertura: sesenta unidades, veinticuatro cápsulas y cero errores de contratos; `deliverables/english-learning/coverage.json` incluye el desglose real por nivel, motor, ítem, audio y recurso de recuperación.
- Navegador autenticado con cuentas temporales, tanto en desarrollo como en el paquete local de producción: A1-06, B1-01 y C1-03 de principio a fin; recarga, cambio de modo, acceso directo C1, cola tras fallo de red, reintento, idempotencia, aislamiento de dos cuentas y rechazo de identidad/resultado falsificados. Informe: `browser-check.json`. Las cuentas y eventos temporales se eliminaron al terminar.
- Mapa: orientación persistente, controles de teclado, 360 px y movimiento reducido. Ubicación A1: cuatro casos comprobados en servidor. Cápsula AA05: explicación opcional en inglés y ejemplo C1. Informe: `mechanics-browser.json`.
- Se observaron capturas reales de los flujos en escritorio, 768 px y 360 px. No se sustituye una prueba visual por leer CSS. No se hizo auditoría completa con lector de pantalla, teléfono físico ni reproducción de todas las voces disponibles.
- Las pruebas usan respuestas redactadas conocidas para recorrer los controles; no constituyen evaluación externa del inglés ni revisión editorial independiente.

## Alcance que debe mantenerse visible al continuar

La biblioteca está redactada e integrada; queda pendiente una revisión editorial independiente y una partida manual de las otras 57 unidades y de todas las cápsulas. No hay permiso audiovisual confirmado que habilite los siete videos externos como oferta integrada. No se implementó valoración automática de habla o pronunciación ni se simula revisión docente/IA.

El catálogo metacognitivo contiene M01–M18. Los disparadores automáticos implementados usan evidencia observable para M01, M02, M10, M11, M13 y M17, con máximo una intervención por actividad y dos por unidad. Los demás mensajes no se activan inventando confianza, comprensión oral, emociones o acciones que aún no se registran. Completar esos disparadores requiere instrumentar sus condiciones y acciones concretas; la existencia del texto no se contabiliza como esa funcionalidad terminada. Las 24 cápsulas sí enseñan y permiten practicar las quince orientaciones de forma explícita.

Para una siguiente revisión autorizada, usar `coverage.json` por ID; abrir cada unidad desde Explorar, revisar explicación/variantes/transferencias, y registrar observaciones sin modificar retrospectivamente eventos. Si cambia la habilidad o la clave, versionar el contenido y usar identidad nueva de ítem cuando corresponda. No borrar evidencia histórica ni afirmar que un booleano legado demuestra dominio.

## Comandos reproducibles

Desde la raíz del proyecto, con Node 22–24 y dependencias instaladas:

```powershell
npm run typecheck
npm test
npm run content:learning
node scripts/learning-inventory.cjs
npm run build
$env:PORT='3034'
npm start
```

En esta sesión Node se ejecutó desde `C:\Users\cbote\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe` porque no estaba en PATH. Los equivalentes ejecutados fueron `node_modules/typescript/bin/tsc --noEmit`, `node_modules/next/dist/bin/next build` y `scripts/prepare-standalone.mjs`.

Con el servidor local en 3034 y las variables reales de Supabase disponibles, `node scripts/learning-browser-check.cjs`, `node scripts/learning-mechanics-browser.cjs` y `node scripts/learning-storage-check.cjs` crean cuentas temporales de prueba y las eliminan al terminar. El runner de navegador usa el Playwright del runtime de Codex y Edge instalado, ruta explícita en cada script. No es una dependencia portable del proyecto todavía.

Una primera comprobación del standalone en el entorno restringido devolvió 401 porque la consulta de identidad a Supabase falló con `EACCES`; se reinició el servidor con acceso de red autorizado para verificar el flujo real. No se modificó la autorización para eludir ese fallo de entorno. La ejecución local no constituye publicación.
