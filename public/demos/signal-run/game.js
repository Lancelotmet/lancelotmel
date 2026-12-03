(() => {
 'use strict';
 const $=s=>document.querySelector(s),{Engine,RULES}=RunnerEngine,engine=new Engine(RUNNER_QUESTIONS);
 const canvas=$('#world'),screen=canvas.getContext('2d'),buffer=document.createElement('canvas');buffer.width=960;buffer.height=540;const ctx=buffer.getContext('2d');
 const images={},buttons=[$('#option1'),$('#option2')],overlay=$('#overlay'),panel=$('#question-panel');
 const KEY='frecuencia-muerta-runner-a2-result-v1',PREF='frecuencia-muerta-runner-a2-audio-v1';
 let loaded=false,viewKey='',viewSerial=0,lastTime=performance.now(),lastScore=0,pointUntil=0,lastOutcome='',audioCtx,prefs={volume:30,muted:false},savedRun=-1,auxiliary=null;
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 try{const p=JSON.parse(demoStorage.getItem(PREF));if(p)prefs={volume:Math.max(0,Math.min(100,Number(p.volume)||0)),muted:!!p.muted};const r=JSON.parse(demoStorage.getItem(KEY));if(r)$('#save-note').textContent=`Último resultado: ${r.score}/12 · ${r.first} al primer intento`; }catch(e){}
 function sound(kind){
  if(prefs.muted||prefs.volume===0)return;
  try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume().catch(()=>{});const o=audioCtx.createOscillator(),g=audioCtx.createGain(),now=audioCtx.currentTime;o.type=kind==='hit'?'triangle':'sine';o.frequency.setValueAtTime(kind==='hit'?140:kind==='point'?880:520,now);o.frequency.exponentialRampToValueAtTime(kind==='hit'?65:kind==='point'?1100:780,now+.16);g.gain.setValueAtTime(prefs.volume/100*.16,now);g.gain.exponentialRampToValueAtTime(.001,now+.24);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(now+.25);}catch(e){}
 }
 function audioUI(){ $('#mute').textContent=prefs.muted?'Sonido silenciado':'Sonido activo';$('#mute').setAttribute('aria-pressed',String(prefs.muted));$('#volume').value=prefs.volume;try{demoStorage.setItem(PREF,JSON.stringify(prefs));}catch(e){} }
 const highlighted=q=>escape(q.sentence).replace('___',`<strong>${q.answer}</strong>`);
 function card(title,body,actions,kicker){
  overlay.hidden=false;panel.hidden=true;$('#success').hidden=true;$('#card-title').textContent=title;$('#card-kicker').textContent=kicker;$('#card-body').innerHTML=body;$('#card-actions').replaceChildren();
  for(const [label,fn,primary] of actions){const b=document.createElement('button');b.textContent=label;if(primary)b.className='primary';b.onclick=fn;$('#card-actions').append(b);}
  $('#card').scrollTop=0;$('#card-actions button')?.focus({preventScroll:true});
 }
 function intro(){
  card('Una palabra. Un salto.',`<p class="lede">Nico lleva una copia de la transmisión a El Umbral. Tú eliges la palabra; él corre y salta automáticamente.</p><div class="steps"><span>12 obstáculos</span><span>3 vidas</span><span>3 segundos</span></div><div class="example" lang="en">This box is <strong>too</strong> heavy.<br><small>TOO antes del adjetivo: demasiado pesada.</small><br>The signal is strong <strong>enough</strong>.<br><small>ENOUGH después: lo bastante fuerte.</small></div><p class="small">Con <b>isn’t</b>, el nivel no se alcanza: <span lang="en">isn’t strong enough</span>.</p><p>Cuando todo se detenga, pulsa <kbd>1</kbd> o <kbd>2</kbd>, o toca <b>TOO / ENOUGH</b>. Tienes <b>3.000 ms</b>. Las posiciones cambian. Un acierto activa el salto; un error o el tiempo agotado causa un choque.</p>`,[['Comenzar carrera',start,true],['Consultar palabras',()=>showWords(true)]],'SIGNAL RUN · INGLÉS A2');
 }
 function start(){auxiliary=null;engine.start();viewKey='';lastScore=0;pointUntil=0;lastOutcome='';lastTime=performance.now();sync();}
 function showWords(fromMenu=false){
  if(!fromMenu)engine.pause(performance.now());auxiliary='words';viewSerial++;
  const words=[['heavy','pesado'],['dark / bright','oscuro / luminoso'],['strong / weak','fuerte / débil'],['wide / narrow','ancho / estrecho'],['clear','claro'],['large / small','grande / pequeño'],['tired / fast','cansado / rápido'],['loud','fuerte (sonido)'],['expensive','caro'],['cold / hot / warm','frío / caliente / tibio'],['high / wet','alto / mojado'],['box / bag','caja / bolsa'],['signal / message','señal / mensaje'],['door / room','puerta / habitación'],['bridge / gap','puente / hueco'],['alarm / light','alarma / luz'],['device / platform','dispositivo / plataforma'],['road / wall','carretera / muro'],['water / music','agua / música'],['coat / big','abrigo / grande']];
  card('Reglas y palabras',`<div class="example"><b>TOO + adjetivo</b>: demasiado.<br><b>Adjetivo + ENOUGH</b>: suficientemente.<br><b>NOT + adjetivo + ENOUGH</b>: no suficientemente.<br><span lang="en">The signal isn’t strong enough.</span><br><small>isn’t = is not. La señal no es lo bastante fuerte.</small></div><div class="words">${words.map(([a,b])=>`<span><b>${a}</b><br>${b}</span>`).join('')}</div><p class="small">No hay botón de salto. Tras un error puedes leer sin límite y volver a intentar el mismo obstáculo. Si cambias de pestaña, debes pulsar Reanudar al regresar.</p>`,[[fromMenu?'Volver al inicio':'Reanudar actividad',()=>{auxiliary=null;if(fromMenu){viewKey='';sync();}else resume();},true]],'CONSULTA SIN RELOJ');
 }
 function summary(victory){
  const body=`<p class="lede">${victory?'La copia llegó a El Umbral. Vera recibe el equipo y confirma el enlace.':'Se agotaron las vidas. Puedes empezar otra ruta y aplicar las correcciones.'}</p><div class="stats"><div><b>${engine.score} / 12</b>obstáculos superados</div><div><b>${engine.first} / 12</b>aciertos al primer intento</div><div><b>${engine.wrong}</b>respuestas incorrectas</div><div><b>${engine.timeouts}</b>preguntas agotadas por tiempo</div></div><p>${engine.recommendation()}</p><p class="small">Un punto por obstáculo superado. Los reintentos no duplican puntos.</p>`;
  card(victory?'La transmisión llegó.':'Una nueva oportunidad.',body,[['Volver a jugar',start,true],['Volver al menú',()=>{engine.reset();auxiliary=null;viewKey='';sync();}]],victory?'LLEGADA · EL UMBRAL':'FIN DE PARTIDA');
  if(savedRun!==engine.runId){savedRun=engine.runId;try{demoStorage.setItem(KEY,JSON.stringify({victory,score:engine.score,first:engine.first,wrong:engine.wrong,timeouts:engine.timeouts,records:engine.records,recommendation:engine.recommendation()}));$('#save-note').textContent=`Último resultado: ${engine.score}/12 · ${engine.first} al primer intento`;}catch(e){$('#save-note').textContent='El navegador no permitió guardar el resultado.';}}
 }
 function sync(){
  $('#lives').textContent=Array.from({length:3},(_,i)=>i<engine.lives?'♥':'♡').join(' ');$('#lives').setAttribute('aria-label',engine.lives+' vidas');$('#progress').textContent=engine.score;$('#score').textContent=String(engine.score).padStart(2,'0');
  $('#pause').disabled=['menu','victory','gameover','paused','explanation'].includes(engine.state)||!loaded;
  $('#rules').disabled=!loaded||engine.state==='paused';$('#restart').disabled=!loaded;
  if(auxiliary)return;
  const key=[engine.state,engine.presentation,engine.runId].join(':');if(key===viewKey)return;viewKey=key;const serial=++viewSerial;
  buttons.forEach(b=>b.disabled=true);overlay.hidden=true;panel.hidden=true;
  const labels={menu:'Enlace preparado',running:'Nico corre automáticamente',question:'Mundo detenido · responde',jump:'Acierto · salto automático','fail-run':'Sin salto · obstáculo próximo',collision:'Impacto · una vida menos',explanation:'Corrección sin límite de tiempo',paused:'Actividad en pausa',arrival:'Llegando a El Umbral',victory:'Transmisión entregada',gameover:'Fin de partida'};
  $('#route-state').textContent=labels[engine.state];$('#instruction').textContent=labels[engine.state];
  if(engine.state==='menu'){intro();return;}
  if(engine.state==='question'){
   $('#success').hidden=true;panel.hidden=false;$('#sentence').innerHTML=escape(engine.question().sentence).replace('___','<span class="blank" aria-label="espacio vacío">___</span>');
   buttons.forEach((b,i)=>{b.querySelector('span').textContent=engine.options[i].toUpperCase();b.setAttribute('aria-label',`${i+1} · ${engine.options[i].toUpperCase()}`);});
   $('#timer').textContent=(engine.budget/1000).toFixed(3)+' s';$('#time-bar').style.transform=`scaleX(${engine.budget/RULES.questionMs})`;
   const bounds=panel.getBoundingClientRect();if(bounds.top<0||bounds.bottom>innerHeight)panel.scrollIntoView({block:'center',behavior:'instant'});
   // Two paint opportunities reveal the card before enabling input and starting its clock.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(serial!==viewSerial||engine.state!=='question'||document.hidden||auxiliary)return;
    const rect=panel.getBoundingClientRect();if(rect.width===0||rect.height===0)return;
    buttons.forEach(b=>b.disabled=false);engine.armQuestion(performance.now());buttons[0].focus({preventScroll:true});
   }));
   return;
  }
  if(engine.state==='jump'){
   $('#success').innerHTML='<span lang="en">'+highlighted(engine.question())+'</span><br><small>¡Correcto! Nico salta automáticamente.</small>';$('#success').hidden=false;sound('correct');
  }
  if(engine.state==='fail-run'){$('#success').hidden=true;$('#instruction').textContent=engine.result.outcome==='timeout'?'Tiempo agotado. Nico sigue sin saltar.':'Respuesta incorrecta. Nico sigue sin saltar.';}
  if(engine.state==='collision'){sound('hit');$('#instruction').textContent='Choque registrado: −1 vida. Lee la corrección antes de continuar.';}
  if(engine.state==='explanation'){
   const q=engine.question();card(engine.result.outcome==='timeout'?'Se acabaron los tres segundos.':'Revisa la posición de la palabra.',`<p class="result-sentence" lang="en">${highlighted(q)}</p><p>${q.translation}</p><div class="example">${q.explanation}</div><p class="small">Una vida menos. ${engine.lives?'Al continuar, Nico vuelve a una posición segura antes del mismo obstáculo. Las opciones cambian de lugar.':'Ya no quedan vidas. Puedes leer esta explicación antes de ver tu resultado.'}<br>Esta explicación no tiene cuenta atrás.</p>`,[['Continuar',()=>{engine.continue();viewKey='';sync();},true]],'CHOQUE · CORRECCIÓN SIN PRISA');
  }
  if(engine.state==='paused'){
   card('Actividad en pausa.','<p>La carrera y el reloj de respuesta están detenidos. El tiempo que quedaba se conserva.</p><p class="small">Pulsa Reanudar cuando estés listo. Volver a esta pestaña no reactiva el juego automáticamente.</p>',[['Reanudar',resume,true]],'PAUSA SEGURA');
  }
  if(engine.state==='arrival'){$('#success').innerHTML='<b class="arrival">12 / 12 · COPIA RECUPERADA</b>';$('#success').hidden=false;}
  if(engine.state==='victory'||engine.state==='gameover')summary(engine.state==='victory');
 }
 function answer(i){if(document.hidden||auxiliary)return;const accepted=engine.answer(engine.options[i],performance.now());if(accepted){buttons.forEach(b=>b.disabled=true);sync();}}
 function pause(){if(engine.pause(performance.now())){viewSerial++;viewKey='';sync();}}
 function resume(){if(document.hidden)return;auxiliary=null;engine.resume();viewKey='';lastTime=performance.now();sync();}
 function drawSprite(name,rect,x,y,height,pivot){const im=images[name];if(!im?.naturalWidth)return;const [sx,sy,w,h]=rect,k=height/h,p=pivot||[w/2,h];ctx.drawImage(im,sx,sy,w,h,x-p[0]*k,y-p[1]*k,w*k,h*k);}
 function prop(rect,x,y,height){ctx.fillStyle='#07102166';ctx.beginPath();ctx.ellipse(x,y,34,7,0,0,7);ctx.fill();drawSprite('props',rect,x,y,height);}
 function drawWorld(){
  ctx.clearRect(0,0,960,540);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#142032';ctx.fillRect(0,0,960,540);
  const camera=engine.camera,time=engine.worldTime;
  const offset=-(camera*.24%1152);for(let i=-1;i<2;i++)ctx.drawImage(images.street,offset+i*1152,-145,1152,768);
  const shade=ctx.createLinearGradient(0,0,0,410);shade.addColorStop(0,'#11162a18');shade.addColorStop(1,'#0b16263a');ctx.fillStyle=shade;ctx.fillRect(0,0,960,410);
  // Distant equipment scrolls more slowly than the playable maintenance walkway.
  const distant=-(camera*.55%780);for(let i=-1;i<3;i++){const x=distant+i*780;prop([773,320,97,283],x+90,407,150);prop([382,881,158,313],x+570,408,150);}
  for(let i=Math.floor(camera/96);i<Math.floor(camera/96)+12;i++){
   const x=i*96-camera;ctx.drawImage(images.street,840,604,150,80,x,410,96,72);ctx.fillStyle='#172d3ccc';ctx.fillRect(x,424,96,116);ctx.strokeStyle='#516976';ctx.strokeRect(x+2,426,92,65);
   ctx.fillStyle='#a1b0ad';ctx.fillRect(x,410,96,4);ctx.fillStyle='#3c424b';ctx.fillRect(x,415,96,8);
   for(let j=0;j<6;j++){ctx.fillStyle=j%2?'#ab8758':'#343a46';ctx.fillRect(x+j*16,416,15,5);}
   for(const [dx,dy] of [[9,437],[85,437],[9,481],[85,481]]){ctx.fillStyle='#71878a';ctx.fillRect(x+dx,dy,3,3);}
   ctx.fillStyle='#21303c';ctx.fillRect(x+18,498,60,42);ctx.fillStyle='#42606d';ctx.fillRect(x+18,498,60,4);
  }
  for(let i=0;i<RULES.total;i++){
   const o=engine.obstacle(i),x=o.x-camera;if(x<-150||x>1100)continue;
   ctx.fillStyle='#10142680';ctx.beginPath();ctx.ellipse(x+o.w/2,413,o.w*.7,8,0,0,7);ctx.fill();
   if(o.kind==='case')drawSprite('cargo',[74,175,721,553],x+o.w/2,410,o.h);
   else if(o.kind==='barrels')drawSprite('props',[362,624,252,249],x+o.w/2,410,o.h);
   else drawSprite('props',[667,610,296,266],x+o.w/2,410,o.h);
   ctx.fillStyle=i<engine.index?'#8bdac4':'#ffd08c';ctx.font='bold 11px Segoe UI';ctx.textAlign='center';ctx.fillText(i<engine.index?'✓':String(i+1).padStart(2,'0'),x+o.w/2,410-o.h-11);
   if(i===engine.index&&['running','question'].includes(engine.state)){ctx.strokeStyle='#ffcf8c';ctx.setLineDash([3,5]);ctx.strokeRect(x-8,410-o.h-4,o.w+16,o.h+8);ctx.setLineDash([]);}
  }
  const px=engine.x-camera;ctx.fillStyle='#08132288';ctx.beginPath();ctx.ellipse(px,414,24-Math.min(12,(410-engine.y)/20),6,0,0,7);ctx.fill();
  const jumping=engine.state==='jump'||(engine.state==='paused'&&engine.pausedFrom==='jump');const phase=jumping?2:Math.floor(time*10)%4;
  const f=RUNNER_ATLAS.frames.find(f=>f.direction==='east'&&f.walk_phase===phase);
  ctx.save();if(engine.state==='collision'){ctx.translate(px,engine.y);ctx.rotate(-.12);ctx.translate(-px,-engine.y);}
  drawSprite('nico',f.rect,px,engine.y,104,f.suggested_pivot);ctx.restore();
  if(engine.state==='collision'){
   const k=engine.phaseTime/.28;ctx.strokeStyle='#ffba87';ctx.lineWidth=3;for(let i=0;i<7;i++){const a=i/7*Math.PI*2;ctx.beginPath();ctx.moveTo(px+14+Math.cos(a)*10,engine.y-35+Math.sin(a)*10);ctx.lineTo(px+14+Math.cos(a)*(20+k*25),engine.y-35+Math.sin(a)*(20+k*25));ctx.stroke();}ctx.lineWidth=1;
  }
  if(engine.index>=12){
   const x=engine.obstacle(11).x+280-camera;prop([14,636,300,240],x,410,100);ctx.fillStyle='#112934';ctx.fillRect(x-88,237,176,42);ctx.strokeStyle='#83dace';ctx.strokeRect(x-88,237,176,42);ctx.fillStyle='#b4fff0';ctx.font='bold 16px Segoe UI';ctx.textAlign='center';ctx.fillText('EL UMBRAL',x,264);
  }
  const mobile=innerWidth<=600;
  if(mobile){if(canvas.width!==540){canvas.width=540;canvas.height=720;}screen.imageSmoothingEnabled=false;screen.drawImage(images.street,0,0,1536,1024,0,0,1080,720);screen.drawImage(buffer,90,0,540,540,0,180,540,540);}
  else{if(canvas.width!==960){canvas.width=960;canvas.height=540;}screen.imageSmoothingEnabled=false;screen.drawImage(buffer,0,0);}
 }
 function frame(now){
  const dt=(now-lastTime)/1000;lastTime=now;
  if(loaded){engine.update(dt,now);sync();
   if(engine.state==='question'){
    const remain=engine.remaining(now);$('#timer').textContent=(remain/1000).toFixed(3)+' s';$('#time-bar').style.transform=`scaleX(${Math.max(0,remain/RULES.questionMs)})`;
   }
   if(engine.score>lastScore){lastScore=engine.score;pointUntil=engine.worldTime+1.1;sound('point');}
   $('#point').hidden=engine.worldTime>=pointUntil||overlay.hidden===false;drawWorld();
  }
  requestAnimationFrame(frame);
 }
 buttons.forEach((b,i)=>b.onclick=()=>answer(i));$('#pause').onclick=pause;$('#rules').onclick=()=>showWords(engine.state==='menu');
 $('#restart').onclick=()=>{if(engine.state==='menu'){start();return;}engine.pause(performance.now());viewSerial++;auxiliary='restart';card('¿Empezar otra carrera?','<p>La nueva partida empieza con tres vidas, cero puntos y doce obstáculos.</p>',[['Conservar esta partida',()=>{auxiliary=null;if(engine.state==='paused')resume();else{viewKey='';sync();}},true],['Sí, reiniciar',start]],'REINICIAR');};
 $('#mute').onclick=()=>{prefs.muted=!prefs.muted;audioUI();};$('#volume').oninput=e=>{prefs.volume=+e.target.value;audioUI();};
 window.addEventListener('keydown',e=>{if(e.target.matches('input'))return;if(e.repeat)return;if(e.key==='1'||e.key==='2'){e.preventDefault();answer(+e.key-1);}if(e.key==='Escape'&&engine.state!=='paused'&&!auxiliary)pause();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);
 // Focus stays inside the active card. Question shortcuts remain 1 and 2.
 document.addEventListener('keydown',e=>{if(e.key!=='Tab'||overlay.hidden)return;const choices=[...$('#card').querySelectorAll('button')];if(!choices.length)return;const first=choices[0],last=choices[choices.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
 audioUI();requestAnimationFrame(frame);
 Promise.all(['nico','street','props','cargo'].map(name=>new Promise((resolve,reject)=>{const im=new Image();images[name]=im;im.onload=resolve;im.onerror=()=>reject(name);im.src='assets/'+name+'.webp';}))).then(()=>{loaded=true;sync();}).catch(name=>card('Revisa los archivos',`<p>No se pudo cargar assets/${escape(name)}.webp. Conserva la carpeta assets junto a index.html.</p>`,[['Volver a cargar',()=>location.reload(),true]],'RECURSO NO DISPONIBLE'));
 window.SignalRun={snapshot:()=>engine.snapshot(),rules:RULES,bank:RUNNER_QUESTIONS};
})();
