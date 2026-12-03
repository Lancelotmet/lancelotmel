# Frecuencia Muerta · Signal Run — demo pública

Muestra autorizada para `/prom2027#demo`, tomada del runner existente en
`Frecuencia Muerta/frecuencia-muerta-runner-a2`.

Premisa original: Camilo Botero Sierra · Twinforge Studio.

Se conservan el motor, las 32 preguntas, los 12 obstáculos, las tres vidas,
el límite de tres segundos y los créditos originales. Los cuatro recursos
visuales se convierten a WebP sin pérdida; no se distribuye la campaña RPG
ni archivos privados del portal.

La landing carga el juego al pulsar Jugar la demo, en un iframe con
`sandbox="allow-scripts"`, sin acceso al origen del portal. `demo.js` mantiene
los resultados únicamente en memoria durante la visita. Cerrar el juego
descarga el iframe y termina la partida. Escape permite salir incluso con
el foco dentro del juego. El mensaje de salida se acepta solo desde ese iframe.

Para volver a preparar los archivos desde la carpeta original:
`node scripts/prepare-signal-run-demo.mjs`.
Los archivos generados se incluyen en Git; producción no necesita la carpeta original.

Pruebas del motor distribuido: `node --test tests/signal-run.test.cjs`.
