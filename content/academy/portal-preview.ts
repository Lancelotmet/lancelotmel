import type {SupportLine} from '@/lib/support/schema';

// Original public teaching sample. Never imports a private resource, file or answer bank.
export const publicConversation:SupportLine[]=[
 {id:'public-line-1',speaker:'Alex',en:"Hi, I'm Alex. Is this your first class?",es:'Hola, soy Alex. ¿Es tu primera clase?',audioRef:'browser:public-line-1',segments:[{id:'public-segment-1',en:"Hi, I'm Alex.",es:'Hola, soy Alex.'},{id:'public-segment-2',en:'Is this your first class?',es:'¿Es tu primera clase?'}]},
 {id:'public-line-2',speaker:'Lina',en:"Yes, it is. I'm a little nervous.",es:'Sí. Estoy un poco nerviosa.',audioRef:'browser:public-line-2',segments:[{id:'public-segment-3',en:'Yes, it is.',es:'Sí.'},{id:'public-segment-4',en:"I'm a little nervous.",es:'Estoy un poco nerviosa.'}]},
 {id:'public-line-3',speaker:'Alex',en:"Me too. We can practise together.",es:'Yo también. Podemos practicar juntos.',audioRef:'browser:public-line-3',segments:[{id:'public-segment-5',en:'Me too.',es:'Yo también.'},{id:'public-segment-6',en:'We can practise together.',es:'Podemos practicar juntos.'}]},
 {id:'public-line-4',speaker:'Lina',en:"Good idea! I'm ready to try.",es:'¡Buena idea! Estoy lista para intentarlo.',audioRef:'browser:public-line-4',segments:[{id:'public-segment-7',en:'Good idea!',es:'¡Buena idea!'},{id:'public-segment-8',en:"I'm ready to try.",es:'Estoy lista para intentarlo.'}]},
];

export const portalViews=[
 {id:'home',label:'Mi inicio',title:'Un punto de partida que es tuyo.',description:'Encuentra tus próximas clases y vuelve a lo que estabas practicando. Un lugar para organizar el siguiente paso.'},
 {id:'library',label:'Biblioteca de apoyo',title:'Una duda. Muchas maneras de resolverla.',description:'Consulta referencias, descubre una guía o busca una expresión. Recomendaciones por nivel y apoyo A1, A2 y B1 para explorar.'},
 {id:'listen',label:'Escucha y conversa',title:'Escucha el inglés. Comprende el mensaje.',description:'Sigue la frase que suena y su equivalente en español. Repite una intervención, reduce la velocidad o practica tu turno.'},
 {id:'play',label:'Practica y juega',title:'Intenta, recibe una pista y vuelve a probar.',description:'Actividades con explicaciones y misiones cortas con el mundo visual de Frecuencia Muerta. El apoyo acompaña tu intento.'},
 {id:'agenda',label:'Mi agenda',title:'Hazle espacio a tu inglés.',description:'Organiza las tres clases diferentes de la semana. Elige entre las sesiones publicadas y confirma según disponibilidad.'},
 {id:'materials',label:'Material de mis clases',title:'Lo que aprendes se queda contigo.',description:'La asistencia confirmada abre los recursos de esa lección. Tu biblioteca auxiliar sigue disponible de forma independiente.'},
] as const;

export const portalBenefits=[
 {id:'tools',title:'Tu caja de herramientas del inglés',text:'Pronombres, to be, verbos, phrasal verbs, modales y expresiones. Consulta una forma, escucha un ejemplo y llévalo a una situación.'},
 {id:'listen',title:'Conversaciones que puedes seguir',text:'Diálogos bilingües con resaltado por frases. Puedes repetir, cambiar la velocidad y mostrar u ocultar el español.'},
 {id:'practice',title:'Práctica con ayuda',text:'Selecciona, completa, ordena, empareja y arrastra. Hay pistas, ejemplos y explicaciones para entender cómo corregir.'},
 {id:'games',title:'Misiones para ponerlo en acción',text:'Juegos cortos con gráficos de Frecuencia Muerta. Usa el inglés para conectar, reconstruir mensajes y resolver situaciones.'},
 {id:'files',title:'Material para consultar',text:'Fichas PDF de apoyo desde la matrícula confirmada. Los archivos de cada clase se habilitan según tu asistencia.'},
 {id:'agenda',title:'Tu semana organizada',text:'Reserva sesiones, revisa tus horarios y encuentra el acceso a Google Meet desde 24 horas antes de la clase reservada.'},
 {id:'progress',title:'Tu avance a la vista',text:'Retoma actividades, guarda favoritos y reconoce tu práctica. El portal distingue respuestas independientes y respuestas con ayuda.'},
 {id:'exams',title:'Evaluaciones con oportunidades',text:'Consulta las fechas e intenta de nuevo dentro de cada ventana publicada. Un resultado bajo no detiene los contenidos siguientes.'},
] as const;

export const portalFaq=[
 ['¿Qué recibo al confirmar mi matrícula?','Al acreditar el pago de matrícula y primer mes se habilita tu acceso personal al portal y a la biblioteca auxiliar publicada. Las reservas y evaluaciones siguen el calendario del curso; los materiales de clase requieren asistencia confirmada.'],
 ['¿Puedo practicar antes de la primera clase?','Sí. Si pagas antes del inicio, puedes usar el apoyo publicado desde tu matrícula confirmada. Tu primer pago conserva la cobertura del primer período académico: del 5 de enero al 4 de febrero de 2027.'],
 ['¿Qué incluye la biblioteca de apoyo?','Guías, referencias de pronombres, to be, verbos, phrasal verbs y modales; conversaciones bilingües, prácticas con ayudas, juegos y fichas PDF. Se recomienda según tu nivel y puedes explorar el apoyo de A1, A2 y B1.'],
 ['¿Cómo funcionan las conversaciones bilingües?','Puedes reproducir y repetir intervenciones, cambiar la velocidad y ver ambos idiomas. El resaltado acompaña la frase que se está reproduciendo. Actualmente se utiliza voz del navegador; si no está disponible, puedes seguir el texto y avanzar manualmente.'],
 ['¿Las actividades tienen pistas y explicaciones?','Sí. Puedes pedir una pista, ver otro ejemplo, revisar la relación y consultar una solución razonada. Los intentos con ayuda se distinguen de los resueltos de forma independiente.'],
 ['¿Cuándo se habilita el material de mis clases?','Cuando el docente confirme tu asistencia a la lección. Asistir a su repetición habilita el mismo contenido. La biblioteca auxiliar está disponible desde la matrícula confirmada y tiene una política independiente.'],
 ['¿Cómo organizo mis sesiones?','Programas la semana siguiente durante la semana anterior, de lunes a domingo, en Hora de Colombia. Puedes confirmar la semana completa y elegir una sesión por cada uno de sus tres contenidos. Máximo 20 estudiantes por sesión. Consulta las excepciones del calendario para el inicio del curso.'],
 ['¿Puedo cambiar una clase?','Sí, si faltan al menos 24 horas tanto para la sesión original como para la nueva, corresponden al mismo contenido de tu nivel y cohorte, y queda cupo. Si el cambio falla, tu reserva anterior se conserva.'],
 ['¿Qué ocurre si no apruebo una evaluación?','Puedes repetirla sin límite de intentos dentro de su ventana publicada. Continúas aprendiendo los siguientes contenidos; la promoción al siguiente nivel depende del desempeño y la revisión académica al finalizar el semestre.'],
 ['¿El portal forma parte del curso?','Sí. El curso incluye el portal, la biblioteca auxiliar publicada y las herramientas académicas según sus condiciones de acceso. No se cobran por separado como supuestos bonos.'],
 ['¿Qué nivel puedo elegir?','A1 · Inicial, para empezar desde cero o con conocimientos sueltos, y B1 · Intermedio, con base de ingreso A2 funcional. Ambos son semestrales. Si tienes dudas, consulta al centro antes de matricularte.'],
 ['¿Qué pago para comenzar?','Matrícula: $35.000 COP. Primer mes: $120.000 COP. Total inicial: $155.000 COP. Las mensualidades siguientes para matriculados son de $120.000 COP. El pago se realiza mediante el proceso de Mercado Pago.'],
 ['¿Las clases son en vivo?','Sí, por Google Meet. Hay tres contenidos diferentes por semana y sesiones equivalentes como alternativas de asistencia. El sábado repite la clase del viernes y solo tiene horario de tarde. No se promete grabación de las sesiones.'],
 ['¿Cómo funciona la renovación automática?','Requiere tu autorización expresa con un medio compatible de Mercado Pago. No incluye una nueva matrícula ni vuelve a cobrar el primer período cubierto. Puedes desactivarla desde Mi matrícula y pagos. Autorizar la suscripción no acredita un pago.'],
] as const;
