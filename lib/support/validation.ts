import {resourceSchema,type SupportResource} from './schema';
export function validateDocuments(input:unknown){
 const list=Array.isArray(input)?input:[input];if(!list.length||list.length>250)throw new Error('Importa entre 1 y 250 recursos por archivo.');
 const ids=new Set<string>(),docs:SupportResource[]=[];
 for(let i=0;i<list.length;i++){const parsed=resourceSchema.safeParse(list[i]);if(!parsed.success)throw new Error(`Recurso ${i+1}: `+parsed.error.issues.slice(0,8).map(e=>`${e.path.join('.')}: ${e.message}`).join('; '));const r=parsed.data;if(ids.has(r.id))throw new Error(`ID repetido: ${r.id}. Cada recurso debe aparecer una sola vez.`);ids.add(r.id);
 const qs=r.body.kind==='guide'?[r.body.question]:r.body.kind==='practice'||r.body.kind==='conversation'||r.body.kind==='game'?r.body.questions:[];
 if(new Set(qs.map(q=>q.id)).size!==qs.length)throw new Error(`${r.id}: hay preguntas con ID repetido.`);
 for(const q of qs){if(new Set(q.options).size!==q.options.length)throw new Error(`${q.id}: hay opciones repetidas.`);if(['selection','dialogue'].includes(q.family)&&!q.answers.some(a=>q.options.includes(a)))throw new Error(`${q.id}: incluye una respuesta válida entre las opciones.`);if(['match','classify'].includes(q.family)&&(!q.pairs.length||new Set(q.pairs.map(p=>p.left)).size!==q.pairs.length))throw new Error(`${q.id}: revisa los pares y evita claves repetidas.`);}
 if(r.body.kind==='reference'&&new Set(r.body.entries.map(e=>e.id)).size!==r.body.entries.length)throw new Error(`${r.id}: una entrada de referencia está repetida.`);
 if(r.body.kind==='conversation'){const b=r.body;if(new Set(b.lines.map(l=>l.id)).size!==b.lines.length)throw new Error(`${r.id}: una intervención está repetida.`);for(const turn of b.turnLineIds)if(!b.lines.some(l=>l.id===turn))throw new Error(`${r.id}: el turno ${turn} no existe.`);for(const line of b.lines){if(new Set(line.segments.map(s=>s.id)).size!==line.segments.length)throw new Error(`${line.id}: segmento repetido.`);if(!line.audioRef.startsWith('browser:')){let end=0;for(const s of line.segments){if(s.start===undefined||s.end===undefined||s.start<end||s.end<=s.start)throw new Error(`${line.id}/${s.id}: el audio grabado necesita marcas de inicio y fin ordenadas, sin solaparse.`);end=s.end;}}}}
 docs.push(r);
 }return docs;
}
export function validateLinks(docs:SupportResource[],catalog:SupportResource[],mediaIds:string[]){
 const all=[...catalog.filter(r=>!docs.some(d=>d.id===r.id&&d.status==='published')),...docs.filter(d=>d.status==='published')];const resources=new Set(all.map(r=>r.id)),questions=new Map<string,string>();
 for(const r of all){const qs=r.body.kind==='practice'?r.body.questions:[];for(const q of qs){if(questions.has(q.id))throw new Error(`${q.id}: pertenece también a ${questions.get(q.id)}.`);questions.set(q.id,r.id);}}
 for(const r of all){const b=r.body;const refs=b.kind==='guide'?[b.nextId]:b.kind==='reference'?b.entries.map(e=>e.practiceId):[];for(const ref of refs)if(!resources.has(ref))throw new Error(`${r.id}: el recurso relacionado ${ref} debe estar publicado.`);if(b.kind==='game')for(const q of b.questionIds)if(!b.questions.some(item=>item.id===q)&&!questions.has(q))throw new Error(`${r.id}: la pregunta ${q} no está publicada.`);
 const media=[...r.mediaRefs,...(b.kind==='download'?[b.fileId]:b.kind==='game'?[b.scene,...b.characters]:b.kind==='conversation'?b.lines.map(l=>l.audioRef).filter(a=>!a.startsWith('browser:')):[])];for(const m of media)if(!mediaIds.includes(m))throw new Error(`${r.id}: carga primero el archivo ${m}.`);
 }
}
