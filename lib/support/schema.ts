import {z} from 'zod';
export const policies={support:'SUPPORT_ON_ENROLLMENT',curricular:'CURRICULAR_AFTER_ATTENDANCE'} as const;
export const levels=['A1','A2','B1'] as const;
export const families=['selection','fill','drag','order','match','classify','listen','dialogue'] as const;
export const topicIds=['first-steps','pronouns','be','verbs','routines','questions','modals','phrasal','vocabulary','conversation','reading','strategies'] as const;
export const situations=['introductions','home','study','work','shopping','cafe','transport','help','leisure'] as const;
const text=z.string().trim().min(1).max(12000);
const id=z.string().regex(/^[a-z0-9][a-z0-9-]{1,100}$/);
export const questionSchema=z.object({id,level:z.enum(levels),topics:z.array(z.enum(topicIds)).min(1),family:z.enum(families),context:text,instruction:text,prompt:text,answers:z.array(text).min(1),options:z.array(text).default([]),pieces:z.array(text).default([]),pairs:z.array(z.object({left:text,right:text})).default([]),explanation:text,hints:z.array(text).length(4),equivalent:z.object({prompt:text,answer:text,explanation:text}),audioText:z.string().optional(),caseSensitive:z.boolean().default(false),punctuationMatters:z.boolean().default(false),contractionsMatter:z.boolean().default(false)});
const example=z.object({en:text,es:text});
const segment=z.object({id,en:text,es:text,start:z.number().nonnegative().optional(),end:z.number().positive().optional()});
export const lineSchema=z.object({id,speaker:text,en:text,es:text,audioRef:text,segments:z.array(segment).min(1)});
export const entrySchema=z.object({id,term:text,meaning:text,level:z.enum(levels),situation:z.enum(situations),example,forms:z.record(z.string(),z.string()).default({}),regularity:z.string().optional(),transitivity:z.string().optional(),separability:z.string().optional(),pronounPosition:z.string().optional(),structure:z.string().optional(),intentions:z.array(z.string()).optional(),classification:z.string().optional(),notes:z.string().optional(),practiceId:id,audioRef:text});
export const resourceSchema=z.object({
 id,slug:id,title:text,summary:text,primaryTopicId:z.enum(topicIds),secondaryTopicIds:z.array(z.enum(topicIds)),levelTags:z.array(z.enum(levels)).min(1),skillTags:z.array(z.enum(['listen','read','write','interact','pronunciation'])).min(1),situationTags:z.array(z.enum(situations)).min(1),activityType:z.enum(['guide','reference','cards','conversation',...families,'minigame','download']),learningObjective:text,estimatedMinutes:z.number().int().min(1).max(120),helpDegree:z.enum(['guided','supported','independent']),accessPolicy:z.literal(policies.support),contentVersion:z.number().int().positive(),status:z.enum(['draft','review','published']),mediaRefs:z.array(id),collections:z.array(z.enum(['start','foundations','verbs','conversation','practice','games','downloads'])).min(1),
 body:z.discriminatedUnion('kind',[
  z.object({kind:z.literal('guide'),model:z.array(text).min(2),explanation:text,examples:z.array(example).length(3),contrast:text,question:questionSchema,nextId:id}),
  z.object({kind:z.literal('reference'),introduction:text,entries:z.array(entrySchema).min(1)}),
  z.object({kind:z.literal('conversation'),characters:z.array(text).min(2),lines:z.array(lineSchema).min(6).max(12),questions:z.array(questionSchema).min(1),turnLineIds:z.array(id).min(1)}),
  z.object({kind:z.literal('practice'),family:z.enum(families),questions:z.array(questionSchema).length(10)}),
  z.object({kind:z.literal('game'),mechanic:z.enum(['circuits','identities','runner','archive','doors','particles','inventory','radio']),tutorial:z.array(text).min(2),questionIds:z.array(id).min(6),questions:z.array(questionSchema).default([]),radioLines:z.array(lineSchema).default([]),rounds:z.number().int().min(6).max(10),scene:id,characters:z.array(id).min(1)}),
  z.object({kind:z.literal('download'),fileId:id,description:text,sections:z.array(z.object({title:text,lines:z.array(text).min(1)})).min(2)})
 ])
});
export type SupportResource=z.infer<typeof resourceSchema>;
export type SupportQuestion=z.infer<typeof questionSchema>;
export type SupportEntry=z.infer<typeof entrySchema>;
export type SupportLine=z.infer<typeof lineSchema>;
export const taxonomy={topics:topicIds.map((id,i)=>({id,label:['Primeros pasos','Pronombres','To be','Verbos','Rutinas','Preguntas','Modales','Phrasal verbs','Vocabulario','Conversación','Lectura','Estrategias'][i]})),levels,formats:[['guide','Guía'],['reference','Referencia'],['cards','Tarjetas'],['conversation','Conversación'],['selection','Selección'],['fill','Completar'],['drag','Arrastrar'],['order','Ordenar'],['match','Emparejar'],['classify','Clasificar'],['listen','Escucha'],['dialogue','Elegir una respuesta'],['minigame','Minijuego'],['download','Descargable']],skills:[['listen','Escuchar'],['read','Leer'],['write','Escribir'],['interact','Interactuar'],['pronunciation','Pronunciación']],situations:situations.map((id,i)=>({id,label:['Presentarse','Casa','Estudio','Trabajo','Compras','Café','Transporte','Ayuda','Tiempo libre'][i]})),collections:[['start','Empieza aquí'],['foundations','Bases del inglés'],['verbs','Verbos y expresiones'],['conversation','Escucha y conversa'],['practice','Practica a tu ritmo'],['games','Juegos Frecuencia Muerta'],['downloads','Fichas descargables'],['personal','Mi práctica y favoritos']]};
