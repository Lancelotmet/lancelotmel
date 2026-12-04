# LANCELOT · Currículo Prom 2027

Implementación local lista para revisión. No se ha publicado a producción.

## Previsualización

El build terminado está disponible mientras siga activo el servidor local:

http://127.0.0.1:3017/prom2027#programa

Para abrir directamente B1: http://127.0.0.1:3017/prom2027?level=B1#programa

Capturas del build, revisadas visualmente:

- [Entrada a la sección en escritorio](programa-A1-1440.png)
- [Mapa y detalle en escritorio](mapa-A1-1440.png)
- [Mapa en tableta](mapa-A1-768.png)
- [Entrada en móvil de 360 px](programa-A1-360.png)
- [Unidad con misión y evidencia en móvil](unidad-abierta-A1-360.png)
- [Misión final B1 en escritorio](mision-B1-1440.png)
- [Misión final B1 en móvil](mision-B1-390.png)

## Resultado

Los dos recorridos conservan sus seis módulos y 24 unidades, con códigos estables, orden y contenido completo. Se pueden consultar capacidades, misiones, evidencias, mindsets, transferencia, retos, capacidades de cierre, apoyos, dimensiones y misiones finales. El JSON original se utiliza como fuente única; los dos DOCX originales están disponibles como descargas reales.

El selector actualiza todo el recorrido y los enlaces de matrícula, incluida la navegación, los precios y el botón fijo móvil. Se conservan los parámetros de procedencia, jornada y modalidad de renovación existentes. La campaña predeterminada es prom2027 cuando no hay otra procedencia definida.

La exploración pública no registra aprendizaje ni habilita materiales. Se conservan las condiciones académicas, precios, fechas y el flujo existente de Mercado Pago. Esta entrega no modifica el backend de pagos, la autenticación ni los permisos del portal.

## Archivos de esta entrega

Modificados:

- `app/prom2027/page.tsx`: integra el recorrido y el estado compartido de nivel.
- `components/academy/AcademyShell.tsx`: acceso «Tu recorrido» y matrícula con nivel.
- `components/academy/CampaignLink.tsx`: conserva selección y procedencia en los enlaces.
- `components/academy/academy.css`: ajustes de navegación móvil.
- `package.json`: incorpora las pruebas del currículo.

Añadidos:

- `content/academy/curriculo-2027.json`: copia íntegra de la fuente estructurada.
- `components/academy/Curriculum.tsx`: experiencia pública de ambos niveles.
- `components/academy/Curriculum.module.css`: composición y estados adaptables.
- `components/academy/CampaignProvider.tsx`: selección compartida y URL estable.
- `lib/academy/campaign-navigation.ts`: contrato de navegación reutilizable.
- `public/programas/LANCELOT_Programa_Curricular_A1_2027.docx`.
- `public/programas/LANCELOT_Programa_Curricular_B1_2027.docx`.
- `tests/academy-curriculum.test.mjs`: integridad y contrato de matrícula.
- `scripts/curriculum-check.mjs`: revisión automatizada de interfaz local.
- `deliverables/curriculum-review/`: informe, resultados y capturas.

Los demás recursos y documentos no versionados que ya estaban en el repositorio se conservaron.

## Validación

- Compilación Next.js, preparación standalone y comprobación TypeScript: correctas.
- Suite del proyecto: 30 pruebas aprobadas.
- Interfaz sobre el build local: 16 grupos aprobados, cero errores de página; resultados en [checks.json](checks.json).
- Anchos comprobados: 360, 390, 768 y 1440 px.
- En ambos niveles y en cada ancho: módulos y unidades completos, correspondencia de textos, apoyos, misión final, enlaces y documentos descargables.
- Navegación por teclado, foco visible, ausencia de desbordamiento horizontal y posición estable al cambiar el nivel.
- Matrícula real abierta desde el CTA de B1: el formulario recibe B1 y conserva la procedencia. No se envió una inscripción ni se efectuó un cobro.
- Descargas contrastadas byte por byte con los documentos servidos.
- `git diff --check`: sin errores; únicamente avisos de normalización LF/CRLF.

SHA-256 del JSON integrado, idéntico al paquete original:

`AA5AF5355EF4EB24209ED5276305994223B50510B1FE3B569B3388E21F3B72A1`

## Repetir las comprobaciones

Con Node.js 22 o 24 activo, desde la raíz del repositorio:

```powershell
npm test
npm run typecheck
npm run build
$env:PORT = '3017'
$env:HOSTNAME = '127.0.0.1'
npm start
```

En otra terminal, con Playwright disponible y Chrome instalado:

```powershell
$env:TEST_BASE_URL = 'http://127.0.0.1:3017'
# Entorno utilizado en esta revisión; no añade dependencias al proyecto.
$env:PLAYWRIGHT_MODULE = 'C:/Users/cbote/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
node scripts/curriculum-check.mjs
```

La revisión automatizada solo admite un servidor local y no envía pagos ni matrículas. Las capturas se regeneran dentro de esta carpeta.
