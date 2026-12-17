export const strategies=[
 {id:'plan',label:'Planificar y comprobar',when:'Antes de una tarea con varios pasos.',steps:['Define qué necesitas comunicar.','Elige una acción pequeña.','Comprueba el resultado y ajusta.'],change:'Si el objetivo es demasiado amplio, recórtalo.',capsuleId:'AA01'},
 {id:'retrieval',label:'Recuperar sin modelo',when:'Cuando quieres comprobar qué recuerdas.',steps:['Observa un ejemplo.','Ocúltalo y prueba un caso nuevo.','Compara y pide apoyo si hace falta.'],change:'Si no encuentras un punto de entrada, recupera el ejemplo.',capsuleId:'AA05'},
 {id:'feedback',label:'Usar una corrección',when:'Cuando una respuesta no comunica lo previsto.',steps:['Localiza el fragmento señalado.','Comprende el contraste.','Aplica a otro caso.'],change:'Si el contraste no ayuda, solicita una explicación directa.',capsuleId:'AA19'},
 {id:'listen',label:'Escuchar buscando un dato',when:'Cuando necesitas recuperar un lugar, hora o decisión.',steps:['Define el dato.','Escucha por segmentos.','Verifica; usa transcripción si hace falta.'],change:'Si falta vocabulario, consulta la palabra y vuelve al mensaje.',capsuleId:'AA09'},
 {id:'evidence',label:'Vincular una conclusión a datos',when:'Cuando interpretas textos y recomendaciones.',steps:['Separa dato e inferencia.','Marca la evidencia pertinente.','Limita el alcance y decide qué falta.'],change:'Si falta información, reconoce la incertidumbre.',capsuleId:'AA17'},
 {id:'help',label:'Pedir una aclaración',when:'Cuando falta una parte de la instrucción.',steps:['Di qué falta.','Pide repetir, explicar o reducir velocidad.','Confirma lo que recuperaste.'],change:'Si aún falta información, reformula la petición.',capsuleId:'AA02'},
 {id:'spacing',label:'Volver a recuperar',when:'Después de un primer éxito independiente.',steps:['Intenta recordar antes de mirar.','Comprueba con otro caso.','Elige cuándo volver.'],change:'Ajusta la frecuencia si necesitas apoyo.',capsuleId:'AA10'}
];
export function learningLayer(entry:{id:string;skill:string;engine?:string}){
 const strategy=entry.engine==='listening'||entry.skill==='Listening'?strategies[3]:entry.engine==='evidence'||entry.skill==='Reading'?strategies[4]:entry.engine==='dialogue'||entry.skill==='Conversation'?strategies[5]:entry.engine==='repair'||entry.skill==='Grammar'?strategies[2]:strategies[1];
 return {lessonId:entry.id,objective:strategy.label,strategyId:strategy.id,capsuleId:strategy.capsuleId,why:strategy.when};
}
