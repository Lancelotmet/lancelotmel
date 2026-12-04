# Tu taller de inglés

Biblioteca auxiliar privada: `/portal/apoyo`. Administración: `/admin/academia/apoyo`.

## Contenido y taxonomía

`catalog.json` es la fuente de publicación. `source/` contiene la redacción original de guías, formas verbales, sentidos de expresiones, conversaciones y preguntas. `scripts/build-support-content.py` transforma estas fuentes sin acceder a servicios externos. Las interfaces no contienen el banco editorial.

El inventario validado reúne **93 recursos**: 24 guías, cinco herramientas de referencia, 24 conversaciones, 24 series, ocho juegos y ocho descargables. Dentro de las referencias hay 120 verbos (59 irregulares o con variantes), 60 sentidos de expresiones con partículas, nueve modales principales y cinco construcciones relacionadas. Pronombres y to be tienen herramientas propias.

Las series contienen **240 preguntas distintas por ID y texto**: ocho familias × tres niveles × diez preguntas. Incluyen 56 preguntas de to be, 24 de pronombres, 48 de modales y 40 de phrasal verbs. Los juegos reutilizan preguntas pertinentes y añaden 18 casos propios de encargos, reparaciones y radio. Estos casos, las comprobaciones de guías y las preguntas de comprensión no inflan el recuento de 240.

| Eje | IDs controlados |
| --- | --- |
| Tema principal y secundarios | `first-steps`, `pronouns`, `be`, `verbs`, `routines`, `questions`, `modals`, `phrasal`, `vocabulary`, `conversation`, `reading`, `strategies` |
| Nivel | `A1`, `A2`, `B1` |
| Habilidad | `listen`, `read`, `write`, `interact`, `pronunciation` |
| Situación | `introductions`, `home`, `study`, `work`, `shopping`, `cafe`, `transport`, `help`, `leisure` |
| Formato | `guide`, `reference`, `cards`, `conversation`, `selection`, `fill`, `drag`, `order`, `match`, `classify`, `listen`, `dialogue`, `minigame`, `download` |
| Ayuda | `guided`, `supported`, `independent` |
| Estado editorial | `draft`, `review`, `published` |
| Colección | `start`, `foundations`, `verbs`, `conversation`, `practice`, `games`, `downloads`; `personal` es una vista del progreso y favoritos |

Los estados personales se derivan del nivel de matrícula, progreso versionado y favoritos. Un recurso mantiene su ID aunque aparezca en varias colecciones. El esquema completo está en `lib/support/schema.ts`; la validación cruzada, en `lib/support/validation.ts`.

## Permisos y datos

- `SUPPORT_ON_ENROLLMENT`: exige matrícula propia activa o completada, cobertura vinculada a un pago aprobado y orden aprobada de esa matrícula. Cuenta, estado activo aislado o autorización recurrente no bastan.
- `CURRICULAR_AFTER_ATTENDANCE`: conserva el acceso existente mediante asistencia confirmada y las excepciones administrativas auditadas del portal. Practicar en la biblioteca no escribe asistencia, exámenes, promociones ni desbloqueos.
- Todas las tablas auxiliares tienen RLS y no conceden acceso directo a roles del navegador. La API valida identidad, origen, propiedad de práctica, versión y pertenencia de pregunta. La corrección se calcula en servidor.
- Intentos identificados por UUID son idempotentes. Las pistas, soluciones y correcciones asistidas se conservan en la práctica. Consultar una solución nunca se convierte en resolución independiente por recargar.
- El estado se guarda en `lm_support_progress`, `lm_support_runs`, `lm_support_attempts`, `lm_support_favorites` y `lm_support_preferences`. Las versiones anteriores conservan su historial.
- Los juegos guardan una copia de las preguntas de su versión. Cambiar una serie no altera silenciosamente una partida de otra versión.
- Los archivos empaquetados viven en `content/support/media`, fuera de `public`. Las cargas posteriores usan el bucket privado `academy-private`. `/api/academy/support/media/[id]` exige matrícula acreditada y archivo publicado, o rol administrativo para previsualizar.

## Edición y publicación

1. Abre la administración de biblioteca y selecciona un recurso. El editor muestra el documento completo, con historial de versiones.
2. Para crear uno nuevo, copia un documento del mismo tipo y cambia `id` y `slug`. Conserva IDs cuando corrijas el mismo recurso o pregunta.
3. Puedes importar un JSON con un documento o una lista de hasta 250. Importa verbos y expresiones dentro de `body.entries` de su herramienta; así conservas una referencia consultable y evitas llenar el catálogo con cientos de tarjetas.
4. Las preguntas incluyen contexto, instrucción, respuestas aceptadas, distractores, cuatro ayudas, explicación y otro caso equivalente. Las contracciones y la puntuación solo son objetivos estrictos si sus banderas lo indican.
5. En una conversación, edita personaje, inglés, traducción y unidades de sentido de cada intervención. El orden y la cantidad de palabras de los idiomas pueden diferir.
6. Valida y previsualiza. Guarda como borrador o revisión. Publicar crea una versión nueva y cambia la versión visible del recurso. Guardar el mismo documento no duplica versiones.
7. Retirar un recurso oculta su versión pública y conserva el historial. Primero resuelve los enlaces de otros recursos que lo recomiendan.

El editor permite cambiar las etiquetas visibles manteniendo sus IDs. Ampliar el vocabulario controlado requiere actualizar el esquema y la carga de taxonomía; no se aceptan etiquetas arbitrarias que fragmenten los filtros.

## Audio y accesibilidad

Actualmente se utiliza **síntesis del navegador**, identificada en la interfaz. No se ha configurado un proveedor externo de voz profesional ni se simulan marcas por palabra. La voz depende del dispositivo; ante fallos permanecen el texto y la navegación manual.

Cada unidad bilingüe se resalta mediante `SpeechSynthesisUtterance.onstart/onend`. Pausar cancela la frase y retomarla vuelve a su inicio. El modo de turnos se detiene antes de la intervención del estudiante. No se reproduce automáticamente.

Para una grabación, carga un archivo por intervención, coloca su ID en `audioRef` e introduce `start` y `end` reales en segundos para cada segmento. El reproductor usa el reloj de `HTMLAudioElement`; pausa y retoma la posición exacta. Comprueba las marcas en la previsualización. Los archivos distintos reciben nuevos IDs para conservar versiones anteriores.

Las piezas también se ordenan con botones; emparejar y clasificar permite seleccionar origen y destino con toque o teclado. Hay foco visible, controles nativos, reducción de movimiento y pausa del juego al ocultar la pestaña.

## Archivos y procedencia

Ocho escenas editoriales originales se generaron con la herramienta integrada `image_gen` para presentaciones, casa, estudio, trabajo, tienda, café, transporte y ayuda. Se convirtieron a WebP y están en `content/support/media/{welcome,home,study,work,shop,cafe,transport,help}.webp`. El manifiesto registra dimensiones, descripción y SHA-256. El conjunto exacto de prompts se conserva en `image-generation-prompts.txt`.

Los juegos usan escenarios y atlas originales encontrados en `public/demos/signal-run/assets/` y en el paquete del usuario `Frecuencia Muerta/frecuencia-muerta-a2/assets/`. Se preservan los rectángulos del atlas original y el escalado sin suavizado. Crédito: Camilo Botero Sierra / Twinforge Studio. No se atribuye a esta biblioteca la campaña completa del videojuego.

Los ocho PDF originales se generan con ReportLab desde el catálogo. Las copias de entrega están en `output/pdf`; las copias servidas con autorización, en `content/support/media`. Son ocho documentos y 37 páginas en total, revisadas visualmente. El archivo de verbos y el de expresiones son referencias extensas.

La revisión editorial contrastó las distinciones gramaticales con [Cambridge: verbos con partículas](https://dictionary.cambridge.org/grammar/british-grammar/phrasal-verbs) y [British Council: modales de permiso y obligación](https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/modals-permission-obligation). La redacción, ejemplos, traducciones, conversaciones y actividades son originales.

## Cargas y comprobaciones

Con Node 22–24 y Python con ReportLab/Pillow/pypdf:

```powershell
python scripts/build-support-content.py
python scripts/build-support-pdfs.py
npm run test:support
npm test
npm run build
```

Migraciones: `20261204_academy_weekly_reservations.sql`, `20261205_academy_support_library.sql` y `20261205_academy_support_catalog_view.sql`. Se aplican después del esquema académico existente.

```powershell
node scripts/seed-support.mjs --local-sql
# Aplicar tmp/support-seed.sql solo a la base local de pruebas.
psql -h 127.0.0.1 -p 55437 -U academy_test -d postgres -v ON_ERROR_STOP=1 -f tests/support-access.sql
node scripts/seed-support.mjs --production
```

La carga de producción usa las credenciales locales configuradas, conserva archivos con identidad estable y publica mediante la función de versionado. No imprime secretos. No vuelvas a generar un archivo publicado con bytes distintos bajo el mismo ID: crea una nueva identidad multimedia y referencia esa nueva versión.

`scripts/support-ui-check.mjs` usa componentes reales con fixtures locales; completa las ocho mecánicas. `scripts/support-audio-check.mjs` verifica eventos de síntesis controlados y el reloj de audio nativo. `scripts/support-api-check.mjs` usa cuentas y evidencia de pago sintéticas aisladas para probar la API y las pantallas autenticadas; no llama a Mercado Pago ni envía correos y elimina sus registros en `finally`. Requiere acceso autorizado a Supabase.

Las rutas de revisión temporal solo se crean para desarrollo, no se publican y se eliminan al terminar cada prueba. Resultados y capturas: `deliverables/support-review/`. La prueba sintética de matrícula no representa un cobro real de Mercado Pago.
