import type {EnglishFocus} from './english-focus';
export type EnglishLevel = 'A1'|'A2'|'B1'|'B2'|'C1';
export type LearningMode = 'guided'|'free';
export type ChapterKey = 'understand'|'build'|'listen_observe'|'connect';
export type Modality = 'audio_only'|'audio_text'|'text_only'|'written'|'spoken';
export type Engine = 'pairs'|'order'|'repair'|'sort'|'dialogue'|'evidence'|'listening'|'language-lab'|'timeline'|'directions-map'|'scenario-sim'|'segmented-dictation'|'register-editor';
export type Option = {id:string;label:string;why?:string};
export type RubricDimension = {id:string;label:string;anchors:[string,string,string]};
export type ClosedEvaluation = {kind:'closed';accepted:string[];reason:string;normalization:'sentence'|'exact'|'set';fallback:'guided_compare'|'needs_review'};
export type OpenEvaluation = {kind:'open';rubric:RubricDimension[];model:string;reviewPrompts:string[]};
export type Payload =
 | {kind:'text';initial?:string;tokens?:string[]}
 | {kind:'choice';options:Option[];multiple?:boolean}
 | {kind:'audio';text:string;segments:string[];source:'browser';options?:Option[]}
 | {kind:'evidence';fragments:Option[];multiple:boolean}
 | {kind:'lab';before:string;variables:{id:string;label:string;options:Option[]}[];cases:{values:Record<string,string>;after:string;consequence:string}[];pattern:string}
 | {kind:'timeline';facts:string[];events?:Option[];frames:Option[];perspectives:Option[];cases:{event?:string;frame:string;perspective:string;sentence:string;reason:string}[]}
 | {kind:'map';nodes:{id:string;label:string;x:number;y:number}[];edges:{from:string;to:string;direction:'north'|'east'|'south'|'west';label:string}[];start:string;orientation:'north'|'east'|'south'|'west';destination:string;instruction:string}
 | {kind:'scenario';initial:string;states:{id:string;text:string;actions:{id:string;label:string;next:string;consequence:string}[];terminal?:boolean}[]}
 | {kind:'editor';initial:string;reader:string;purpose:string};
export type LearningItem = {id:string;role:'discovery'|'supported'|'independent'|'transfer'|'review';skillIds:string[];prompt:string;instruction:string;engine:Engine;payload:Payload;evaluation:ClosedEvaluation|OpenEvaluation;rationale?:{options:Option[];accepted:string};errorFamilyId:string;hints:[string,string,string,string];feedbackBefore:string;recoveryItemIds:string[]};
export type ErrorFamily = {id:string;explain:string;contrast:string;wrongExamples:{response:string;validPart:string;explain:string}[];recoveryItemIds:string[]};
export type LessonStep =
 | {id:string;kind:'situation'|'objective'|'explanation'|'worked-example'|'next-step';chapter:ChapterKey;title:string;text:string;example?:{en:string;es:string};}
 | {id:string;kind:'activation'|'prediction'|'reflection'|'pattern-check';chapter:ChapterKey;title:string;text:string;options:string[];optional:boolean}
 | {id:string;kind:'activity';chapter:ChapterKey;activityId:string};
export type UnitActivity = {id:string;slot:'S1'|'S2'|'S3'|'S4'|'S5'|'S6';title:string;objective:string;items:LearningItem[]};
export type UnitSpec = {languageFocus?:EnglishFocus;id:string;editorialAlias:string;contentVersion:number;level:EnglishLevel;title:string;goal:string;learningGoal:string;strategyId:string;capsuleId:string;skillIds:string[];prerequisiteSkillIds:string[];scenario:string;image:string;minutes:number;kind:'english'|'capsule';steps:LessonStep[];activities:UnitActivity[];recovery:LearningItem[];errors:ErrorFamily[];sources:string[];status:'available'|'draft';discovery:{observe:string[];prediction:string;manipulationItem:string;pattern:string;explanation:string;applicationItem:string};};
export type Support = {highestHint:0|1|2|3|4;solutionRevealed:boolean;itemModelSeen:boolean;transcriptShown:boolean};
export type LearningCommand = {eventId:string;attemptId:string;unitId:string;contentVersion:number;kind:'start'|'step'|'answer'|'hint'|'transcript'|'model'|'draft'|'reflection'|'preference'|'favorite'|'audio'|'experiment';itemId?:string;stepId?:string;response?:string;value?:string;modality?:Modality};
export type LearningEvent = LearningCommand & {recordedAt:string;outcome?:'correct'|'partial'|'incorrect'|'not_evaluated'|'needs_review';independent?:boolean;support?:Support;origin:'closed_evaluator'|'self_review'|'learner_action';reason?:string;evaluatorVersion:1};
export type UnitProgress = {unitId:string;attemptId:string;cursor:number;steps:string[];answers:Record<string,LearningEvent[]>;drafts:Record<string,LearningEvent[]>;events:LearningEvent[];updatedAt:string;journeyCompleted:boolean;practiceCompleted:boolean;independent:number;assisted:number;transfer:number;checkpointIndependent:number;checkpointDone:boolean;recommendAdvance:boolean;recoveredSkills:string[];openProductions:number;reviewDue:string|null};
export type LearningProjection = {events:LearningEvent[];units:Record<string,UnitProgress>;favorites:string[];preferences:Record<string,string>};
