/* A2: adjective-only ENOUGH. The blank position makes exactly one of TOO / ENOUGH valid. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.RUNNER_QUESTIONS=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const rows=[
    ['T01','This box is ___ heavy.','too','Esta caja es demasiado pesada.','heavy'],
    ['T02','This room is ___ dark.','too','Esta habitación está demasiado oscura.','dark'],
    ['T03','I am ___ tired to run.','too','Estoy demasiado cansado para correr.','tired'],
    ['T04','This bag is ___ heavy.','too','Esta bolsa es demasiado pesada.','heavy'],
    ['T05','The alarm is ___ loud.','too','La alarma suena demasiado fuerte.','loud'],
    ['T06','This gap is ___ narrow.','too','Este hueco es demasiado estrecho.','narrow'],
    ['T07','This device is ___ expensive.','too','Este dispositivo es demasiado caro.','expensive'],
    ['T08','This room is ___ cold.','too','Esta habitación está demasiado fría.','cold'],
    ['T09','The water is ___ hot.','too','El agua está demasiado caliente.','hot'],
    ['T10','This door is ___ small.','too','Esta puerta es demasiado pequeña.','small'],
    ['T11','The bridge is ___ weak.','too','El puente es demasiado débil.','weak'],
    ['T12','This road is ___ wet.','too','Esta carretera está demasiado mojada.','wet'],
    ['T13','The music is ___ loud.','too','La música está demasiado alta.','loud'],
    ['T14','The wall is ___ high.','too','El muro es demasiado alto.','high'],
    ['T15','This coat is ___ big.','too','Este abrigo es demasiado grande.','big'],
    ['T16','The signal is ___ weak.','too','La señal es demasiado débil.','weak'],
    ['E01','The signal is strong ___.','enough','La señal es lo bastante fuerte.','strong'],
    ['E02','The door is wide ___.','enough','La puerta es lo bastante ancha.','wide'],
    ['E03','I am fast ___ to win.','enough','Soy lo bastante rápido para ganar.','fast'],
    ['E04','The bridge is strong ___.','enough','El puente es lo bastante fuerte.','strong'],
    ['E05','The message is clear ___.','enough','El mensaje es lo bastante claro.','clear'],
    ['E06','The light is bright ___.','enough','La luz es lo bastante intensa.','bright'],
    ['E07','The platform is large ___.','enough','La plataforma es lo bastante grande.','large'],
    ['E08','The signal isn’t strong ___.','enough','La señal no es lo bastante fuerte.','strong'],
    ['E09','This door isn’t wide ___.','enough','Esta puerta no es lo bastante ancha.','wide'],
    ['E10','The message isn’t clear ___.','enough','El mensaje no es lo bastante claro.','clear'],
    ['E11','This room isn’t bright ___.','enough','Esta habitación no es lo bastante luminosa.','bright'],
    ['E12','The bridge isn’t strong ___.','enough','El puente no es lo bastante fuerte.','strong'],
    ['E13','The platform isn’t large ___.','enough','La plataforma no es lo bastante grande.','large'],
    ['E14','This bag is big ___.','enough','Esta bolsa es lo bastante grande.','big'],
    ['E15','The water is warm ___.','enough','El agua está lo bastante tibia.','warm'],
    ['E16','The road is wide ___.','enough','La carretera es lo bastante ancha.','wide']
  ];
  return rows.map(([id,sentence,answer,translation,adjective])=>Object.freeze({id,sentence,answer,full:sentence.replace('___',answer),translation,adjective,
    pattern:answer==='too'?'too':sentence.includes('isn’t')?'not-enough':'enough',
    explanation:answer==='too'?`TOO va antes del adjetivo: too ${adjective}. Indica un exceso que crea un problema.`:`ENOUGH va después del adjetivo: ${adjective} enough.${sentence.includes('isn’t')?' Con isn’t, el nivel necesario no se alcanza.':' Indica que se alcanza el nivel necesario.'}`}));
});
