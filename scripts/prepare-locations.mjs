import fs from 'node:fs/promises';
const repository='dr5hn/countries-states-cities-database';
async function get(url,json=true){const r=await fetch(url,{headers:{'User-Agent':'Lancelot-location-catalog'},signal:AbortSignal.timeout(120000)});if(!r.ok)throw new Error(`${r.status}: ${url}`);return json?r.json():r.text();}
const {sha}=await get(`https://api.github.com/repos/${repository}/commits/master`);
const base=`https://cdn.jsdelivr.net/gh/${repository}@${sha}`;
const [countries,groups,license]=await Promise.all([get(`${base}/json/countries.json`),get(`${base}/json/countries+cities.json`),get(`${base}/LICENSE`,false)]);
const directory='public/data/locations';await fs.mkdir(directory,{recursive:true});
const labels=new Intl.DisplayNames(['es'],{type:'region'});
const catalog=countries.map(c=>({code:c.iso2,name:labels.of(c.iso2)||c.translations?.es||c.name})).sort((a,b)=>a.name.localeCompare(b.name,'es'));
await fs.writeFile(`${directory}/countries.json`,JSON.stringify(catalog));
for(const country of countries){
 const towns=[...new Set(groups.find(g=>g.name===country.name)?.cities||[])].sort((a,b)=>a.localeCompare(b,'es'));
 await fs.writeFile(`${directory}/${country.iso2}.json`,JSON.stringify(towns));
}
await fs.writeFile(`${directory}/LICENSE.txt`,license.replace(/[ \t]+$/gm,'').trimEnd()+'\n');
await fs.writeFile(`${directory}/SOURCE.json`,JSON.stringify({source:`https://github.com/${repository}`,commit:sha,license:'ODbL-1.0',retrievedAt:new Date().toISOString(),transformation:'Country names in Spanish; country-partitioned unique city names only. No personal data.'},null,2));
console.log(JSON.stringify({countries:countries.length,cities:groups.reduce((sum,g)=>sum+g.cities.length,0),commit:sha}));
