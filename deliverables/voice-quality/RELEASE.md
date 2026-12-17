# Corrección de reproducción de voz · 17 diciembre 2026

## Cambios

- La selección automática prioriza voces Natural/Neural, después mejoradas/Google/Online. Los personajes solo alternan entre voces de la mejor categoría disponible. Se conserva una elección explícita del estudiante.
- Selector y prueba de voz inglesa/española; preferencia de dispositivo sin datos personales. Velocidad normal por defecto; las preferencias anteriores de velocidad se conservan.
- Un único reproductor para ejemplos, clases, actividades y respaldo de recursos de apoyo. Conserva frase completa, segmenta textos largos por oraciones, pausa, cancela la reproducción anterior y descarta respuestas tardías.
- Audio preparado existente reutilizado solo para palabras coincidentes y tiempos reales; nunca una frase parecida como sustituto.
- 60 resúmenes de enseñanza en español y 24 resúmenes de cápsulas, escritos para locución. Los ejemplos ingleses se reproducen por separado con voz inglesa. Se sustituyó la lectura indiscriminada del texto bilingüe por estos resúmenes; el texto completo permanece visible.
- La prueba de voz no genera evidencia. La escucha de una actividad se registra al recibir el evento de inicio de reproducción, no al pulsar ni al cargar. Fallos conservan respuesta y alternativa textual.

## Límite real del proveedor

Se consultó la voz pública Chelsey (ACTIVE). La primera generación fue rechazada con HTTP 402, `insufficient_credit`: saldo mensual gratuito insuficiente. No se reintentó ni se contrató un plan. No se produjeron nuevos archivos.

`node scripts/prepare-learning-audio.cjs` deja en `tmp/learning-audio/plan.json` los guiones originales: 325 textos únicos, 18.807 caracteres, tres partes inferiores a 10.000 caracteres. Incluyen escuchas y ejemplos de las 60 unidades y 24 cápsulas. Ninguno de esos 325 textos completos coincide con las grabaciones anteriores; un segmento sí tiene coincidencia reutilizable. No se anuncian como 325 audios preparados.

Se mantienen los tres WAV y las 42 intervenciones HeyGen anteriores. La naturalidad del resto sigue dependiendo de las voces instaladas/disponibles en el navegador. El selector permite escoger una alternativa y avisa cuando la opción es básica. La clasificación por nombre es una preferencia práctica, no una medición acústica.

Para completar el reemplazo uniforme pendiente: habilitar saldo compatible en el servicio ya conectado y generar cada parte una sola vez; conservar respuesta, archivo y marcas temporales; comprobar palabras/timestamps contra el plan; escuchar y revisar cada toma antes de incorporarla. El portal no depende de una API de pago durante el uso.

## Verificación

- `node --test tests/voice-quality.test.cjs tests/english-screen.test.mjs`: selección, idiomas, preferencias, puntuación y números, coincidencia de clips, archivos existentes y cobertura de narraciones.
- `node scripts/voice-browser-check.cjs`: cuenta temporal, selectores, recarga, pausa, fallo, ausencia de voz, cancelación, carga, eventos de escucha, transcripción, móvil 360px y decodificación WAV. Cuenta y eventos eliminados al terminar.
- Las callbacks de síntesis se simulan en la prueba de comportamiento. No constituye escucha humana ni valoración acústica de todas las voces del sistema. Las capturas local y producción permiten revisión visual independiente.
- Build, suite completa, versión desplegada y prueba productiva se registran en los reportes de este directorio. No hay migración SQL.
