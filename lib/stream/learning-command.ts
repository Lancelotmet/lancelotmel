import {z} from 'zod';
export const learningCommandSchema=z.object({
 eventId:z.string().uuid(),attemptId:z.string().uuid(),unitId:z.string().regex(/^(?:A[12]|B[12]|C1)-\d{2}$|^AA\d{2}$/),contentVersion:z.number().int().positive(),
 kind:z.enum(['start','step','answer','hint','transcript','model','draft','reflection','preference','favorite','audio','experiment']),
 itemId:z.string().max(100).optional(),stepId:z.string().max(100).optional(),response:z.string().max(6000).optional(),value:z.string().max(3000).optional(),modality:z.enum(['audio_only','audio_text','text_only','written','spoken']).optional()
}).strict().superRefine((c,ctx)=>{
 if(c.kind==='preference'&&!['level','mode','purpose','plan','timezone','audioSpeed','nextUnit','recommendation'].includes(c.stepId||''))ctx.addIssue({code:'custom',message:'Preferencia desconocida'});
 if(c.kind==='preference'&&c.stepId==='level'&&!['A1','A2','B1','B2','C1'].includes(c.value||''))ctx.addIssue({code:'custom',message:'Nivel desconocido'});
 if(c.kind==='preference'&&c.stepId==='mode'&&!['guided','free'].includes(c.value||''))ctx.addIssue({code:'custom',message:'Modo desconocido'});
});
