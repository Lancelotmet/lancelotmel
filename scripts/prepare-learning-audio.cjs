// Original lesson scripts only. Preparing a plan never calls a paid service.
const fs=require('node:fs');
const {load}=require('./load-learning-modules.cjs');
const spoken=text=>text.replace(/\s+\/\s+/g,'. ').replace(/([.!?])\./g,'$1').replace(/\s+/g,' ').trim();
(async()=>{
 const units=await load('lib/stream/learning-registry.ts').loadAvailableUnits();
 const entries=new Map();
 function add(text,unit,segments=[]){text=spoken(text);if(!text)return;const entry=entries.get(text)||{text,units:[],segments:[]};if(!entry.units.includes(unit))entry.units.push(unit);for(const segment of segments)if(!entry.segments.includes(segment))entry.segments.push(segment);entries.set(text,entry);}
 for(const unit of units){for(const activity of unit.activities)for(const item of activity.items)if(item.payload.kind==='audio')add(item.payload.text,unit.id,item.payload.segments);}
 for(const unit of units){for(const step of unit.steps)if(step.example)add(step.example.en,unit.id);}
 const chunks=[];let current={id:'learning-01',lines:[],text:''};
 for(const entry of entries.values()){if(current.text.length+entry.text.length+2>9200){chunks.push(current);current={id:'learning-'+String(chunks.length+1).padStart(2,'0'),lines:[],text:''};}current.lines.push(entry);current.text+=(current.text?'\n\n':'')+entry.text;}
 if(current.lines.length)chunks.push(current);
 fs.mkdirSync('tmp/learning-audio',{recursive:true});fs.writeFileSync('tmp/learning-audio/plan.json',JSON.stringify(chunks,null,2));
 console.log(JSON.stringify({units:units.length,uniqueTexts:entries.size,characters:chunks.reduce((sum,c)=>sum+c.text.length,0),chunks:chunks.map(c=>({id:c.id,characters:c.text.length,lines:c.lines.length}))}));
})();
