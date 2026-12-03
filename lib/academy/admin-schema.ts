import {z} from 'zod';
const id=z.uuid(); const date=z.string().regex(/^\d{4}-\d{2}-\d{2}$/); const instant=z.iso.datetime({offset:true});
const reason=z.string().trim().min(10).max(1000);
export const adminInput=z.discriminatedUnion('action',[
 z.object({action:z.literal('cohort'),id,name:z.string().min(3).max(150),ends_on:date,status:z.enum(['draft','open','closed']),holidays:z.array(date).max(100),promotion_threshold:z.number().min(0).max(100).nullable(),reason}),
 z.object({action:z.literal('period'),id,starts_on:date,ends_on:date,due_on:date,reason}),
 z.object({action:z.literal('template'),id,weekday:z.number().int().min(1).max(6),lesson_number:z.number().int().min(1).max(3),starts_at:z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),ends_at:z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),teacher_id:id.nullable(),reason}),
 z.object({action:z.literal('session'),id,meet_url:z.preprocess(value=>value===''?null:value,z.string().regex(/^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/).nullable()),teacher_id:id.nullable(),status:z.enum(['available','cancelled']),capacity:z.number().int().min(1).max(20),reason}),
 z.object({action:z.literal('lesson'),id,title:z.string().min(3).max(150),unit:z.string().max(100),reason}),
 z.object({action:z.literal('generate'),cohortId:id}),
 z.object({action:z.literal('attendance'),reservationId:id,attended:z.boolean(),reason}),
 z.object({action:z.literal('reserve'),enrollmentId:id,sessionId:id,reason}),
 z.object({action:z.literal('unlock'),enrollmentId:id,lessonId:id,reason}),
 z.object({action:z.literal('registration'),id,status:z.enum(['received','contacted','closed']),reason}),
 z.object({action:z.literal('student'),id,full_name:z.string().trim().min(5).max(160),phone:z.string().regex(/^\+[1-9][0-9\s()-]{7,20}$/),shift:z.enum(['morning','evening']),preferences:z.string().max(500),comment:z.string().max(1500),reason}),
 z.object({action:z.literal('resource'),id,title:z.string().min(3).max(150),instructions:z.string().max(3000),published:z.boolean(),downloadable:z.boolean(),reason}),
 z.object({action:z.literal('exam'),id:id.optional(),cohortId:id,title:z.string().min(3).max(150),opens_at:instant,closes_at:instant,duration_minutes:z.number().int().min(1).max(600).nullable(),pass_score:z.number().min(0).max(100).nullable(),published:z.boolean(),promotion_required:z.boolean(),questions:z.array(z.object({id:z.string().regex(/^[a-zA-Z0-9_-]+$/).max(80),prompt:z.string().min(1).max(2000),options:z.array(z.string().max(500)).min(2).max(10),answer:z.string().max(500),points:z.number().positive().max(100)})).min(1).max(100),reason}),
 z.object({action:z.literal('promotion'),enrollmentId:id,decision:z.enum(['review_pending','promoted','not_promoted']),reason}),
 z.object({action:z.literal('close'),cohortId:id,reason}),
 z.object({action:z.literal('teacher'),cohortId:id,userId:id,reason}),
 z.object({action:z.literal('resend'),enrollmentId:id})
]);
