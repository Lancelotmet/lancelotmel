// Publish only the owner-authorized runner, never the private course or full RPG.
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const source = path.resolve('Frecuencia Muerta/frecuencia-muerta-runner-a2');
const output = path.resolve('public/demos/signal-run');
await fs.mkdir(path.join(output, 'assets'), {recursive:true});
for (const file of ['style.css','questions.js','engine.js','assets/atlas.js']) {
  await fs.copyFile(path.join(source,file),path.join(output,file));
}
for (const name of ['nico','street','props','cargo']) {
  await sharp(path.join(source,`assets/${name}.png`)).webp({lossless:true,effort:6}).toFile(path.join(output,`assets/${name}.webp`));
}
let html = await fs.readFile(path.join(source,'index.html'),'utf8');
html = html.replace('<script defer src="game.js"></script>','<script defer src="demo.js"></script><script defer src="game.js"></script>')
  .replace('<a class="back-link" href="../frecuencia-muerta-a2/index.html">Aventura Signal Check ↗</a>','<button id="close-demo" type="button">Salir de la demo</button>')
  .replace('TWINFORGE STUDIO · INGLÉS A2','LANCELOT MET · DEMO DE INGLÉS A2')
  .replace('Último resultado: aún no hay partida','Demo sin cuenta · resultado solo durante esta visita');
await fs.writeFile(path.join(output,'index.html'),html);
let game = await fs.readFile(path.join(source,'game.js'),'utf8');
game = game.replaceAll('localStorage','demoStorage').replaceAll("+'.png'","+'.webp'").replaceAll('${escape(name)}.png','${escape(name)}.webp');
await fs.writeFile(path.join(output,'game.js'),game);
console.log('Signal Run demo prepared with lossless WebP assets.');
