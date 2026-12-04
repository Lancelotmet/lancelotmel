export type RunPhase='ready'|'running'|'question'|'jump'|'paused'|'complete';
/** Runner state has no manual-jump transition. Only a verified correct answer opens it. */
export function runnerStep(state:{phase:RunPhase;x:number;index:number;jump:number},dt:number){
 const s={...state};const delta=Math.max(0,Math.min(dt,.05));
 if(s.phase==='running'){s.x+=delta*120;if(s.x>=240+s.index*260){s.x=240+s.index*260;s.phase='question';}}
 if(s.phase==='jump'){s.jump+=delta;s.x+=delta*150;if(s.jump>=1){s.index++;s.jump=0;s.phase=s.index>=6?'complete':'running';}}
 return s;
}
export function runnerAnswer(state:{phase:RunPhase;x:number;index:number;jump:number},correct:boolean){return state.phase==='question'&&correct?{...state,phase:'jump' as RunPhase,jump:0}:state;}
export function intent(answer:string){answer=answer.toLowerCase();if(/don't have to|do not have to/.test(answer))return 'No es obligatorio';if(/mustn't|cannot|can't/.test(answer))return 'Prohibición o límite';if(/must|have to/.test(answer)&&!answer.includes("don't"))return 'Obligación';if(/should/.test(answer))return 'Consejo';if(/might|may/.test(answer))return 'Posibilidad o permiso';if(/could|can|would/.test(answer))return 'Capacidad o petición';return 'Propuesta o compromiso';}
export function identityRole(answer:string){if(['me','him','her','us','them','it'].includes(answer.toLowerCase()))return 'Recibe la acción';if(['my','your','his','hers','mine','ours','our','their','theirs','yours'].includes(answer.toLowerCase()))return 'Indica posesión';return 'Realiza la acción';}
