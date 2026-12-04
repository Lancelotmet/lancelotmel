# LANCELOT MET — campaña y portal académico 2027

## Accesos

- Campaña: https://lancelotmet.com/prom2027
- Registro y matrícula: https://lancelotmet.com/matricula
- Portal académico: https://lancelotmet.com/portal/academico
- Administración: https://lancelotmet.com/admin/academia
- Recuperación y contraseña: https://lancelotmet.com/cuenta/acceso
- Los cinco accesos al portal del inicio apuntan a `/portal/academico`. `/portal` y el acceso antiguo `/login?next=%2Fportal` conducen al mismo portal de matrículas. Los destinos de administración, tienda y ejercicios existentes se conservan.
- El portal distingue cuentas sin matrícula, inscripciones pendientes y matrículas activas. Las pendientes pueden consultar matrícula/pagos y perfil; no se presentan como acceso académico confirmado. El resumen de las matrículas activas muestra reservas, Meet autorizado, materiales y progreso.
- Previsualización local: http://127.0.0.1:3017/prom2027 (`npm run dev -- -H 127.0.0.1 -p 3017`). Usar Node 22 o 24.

La administración requiere cuenta verificada y rol `admin`/`super_admin`. Los docentes reciben acceso exclusivamente a las cohortes asignadas. La cuenta administrativa autorizada es `cbotero@lancelotmet.com`; no se guardan contraseñas en este documento.

## Operación del centro

1. En **Inscripciones**, selecciona cohorte, nivel, jornada, fechas y estado. Consulta la referencia, preferencias y aceptación; corrige datos de contacto indicando el motivo. El seguimiento comercial no acredita un pago. La exportación CSV está protegida y auditada.
2. En **Calendario**, revisa el fin del semestre, períodos de cobertura, plantillas y festivos antes de generar sesiones. El inicio es el 5 de enero de 2027. La configuración inicial comprende seis períodos del día 5 al 4, hasta el 4 de julio. No se modifican períodos que ya tienen órdenes. La generación es idempotente; cambiar festivos o plantillas no cancela sesiones existentes silenciosamente.
3. En **Sesiones y asistencia**, filtra por fecha y registra el enlace `https://meet.google.com/abc-defg-hij`, docente y capacidad (máximo 20). El enlace solo se entrega al estudiante reservado desde 24 horas antes hasta finalizar la sesión. La confirmación de asistencia es individual y permite correcciones con motivo. Primera semana, matrícula tardía o cancelación del centro se resuelven mediante reserva excepcional auditada.
4. En **Materiales y actividades**, elige la lección y carga el archivo. Se guarda privado como borrador; revisa, añade instrucciones y publica. PDF, PPT/PPTX, imágenes, audio, video, TXT, DOCX y HTML autónomo están admitidos. Máximo 100 MB por archivo y 20 MB para HTML. La descarga es una opción separada. Las presentaciones se abren en un lector compatible mediante descarga autorizada; no hay conversión de PowerPoint en el navegador.
5. Los HTML deben incluir sus imágenes, estilos, sonidos y código en el propio archivo. Se ejecutan en un iframe aislado, sin cookies, acceso a la cuenta ni conexiones externas. No se admite un ZIP ni un sitio dependiente de CDN. Un juego que requiera esos recursos necesita empaquetarse como HTML autónomo antes de cargarlo.
6. En **Evaluaciones**, crea preguntas y opciones, respuesta correcta, puntos, ventana, duración opcional y criterio de aprobación. Publica cuando esté listo. Se conservan versiones, respuestas e intentos; nunca se entregan claves correctas al estudiante. Se permite reabrir con motivo auditado. Hay intentos ilimitados dentro de la ventana y un solo intento activo por estudiante/evaluación.
7. En **Promoción**, configura el umbral y evaluaciones relevantes. Al terminar el semestre, cierra académicamente y revisa la decisión. Sin criterios, cierre o notas suficientes, no se permite promover. Reprobar no bloquea materiales de otras clases cursadas.
8. En **Pagos y suscripciones**, consulta órdenes, pagos acreditados, incidencias, cobertura y autorización recurrente. La matrícula inicial cuesta $155.000 COP ($35.000 + $120.000); las renovaciones cuestan $120.000. La autorización recurrente no acredita un pago. El estudiante puede desactivarla en su cuenta, conservando lo pagado. No existe un botón para fingir aprobación de Mercado Pago.

Los recursos se habilitan únicamente por asistencia confirmada o autorización individual auditada. Pagar, reservar, abrir Meet, finalizar una sesión o aprobar un examen no desbloquea material futuro. Las reservas no se cancelan para eludir las 24 horas; el cambio de origen a destino es una transacción.

## Contrato de actividades HTML

La actividad puede enviar:

```js
parent.postMessage({type: 'lancelot.progress', version: 1, progress: 50, state: {checkpoint: 2}}, '*');
```

El portal comprueba ventana emisora y origen aislado, valida acceso en servidor y persiste el resultado. Al abrir, envía `lancelot.restore` con la versión 1 y el estado guardado. El juego debe manejarlo para restaurar su posición. El progreso del cliente no acredita asistencia ni notas de exámenes.

## Configuración externa

Los nombres están en `.env.academy.example`, sin secretos. El código y la producción deben apuntar al mismo proyecto Supabase. Ejecutar en orden las migraciones `20261203_academy.sql` y `20261203_academy_student_admin.sql`. El bucket `academy-private` permanece privado y las tablas/RPC académicas no están disponibles directamente para `anon` ni `authenticated`.

Mercado Pago requiere `MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_COLLECTOR_ID`, `MERCADO_PAGO_WEBHOOK_SECRET`, `MERCADO_PAGO_USE_SANDBOX` y `ACADEMY_PAYMENTS_ENABLED`. El 4 de diciembre de 2026 se verificó que el sitio publicado tiene pagos habilitados y crea un Checkout Pro de **producción** por $155.000 COP, con receptor real de Colombia, referencia y webhook académicos. No se completó ningún pago real. La configuración local conserva pagos deshabilitados, modo sandbox y un identificador de receptor anterior; no copiarla a producción. Los medios se ofrecen desde Checkout Pro según la cuenta; la recurrencia requiere un medio compatible y autorización separada.

El Blueprint de Render solicita los indicadores de pago por entorno (`sync: false`) para evitar que una sincronización restablezca producción a los antiguos valores de prueba. También declara `RESEND_FROM_EMAIL`; declararlo no confirma que su valor esté configurado ni que el dominio esté verificado. `/api/version` expone `academyAccessEmailConfigured` como indicador de presencia de clave y remitente, sin secretos; no equivale a entrega comprobada.

- Webhook HTTPS: `https://lancelotmet.com/api/academy/webhook`.
- Tópicos: `payment`, `subscription_preapproval`, `subscription_authorized_payment`.
- Verificación: HMAC de `x-signature`, ID y `x-request-id`; consulta posterior del recurso en la API; receptor, moneda, entorno, referencia e importe comprobados.
- No se acredita ningún pago por parámetros de retorno. Un evento repetido o antiguo no duplica cobertura.
- Un intento de creación de checkout/suscripción cuyo resultado sea incierto queda bloqueado para conciliación. No se crea otra autorización automáticamente; revisar el proveedor antes de resolverlo.
- Para correo: `RESEND_API_KEY` y `RESEND_FROM_EMAIL` verificado, además de `APP_URL=https://lancelotmet.com`. Si falta correo, la matrícula se conserva con entrega pendiente y puede reenviarse desde administración.
- En Supabase Auth, permitir `https://lancelotmet.com/auth/confirm` y `https://lancelotmet.com/cuenta/acceso` como retornos. Configurar el proveedor SMTP para invitaciones/recuperación si se requiere entrega fuera de las restricciones del servicio predeterminado.
- Google Meet se registra manualmente; no se inventan reuniones ni se requiere una nueva integración Google.

Documentación oficial consultada: [Checkout Pro](https://www.mercadopago.com.co/developers/es/docs/checkout-pro/overview), [crear suscripción](https://www.mercadopago.com.co/developers/es/reference/online-payments/subscriptions/create-preapproval/post), [gestionar suscripción](https://www.mercadopago.com.co/developers/es/reference/online-payments/subscriptions/update-preapproval/put) y [webhooks](https://www.mercadopago.com.co/developers/es/docs/subscriptions/additional-content/your-integrations/notifications/webhooks).

## Verificación

```powershell
npm run typecheck
npm test
npm run build
npm run test:headers
```

El arranque de producción establece un límite de encabezados de 64 KiB para admitir cookies de sesión fragmentadas junto con otras cookies del sitio. El límite predeterminado de Node (16 KiB) provocaba HTTP 431 antes de llegar a las rutas. La prueba `test:headers` levanta el servidor standalone real, comprueba encabezados sintéticos de hasta 60 KB, conserva el rechazo de peticiones mayores de 64 KiB y verifica que las rutas privadas sigan requiriendo sesión. No registra cookies reales ni modifica cuentas.

`node scripts/academy-portal-check.mjs` verifica los accesos del inicio, redirecciones antiguas, sesión real, vínculo de matrícula y aislamiento de datos con una cuenta ficticia temporal. Usa `TEST_BASE_URL` para seleccionar el servidor; elimina sus registros y no crea pagos ni envía correos. La pantalla de ingreso fue inspeccionada en escritorio y en un viewport móvil de 390 píxeles; esto no sustituye una revisión visual completa de todas las pestañas privadas.

`node scripts/academy-auth-check.mjs` comprueba con Supabase real el primer enlace de una cuenta nueva y el enlace de una cuenta existente, sesión del portal, uso único y rechazo de tokens inválidos. Genera enlaces sin enviarlos y elimina su cuenta temporal. Usa `TEST_BASE_URL` (por defecto local en 3017). El callback valida tokens con `type: 'email'`: Supabase devuelve un token `signup` cuando `generateLink({type:'magiclink'})` crea al alumno por primera vez; validarlo exclusivamente como `magiclink` impedía su primer ingreso. Esta prueba no verifica la entrega de correo.

`node scripts/academy-checkout-check.mjs` comprueba el checkout publicado (o `TEST_BASE_URL`) con una inscripción temporal: importe calculado por el servidor, receptor real, enlace de producción, exclusión de Efecty, reutilización de orden y rechazo de aprobación mediante parámetros de retorno. No paga ni envía correos. Expira su preferencia y elimina su inscripción y orden únicamente tras comprobar que no hay pagos asociados. Evidencia en `tmp/academy-checkout-audit.json`.

`tests/academy.sql` se ejecuta en PostgreSQL de QA dentro de una transacción que termina en rollback. `tests/academy-concurrency.mjs` utiliza solo PostgreSQL local en el puerto 55437 y elimina las filas de su propia ejecución. `scripts/academy-http-check.mjs` comprueba registros ficticios, consulta administrativa, CSV, autenticación, almacenamiento privado y permisos; limpia sus registros. Esta prueba supone pagos deshabilitados y no manda correos ni hace cobros.

La evidencia HTTP queda en `tmp/academy-http-evidence.json` (no versionada). Las pruebas de pagos verifican lógica y API simulada; no equivalen a una transacción completa en Mercado Pago. La revisión visual móvil no pudo completarse por un bloqueo de la herramienta de navegador y debe validarse antes de anunciarla como aprobada.

Después del push, comprobar que `/api/version` devuelve el SHA publicado, que `/prom2027` y `/matricula` responden y que las API privadas siguen rechazando acceso anónimo. Un push por sí solo no confirma el despliegue.
# Contacto e indicativos en matrícula

`/matricula` permite seleccionar país de residencia, buscar y elegir ciudad y
seleccionar por separado el país del indicativo telefónico. Colombia y +57 son
los valores iniciales. Si una ciudad falta en el catálogo, el formulario ofrece
una opción explícita y guarda `city_listed=false` para distinguirla.

El servidor valida la pertenencia de la ciudad al país y normaliza el teléfono
con `libphonenumber-js` antes de guardar. País, ciudad e indicativo se muestran
en Inscripciones y se incluyen en el CSV privado. Los registros anteriores
conservan sus datos y tienen los nuevos campos vacíos.

Migración: `supabase/migrations/20261204_academy_contact_location.sql`.
Aplicar solo esta migración: `node scripts/academy-db.mjs migrate-file 20261204_academy_contact_location.sql`.
Catálogo público bajo ODbL, fuente y revisión en
`public/data/locations/SOURCE.json`; se sirve por país para evitar cargar el
catálogo mundial en el navegador. Preparación: `node scripts/prepare-locations.mjs`.

Mercado Pago excluye el método `efecty` en las nuevas preferencias de academia
y tienda, conservando los demás métodos. Al reutilizar una orden académica
pendiente también actualiza su preferencia, sin duplicar la orden.
`node scripts/academy-disable-efecty.mjs --apply` actualiza y vuelve a consultar
las preferencias académicas vigentes accesibles con la credencial del servidor;
informa las inaccesibles por separado. Nunca realiza cobros.

Comprobación del formulario: `node scripts/academy-contact-check.mjs` con
`TEST_BASE_URL` apuntando a la previsualización o al sitio. Utiliza y elimina un
registro ficticio identificado; no crea órdenes ni envía correos.
