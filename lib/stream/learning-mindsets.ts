export type MindsetConcept={id:string;name:string;definition:string;action:string;limit:string;sources:string[];pillar:boolean};
const concepts=[
 ['Crecimiento','Una dificultad puede abordarse con práctica pertinente, estrategias, feedback y apoyo.','Revisa una decisión y prueba otro caso.','No significa capacidad ilimitada ni que el esfuerzo solo resuelva cualquier obstáculo.','R06'],
 ['Pertenencia','Necesitar apoyo es compatible con participar; el entorno debe ofrecer oportunidades reales.','Pide una aclaración concreta y retoma la tarea.','Una experiencia de exclusión no se resuelve exigiendo otra mentalidad.','R07'],
 ['Propósito','Una habilidad puede conectarse con algo significativo que tú eliges.','Convierte una meta propia en una acción comprobable.','No hay una motivación superior; puedes cambiar de propósito o mantenerlo privado.','R08'],
 ['Agencia','Distingue qué decisión puedes tomar ahora.','Elige un siguiente paso viable.','No todo depende de tus decisiones.','R01'],
 ['Curiosidad','Formula una pregunta que puedas explorar.','Predice qué cambia al modificar una palabra.','Una predicción no es una nota.','R01'],
 ['Experimentación','Prueba una hipótesis y revisa la consecuencia.','Cambia una variable y compara.','Un ensayo personal no prueba eficacia universal.','R01'],
 ['Flexibilidad','Adapta el procedimiento a lo que pide la tarea.','Prueba segmentar o comparar cuando la traducción literal no ayuda.','No existen aquí etiquetas fijas de estilos de aprendizaje.','R02'],
 ['Apertura al feedback','Usa información sobre una respuesta para revisarla.','Aplica la corrección a un caso nuevo.','Recibir una corrección no implica aceptarla sin comprenderla.','R01'],
 ['Humildad intelectual','Ajusta tu conclusión a la evidencia disponible.','Separa lo observado, lo inferido y lo pendiente.','Incertidumbre no equivale a que todo sea igualmente posible.','R01'],
 ['Orientación al dominio','Comprueba qué puedes hacer más allá del puntaje.','Recupera una variante sin mirar el modelo.','Una tarea correcta no certifica una competencia global.','R04'],
 ['Pedir ayuda con criterio','Identifica qué información te falta.','Pide una pista y comprueba después sin ella.','Pedir ayuda no reduce tu derecho a participar.','R02'],
 ['Persistencia sostenible','Continúa ajustando estrategia, descanso o apoyo.','Elige reintento, pausa o una base previa.','Descansar no es un fracaso.','R01'],
 ['Trato respetuoso hacia uno mismo','Describe la dificultad sin convertirla en identidad.','Si lo deseas, cambia una etiqueta por una observación y una acción.','No es un diagnóstico ni terapia.','R01'],
 ['Colaboración','Haz comprensible una necesidad y escucha otra perspectiva.','Pide aclaración o explica una decisión.','Un diálogo simulado no es una conversación real con otra persona.','R01'],
 ['Transferencia','Reconoce cuándo una relación sirve en otro contexto.','Aplica la estrategia con datos y propósito nuevos.','Puede necesitar adaptación; no se supone automática.','R01']
];
export const mindsets:MindsetConcept[]=concepts.map(([name,definition,action,limit,source],i)=>({id:`MS${String(i+1).padStart(2,'0')}`,name,definition,action,limit,sources:[source],pillar:i<3}));
