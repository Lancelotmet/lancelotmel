import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
const target='content/support/media';await fs.mkdir(target,{recursive:true});
const manifest=[];
const scenes=JSON.parse(await fs.readFile('tmp/support-images.json','utf8'));
for(const {id,path:source} of scenes){
 await sharp(source).webp({quality:86,effort:5}).toFile(`${target}/${id}.webp`);
 manifest.push({id,path:`${id}.webp`,mime:'image/webp',alt:({welcome:'Dos estudiantes se saludan al llegar al taller.',home:'Una persona muestra la sala y sus objetos a una visita.',study:'Dos estudiantes preparan una sesión de estudio.',work:'Un equipo conversa sobre un plan de trabajo.',shop:'Una cliente consulta por un bolso en una tienda.',cafe:'Un cliente pide té y comida en un café.',transport:'Una persona pide indicaciones junto a una parada de bus.',help:'Dos amigos revisan un radio en una mesa.'})[id],source:'Ilustración original generada para este proyecto con image_gen; 2026-12-04.'});
}
const assets=[['fm-street','public/demos/signal-run/assets/street.webp','Calle del mundo Frecuencia Muerta.'],['fm-nico','public/demos/signal-run/assets/nico.webp','Atlas de movimiento original de Nico.'],['fm-props','public/demos/signal-run/assets/props.webp','Objetos del mundo Frecuencia Muerta.'],['fm-cargo','public/demos/signal-run/assets/cargo.webp','Obstáculos del mundo Frecuencia Muerta.'],['fm-vera','Frecuencia Muerta/frecuencia-muerta-a2/assets/vera.png','Atlas original de Vera.'],['fm-room','Frecuencia Muerta/frecuencia-muerta-a2/assets/redaccion.png','Redacción original de Frecuencia Muerta.']];
for(const [id,source,alt] of assets){await sharp(source).webp({lossless:true}).toFile(`${target}/${id}.webp`);manifest.push({id,path:`${id}.webp`,mime:'image/webp',alt,source:`Recurso original del proyecto del usuario: ${source}`});}
for(const item of manifest){const file=await fs.readFile(path.join(target,item.path));item.sha256=crypto.createHash('sha256').update(file).digest('hex');item.dimensions=await sharp(file).metadata().then(({width,height})=>({width,height}));}
await fs.writeFile('content/support/media-manifest.json',JSON.stringify(manifest,null,2));
// Preserve the supplied irregular frame rectangles rather than guessing uniform cells.
const atlas=await fs.readFile('public/demos/signal-run/assets/atlas.js','utf8');
await fs.writeFile('content/support/nico-atlas.json',atlas.replace('window.RUNNER_ATLAS = ','').replace(/;\s*$/,''));
console.log(JSON.stringify(manifest.map(x=>({id:x.id,...x.dimensions})),null,2));
