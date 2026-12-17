export type TokenChange={kind:'same'|'omission'|'addition'|'form'|'content';expected:string;actual:string};
const tokens=(s:string)=>s.normalize('NFKC').replace(/[‘’]/g,"'").toLowerCase().match(/[\p{L}\p{N}]+(?:'[\p{L}]+)?/gu)||[];
const root=(s:string)=>s.replace(/(?:ing|ed|es|s)$/,'');
// Alignment supports comparison; it does not evaluate meaning or pronunciation.
export function compareTokens(expected:string,actual:string){
 const a=tokens(expected),b=tokens(actual),d=Array.from({length:a.length+1},()=>Array<number>(b.length+1).fill(0));
 for(let i=0;i<=a.length;i++)d[i][0]=i;for(let j=0;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 const changes:TokenChange[]=[];let i=a.length,j=b.length;
 while(i||j){if(i&&j&&d[i][j]===d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)){const expected=a[--i],actual=b[--j];changes.unshift({kind:expected===actual?'same':root(expected)===root(actual)?'form':'content',expected,actual});}else if(i&&d[i][j]===d[i-1][j]+1)changes.unshift({kind:'omission',expected:a[--i],actual:''});else changes.unshift({kind:'addition',expected:'',actual:b[--j]});}
 return {changes,punctuationOnly:changes.every(c=>c.kind==='same')&&expected.trim()!==actual.trim()};
}
