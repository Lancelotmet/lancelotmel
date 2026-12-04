import type {SupportQuestion} from './schema';
const contractions:Record<string,string>={"i'm":'i am',"you're":'you are',"he's":'he is',"she's":'she is',"it's":'it is',"we're":'we are',"they're":'they are',"isn't":'is not',"aren't":'are not',"wasn't":'was not',"weren't":'were not',"don't":'do not',"doesn't":'does not',"didn't":'did not',"can't":'cannot',"couldn't":'could not',"shouldn't":'should not',"mustn't":'must not',"won't":'will not',"wouldn't":'would not'};
export function normalizeAnswer(value:string,q:Pick<SupportQuestion,'caseSensitive'|'punctuationMatters'|'contractionsMatter'>) {
 let s=value.normalize('NFKC').replace(/[’‘`]/g,"'").trim().replace(/\s+/g,' ');
 if(!q.caseSensitive)s=s.toLowerCase();
 if(!q.contractionsMatter)s=s.replace(/\b[a-z]+'[a-z]+\b/gi,w=>contractions[w.toLowerCase()]||w).replace(/\bcan not\b/gi,'cannot');
 if(!q.punctuationMatters)s=s.replace(/[.,!?;:]+(?=\s|$)/g,'');
 return s.trim().replace(/\s+/g,' ');
}
export function grade(q:SupportQuestion,answer:string){return q.answers.some(a=>normalizeAnswer(a,q)===normalizeAnswer(answer,q));}
export function pairsAnswer(pairs:{left:string;right:string}[]){return pairs.map(p=>`${p.left}=${p.right}`).sort().join(' | ');}
