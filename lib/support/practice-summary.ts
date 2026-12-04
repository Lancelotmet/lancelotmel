export type PracticeSummary = {independent:number;hinted:number;revealed:number};
type Attempt = {correct?:boolean;assistance?:string};
export function practiceSummary(state:{attemptSummary?:PracticeSummary;attempts?:Attempt[]}):PracticeSummary {
 if(state.attemptSummary)return state.attemptSummary;
 return (state.attempts||[]).reduce((summary,attempt)=>addPracticeAttempt(summary,attempt),{independent:0,hinted:0,revealed:0});
}
export function addPracticeAttempt(summary:PracticeSummary,attempt:Attempt):PracticeSummary {
 if(!attempt.correct||!['independent','hinted','revealed'].includes(attempt.assistance||''))return summary;
 const key=attempt.assistance as keyof PracticeSummary;
 return {...summary,[key]:summary[key]+1};
}
