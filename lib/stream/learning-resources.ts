export type ExternalResource={id:string;title:string;publisher:string;url:string;kind:'research'|'guide'|'talk';language:string|null;videoId:string|null;duration:number|null;subtitles:string[]|null;discovered:boolean;metadataChecked:boolean;contentReviewed:boolean;usageChecked:boolean;usable:boolean;checkedAt:string;rights:{consultation:boolean;link:boolean;embed:boolean;adapt:boolean;license:string|null};note:string};
const raw:[string,string,string,string,ExternalResource['kind']][]=[
 ['R01','Metacognition and Self-Regulated Learning','Education Endowment Foundation','https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/metacognition','guide'],
 ['R02','Metacognitive Study Strategies','UNC Learning Center','https://learningcenter.unc.edu/tips-and-tools/metacognitive-study-strategies/','guide'],
 ['R03','Spaced Practice','Carnegie Mellon University · Eberly Center','https://www.cmu.edu/teaching/resources/instructionalstrategies/activelearningstrategies/spacedopractice/','guide'],
 ['R04','How to Effectively Study','UC San Diego · Psychology','https://psychology.ucsd.edu/undergraduate-program/undergraduate-resources/academic-writing-resources/effective-studying/','guide'],
 ['R05','Learning how to learn','The Open University · OpenLearn','https://www.open.edu/openlearn/education-development/learning-how-learn','guide'],
 ['R06','A national experiment reveals where a growth mindset improves achievement','Yeager y colaboradores · 2019','https://pmc.ncbi.nlm.nih.gov/articles/PMC6786290/','research'],
 ['R07','Where and with whom does a brief social-belonging intervention promote progress in college?','Walton y colaboradores · 2023','https://www.gregorywalton.com/uploads/4/9/4/4/49448111/waltonetal2023.pdf','research'],
 ['R08','Boring but important: A self-transcendent purpose for learning fosters academic self-regulation','Yeager y colaboradores · 2014','https://pmc.ncbi.nlm.nih.gov/articles/PMC4643833/','research'],
 ['Y01','The power of believing that you can improve','Carol Dweck · TED','https://www.youtube.com/watch?v=_X0mgOOSpLU','talk'],
 ['Y02','Learning how to learn','Barbara Oakley · TEDx Talks','https://www.youtube.com/watch?v=O96fE1E-rf8','talk'],
 ['Y03','How to get better at the things you care about','Eduardo Briceño · TED','https://www.youtube.com/watch?v=YKACzIrog24','talk'],
 ['Y04','How to practice effectively...for just about anything','Annie Bosler y Don Greene · TED-Ed','https://www.youtube.com/watch?v=f2O6mQkFiiw','talk'],
 ['Y05','3 tips on how to study effectively','TED-Ed','https://www.youtube.com/watch?v=TjPFZaMe2yw','talk'],
 ['Y06','How to overcome your mistakes','TED-Ed','https://www.youtube.com/watch?v=eBz7iUJu9UM','talk'],
 ['Y07','Retrieval Practice','Daniela Casiraghi · Polimi OpenKnowledge','https://www.youtube.com/watch?v=SvFuNt7LZqk','talk']
];
export const learningResources:ExternalResource[]=raw.map(([id,title,publisher,url,kind])=>{
 const unavailable=['R08','Y06','Y07'].includes(id),talk=kind==='talk';
 return {id,title,publisher,url,kind,language:talk||unavailable?null:'en',videoId:talk?new URL(url).searchParams.get('v'):null,duration:null,subtitles:null,discovered:true,metadataChecked:!unavailable,contentReviewed:['R01','R02','R03','R04','R05','R06','R07'].includes(id),usageChecked:id==='R02'||['Y01','Y02','Y03'].includes(id),usable:!talk&&!unavailable,checkedAt:'2026-12-17',rights:{consultation:!unavailable,link:!talk,embed:false,adapt:false,license:id==='R02'?'CC BY-NC-ND 4.0':null},note:id==='R02'?'Referencia de consulta. No se importa ni adapta su handout: licencia no comercial y sin derivados.':id==='R07'?'Estudio universitario: importan población y oportunidades reales de pertenencia; no demuestra el efecto de este portal.':id==='R06'?'Estudio contextualizado; no garantiza resultados de esta implementación.':id==='R08'?'La consulta devolvió una comprobación de navegador. No se verificó el texto completo.':id==='Y07'?'Licencia CC BY 4.0 comunicada en el encargo, pendiente de verificación directa. Sin revisión audiovisual ni reproducción comprobada.':talk?'Candidato bibliográfico. No integrado: derechos comerciales y revisión audiovisual pendientes. Idioma, subtítulos y duración sin confirmar.':'Referencia para ampliar; la explicación y las actividades LANCELOT son originales. Consultar no concede permiso de republicación.'};
});
export function allowedResourceUrl(url:string){try{const u=new URL(url);return u.protocol==='https:'&&new Set(raw.map(r=>new URL(r[3]).hostname)).has(u.hostname);}catch{return false;}}
