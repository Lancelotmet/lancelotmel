# El inglés como actividad principal

Revisión del 17 de diciembre de 2026, a partir de la observación del propietario: las clases estaban dando demasiado protagonismo a las estrategias de aprendizaje.

## Diagnóstico y corrección

`unit-authoring.ts` añadía a todas las unidades una activación genérica sobre estrategias, una predicción sin referencia concreta al idioma y una justificación obligatoria del proceso. `LearningUnitPlayer` plegaba la explicación lingüística, mientras `LearningHub` y `LearningStrategyCard` daban visibilidad principal al complemento metacognitivo.

Ahora las 60 unidades declaran qué inglés enseñan: estructura, función o recurso léxico. Cada una incluye un ensayo escrito propio, con consigna, variantes, traducción y explicación lingüística. La activación solicita usar inglés; las predicciones se refieren a las relaciones concretas de la clase. Las explicaciones de forma, significado y uso aparecen abiertas, junto con ejemplos bilingües y reproducción inglesa bajo acción del usuario.

Los mindsets permanecen en las 24 cápsulas y en apoyos desplegables opcionales. Las reflexiones no bloquean el checkpoint. Las estrategias de la biblioteca anterior también quedan plegadas. Abrir voluntariamente una intervención registra su presentación; no se registra como leída cuando sigue cerrada.

## Cobertura

| Nivel | Unidades con foco lingüístico y ensayo | Actividades principales conservadas | Ítems principales conservados |
|---|---:|---:|---:|
| A1 | 12 | 72 | 312 |
| A2 | 12 | 72 | 312 |
| B1 | 12 | 72 | 312 |
| B2 | 12 | 72 | 312 |
| C1 | 12 | 72 | 312 |

Los 60 ensayos iniciales son práctica adicional; no inflan el contador de 1.560 ítems principales. En C1 se explicita el lenguaje de atribución, cautela, registro, inversión, condiciones y mediación, además del razonamiento que sirve para comunicarlo.

## Evidencia y compatibilidad

- La comparación del ensayo admite variantes declaradas, mayúsculas, espacios y comillas tipográficas. Ante una redacción distinta pide comparar, sin declarar incorrecto todo inglés no previsto.
- El intento se conserva por cuenta, unidad, intento y paso en este dispositivo, y se envía al continuar mediante el registro existente de acciones. No crea evidencia independiente ni una nota de pronunciación.
- IDs de pasos, orden, ítems y evaluadores del checkpoint permanecen estables; el cambio es de enseñanza y presentación. No se reinterpretan respuestas históricas. No hay migración SQL.
- Se conservan los controles de acceso, progreso, borradores, favoritos y recorrido previo. No se modifican pagos, matrícula ni reservas.

## Verificación reproducible

- `npm test`: 102 pruebas, incluidas cobertura de los 60 ensayos, variantes, conservación de la morfología objetivo y ausencia de crédito independiente por el ensayo.
- `npm run typecheck` y `npm run build`.
- `node scripts/english-priority-browser-check.cjs`: un recorrido representativo por nivel, respuesta y comparación, persistencia, recarga, cambio de modo, explicación visible y navegación opcional por teclado. Añadir `--production` para producción.
- `$env:LEARNING_QA_REPORT='english-priority'; node scripts/learning-browser-check.cjs`: recorridos completos A1-06, B1-01 y C1-03 con las puertas de práctica existentes y recuperación de errores de red.

Los resultados de esta ejecución se guardan en `deliverables/english-priority/`. La prueba automática no equivale a una revisión lingüística externa de cada ítem ni a una comprobación de pronunciación. No se anuncia voz grabada donde se usa síntesis del navegador.
