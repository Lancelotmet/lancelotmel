import type {EnglishLevel} from './learning-types';
import {normalize} from './learning-evidence';
export type PlacementItem={id:string;task:'comprensión escrita'|'construcción restringida';prompt:string;options?:{id:string;label:string}[];accepted:string[];reason:string};
export const placementBank:Record<EnglishLevel,PlacementItem[]>={
 A1:[
 {id:'P-A1-1',task:'comprensión escrita',prompt:'My name is Eva. I am from Chile. ¿De dónde es Eva?',options:[{id:'chile',label:'Chile'},{id:'eva',label:'Eva'}],accepted:['chile'],reason:'From introduce procedencia.'},
 {id:'P-A1-2',task:'comprensión escrita',prompt:'The blue bag is under the desk. ¿Dónde está?',options:[{id:'under',label:'Debajo del escritorio'},{id:'on',label:'Encima del escritorio'}],accepted:['under'],reason:'Under significa debajo.'},
 {id:'P-A1-3',task:'construcción restringida',prompt:'Completa: My cousins ___ at home. (be)',accepted:['are'],reason:'Cousins plural usa are.'},
 {id:'P-A1-4',task:'construcción restringida',prompt:'Pregunta por hábito con you / read / comics. Usa do.',accepted:['Do you read comics?'],reason:'Do + you + verbo base.'}],
 A2:[
 {id:'P-A2-1',task:'comprensión escrita',prompt:'You do not have to bring lunch; food is provided. ¿Está prohibido llevar almuerzo?',options:[{id:'no',label:'No, es opcional.'},{id:'yes',label:'Sí, está prohibido.'}],accepted:['no'],reason:'Ausencia de obligación no es prohibición.'},
 {id:'P-A2-2',task:'comprensión escrita',prompt:'The coach is slower than the train but cheaper. ¿Cuál cuesta menos?',options:[{id:'coach',label:'El autobús'},{id:'train',label:'El tren'}],accepted:['coach'],reason:'Cheaper describe menor precio del coach.'},
 {id:'P-A2-3',task:'construcción restringida',prompt:'Completa: Yesterday we ___ a new neighbour. (meet)',accepted:['met'],reason:'Met es pasado de meet.'},
 {id:'P-A2-4',task:'construcción restringida',prompt:'Construye pregunta pasada: did / the parcel / arrive / on time.',accepted:['Did the parcel arrive on time?'],reason:'Did + sujeto + base.'}],
 B1:[
 {id:'P-B1-1',task:'comprensión escrita',prompt:'Although the walk was long, we enjoyed it. ¿La longitud impidió disfrutarla según el texto?',options:[{id:'no',label:'No; la disfrutaron pese a ser larga.'},{id:'yes',label:'Sí; no la disfrutaron.'}],accepted:['no'],reason:'Although concede dificultad sin negar disfrute.'},
 {id:'P-B1-2',task:'comprensión escrita',prompt:'I used to live beside a lake, but I now live in town. ¿Dónde vive ahora?',options:[{id:'town',label:'En el pueblo o ciudad'},{id:'lake',label:'Junto al lago'}],accepted:['town'],reason:'Now contrasta con hábito o estado pasado.'},
 {id:'P-B1-3',task:'construcción restringida',prompt:'Estado que sigue: The office ___ closed since Tuesday. Completa con present perfect de be.',accepted:['has been'],reason:'Has been expresa estado continuo desde un inicio.'},
 {id:'P-B1-4',task:'construcción restringida',prompt:'Construye condición imaginada: If I / have / more space, I / would / grow vegetables.',accepted:['If I had more space, I would grow vegetables.'],reason:'Had presenta condición imaginada con would + base.'}],
 B2:[
 {id:'P-B2-1',task:'comprensión escrita',prompt:'The plan is affordable, provided maintenance is included. ¿La asequibilidad se presenta sin condición?',options:[{id:'no',label:'No; depende de incluir mantenimiento.'},{id:'yes',label:'Sí; no hay reserva.'}],accepted:['no'],reason:'Provided delimita condición.'},
 {id:'P-B2-2',task:'comprensión escrita',prompt:'Complaints fell after the change, but visitor numbers also fell. ¿Queda aislada la causa?',options:[{id:'no',label:'No; cambió otro factor.'},{id:'yes',label:'Sí, por la secuencia temporal.'}],accepted:['no'],reason:'Coincidencia temporal no aísla un factor.'},
 {id:'P-B2-3',task:'construcción restringida',prompt:'Completa resultado futuro: By August, they will have ___ the bridge. (build)',accepted:['built'],reason:'Will have + participio.'},
 {id:'P-B2-4',task:'construcción restringida',prompt:'Pregunta indirecta: Could you explain / why the office closed / ?. Construye la frase.',accepted:['Could you explain why the office closed?'],reason:'La subordinada conserva orden declarativo.'}],
 C1:[
 {id:'P-C1-1',task:'comprensión escrita',prompt:'The board conceded that costs had risen, while maintaining that the service remained valuable. ¿Qué conserva la postura?',options:[{id:'both',label:'Reconoce el coste y sostiene el valor.'},{id:'deny',label:'Niega que los costes subieran.'}],accepted:['both'],reason:'Concede y maintain atribuyen compromisos distintos.'},
 {id:'P-C1-2',task:'comprensión escrita',prompt:'Only respondents who completed both stages were included; non-completers were not contacted. ¿Se conoce la opinión de quienes abandonaron?',options:[{id:'no',label:'No; esa población quedó fuera.'},{id:'yes',label:'Sí; el silencio confirma aprobación.'}],accepted:['no'],reason:'Ausencia de respuesta no demuestra una opinión.'},
 {id:'P-C1-3',task:'construcción restringida',prompt:'Reformula con inversión: We noticed the discrepancy only later. Empieza Only later.',accepted:['Only later did we notice the discrepancy.'],reason:'Only later inicial requiere did + sujeto + base aquí.'},
 {id:'P-C1-4',task:'construcción restringida',prompt:'Reformula If they had checked the dimensions, the shelf would fit now. Empieza Had.',accepted:['Had they checked the dimensions, the shelf would fit now.'],reason:'Condición pasada invertida con resultado actual.'}]
};
export function assessPlacement(level:EnglishLevel,responses:Record<string,string>){const items=placementBank[level].map(q=>({id:q.id,task:q.task,response:responses[q.id]||'',correct:q.accepted.some(a=>normalize(a)===normalize(responses[q.id]||'')),reason:q.reason}));const count=items.filter(i=>i.correct).length;return {level,items,count,continueSampling:count>=3,policyVersion:1,scope:'Muestra orientativa de comprensión escrita y construcción restringida; no evalúa habla, escritura libre ni certifica nivel.'};}
