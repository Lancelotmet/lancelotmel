# LANCELOT MET · el portal también forma parte de tu curso

Estado: lista para revisión local, sin publicación a producción.

Previsualización: [abrir /prom2027](http://localhost:3022/prom2027).

## Experiencia

- Nueva entrada: «Tu inglés también avanza entre clases», selección A1/B1 y matrícula con procedencia conservada.
- Vista previa navegable: Mi inicio, Biblioteca de apoyo, Escucha y conversa, Practica y juega, Mi agenda y Material de mis clases. Los nombres, horarios y selecciones están identificados como ejemplos.
- Ocho beneficios vinculados a capacidades implementadas del portal, sin precios ficticios de bonos.
- Muestras públicas originales: relación I + am, conversación bilingüe y actividad con error, pista, corrección y reintento. Reutilizan el reproductor del producto con texto preparado para esta landing.
- Tres momentos de acceso y tres pasos de matrícula. Se conserva el primer período de cobertura aunque el pago se realice antes de comenzar.
- Resumen «Tu curso incluye», total inicial de $155.000 COP, mensualidad posterior de $120.000 COP, acceso para matriculados y preguntas frecuentes.
- Programa A1/B1, horarios, condiciones académicas y demo pública de Signal Run conservados.

## Cantidades y privacidad

Las cantidades proceden de una consulta al catálogo publicado, no de los objetivos del encargo. El [resumen público](../../content/academy/support-public-summary.json) conserva únicamente recuentos, fuente y fecha de verificación: 93 recursos, 24 guías, 120 verbos, 60 phrasal verbs, 24 conversaciones, 24 series con 240 preguntas únicas, ocho juegos y ocho PDF.

Para actualizarlo después de publicar contenido, ejecutar `node scripts/sync-support-public-summary.mjs` con las credenciales de servidor configuradas y revisar el JSON resultante. La landing sirve esta instantánea estática: no consulta Supabase por visitante ni exporta el catálogo privado.

Las muestras no contienen cuentas reales, archivos privados, enlaces Meet, reservas reales, credenciales ni respuestas de exámenes. Los cambios en la vista previa solo existen en la pantalla y desaparecen al recargar.

El audio es síntesis del navegador, identificada como tal. El resaltado sigue eventos reales de inicio y fin de cada unidad de sentido; pausa, repetición y velocidad están disponibles. No se anuncia una voz profesional externa. La alternativa textual permanece disponible.

## Capturas y comprobaciones

- [Entrada móvil](hero-360.png), [tableta](hero-768.png), [escritorio](hero-1440.png).
- [Portal móvil](portal-360.png) y [escritorio](portal-1440.png).
- [Biblioteca con captura del producto real](real-library-1440.png), disponible también dentro de la vista previa.
- [Práctica móvil](practice-360.png), [respuesta con explicación](practice-1440.png), [audio bilingüe](audio-1440.png).
- [Inversión móvil](investment-360.png), [landing completa](landing-1440.png).
- [Resultados de interacción](checks.json): seis vistas en 360/768/1440, teclado, muestras, audio, precios, políticas, enlaces y conservación de nivel/campaña/UTM/jornada. Cero consultas a APIs privadas o Supabase durante el recorrido público.

La prueba de audio utiliza eventos controlados del navegador para verificar sincronización. No certifica la calidad de las voces instaladas en cada dispositivo.

Validación final: compilación de Next.js y 49 pruebas automatizadas correctas; diez comprobaciones de la landing, revisión visual en 360/768/1440 px y 15 comprobaciones autenticadas contra Supabase. La demo pública del juego se comprobó al abrir, iniciar, pausar y cerrar; esta comprobación no equivale a completar el juego. Las ocho partidas del portal se verificaron por separado en la regresión de biblioteca.

## Archivos

- `app/prom2027/page.tsx`: composición y textos comerciales.
- `components/academy/PortalShowcase.tsx` y `.module.css`: presentación, seis vistas, muestras y accesos.
- `content/academy/portal-preview.ts`: contenido público original y preguntas frecuentes.
- `content/academy/support-public-summary.json`: recuentos verificados, sin datos privados.
- `components/academy/AcademyShell.tsx` y `academy.css`: navegación y cabecera móvil.
- `components/support/AudioPlayer.tsx`: presentación de audio para la muestra pública.
- `public/prom2027/portal-biblioteca.png`: captura real revisada, sin datos personales ni archivos privados.
- `scripts/{sync-support-public-summary,portal-landing-ui-check}.mjs`: actualización editorial y comprobación reproducible.

También se entrega la [optimización de tráfico del portal](../traffic-review/README.md). No se ha publicado ninguno de estos cambios.
