(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.RunnerEngine=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const RULES=Object.freeze({questionMs:3000,speed:190,gravity:1100,jumpVelocity:-660,ground:410,triggerDistance:110,playerHalfWidth:15,playerHeight:74,total:12,lives:3,step:1/120});
  const ACTIVE=new Set(['running','jump','fail-run','collision','arrival']);
  function shuffle(a,rng){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function deck(bank,rng){
    const too=shuffle(bank.filter(q=>q.answer==='too'),rng).slice(0,6);
    const neg=shuffle(bank.filter(q=>q.pattern==='not-enough'),rng).slice(0,2);
    const pos=shuffle(bank.filter(q=>q.pattern==='enough'),rng).slice(0,4);
    return shuffle([...too,...pos,...neg],rng);
  }
  class Engine {
    constructor(bank,rng=Math.random){this.bank=bank;this.rng=rng;this.runId=0;this.reset();}
    reset(){
      this.runId++;this.state='menu';this.questions=[];this.index=0;this.lives=RULES.lives;this.score=0;this.first=0;this.wrong=0;this.timeouts=0;
      this.x=100;this.y=RULES.ground;this.camera=0;this.worldTime=0;this.jumpTime=0;this.phaseTime=0;this.questionStart=null;this.deadline=null;this.budget=RULES.questionMs;
      this.presentation=0;this.options=['too','enough'];this.attempts=Array(RULES.total).fill(0);this.records=[];this.result=null;this.pausedFrom=null;this.pauseRemaining=null;this.reasons={too:0,enough:0,'not-enough':0};
    }
    start(){this.reset();this.questions=deck(this.bank,this.rng);this.state='running';}
    obstacle(i=this.index){const types=[{kind:'case',w:58,h:48},{kind:'barrels',w:64,h:58},{kind:'barrier',w:62,h:64}];return {x:600+i*480,...types[i%3]};}
    question(){return this.questions[this.index]||null;}
    remaining(now){if(this.state==='paused'&&this.pausedFrom==='question')return this.pauseRemaining;return this.deadline===null?this.budget:Math.max(0,this.deadline-now);}
    openQuestion(){
      this.state='question';this.presentation++;this.attempts[this.index]++;this.options=this.presentation%2?['too','enough']:['enough','too'];
      this.questionStart=null;this.deadline=null;this.budget=RULES.questionMs;this.result=null;
    }
    armQuestion(now){if(this.state!=='question'||this.deadline!==null)return false;this.questionStart=now;this.deadline=now+this.budget;return true;}
    answer(option,now){
      if(this.state!=='question'||this.deadline===null||!this.options.includes(option))return false;
      // A click at or after the deadline is a timeout. Both paths share one guarded resolver.
      if(now>=this.deadline)return this.resolve('timeout',now);
      return this.resolve(option===this.question().answer?'correct':'wrong',now,option);
    }
    resolve(outcome,now,choice=null){
      if(this.state!=='question'||this.deadline===null)return false;
      const q=this.question();this.result={outcome,choice,question:q.id,full:q.full,answer:q.answer,elapsed:Math.min(RULES.questionMs,Math.max(0,RULES.questionMs-(this.deadline-now))),attempt:this.attempts[this.index],charged:false};
      this.records.push({...this.result,index:this.index});this.phaseTime=0;
      if(outcome==='correct'){this.state='jump';this.jumpTime=0;}
      else {this.state='fail-run';if(outcome==='wrong')this.wrong++;else this.timeouts++;this.reasons[q.pattern]++;}
      this.deadline=null;return true;
    }
    pause(now){
      if(['menu','paused','victory','gameover'].includes(this.state))return false;
      if(this.state==='question'&&this.deadline!==null&&now>=this.deadline)this.resolve('timeout',now);
      this.pausedFrom=this.state;this.pauseRemaining=this.state==='question'?this.remaining(now):null;this.deadline=null;this.state='paused';return true;
    }
    resume(){
      if(this.state!=='paused')return false;this.state=this.pausedFrom;this.pausedFrom=null;
      if(this.state==='question'){this.budget=this.pauseRemaining;this.questionStart=null;this.deadline=null;}
      return true;
    }
    continue(){
      if(this.state!=='explanation')return false;
      if(this.lives<=0){this.state='gameover';return true;}
      this.x=this.obstacle().x-RULES.triggerDistance;this.y=RULES.ground;this.camera=Math.max(0,this.x-220);this.openQuestion();return true;
    }
    overlaps(o){return this.x+RULES.playerHalfWidth>o.x&&this.x-RULES.playerHalfWidth<o.x+o.w&&this.y>RULES.ground-o.h&&this.y-RULES.playerHeight<RULES.ground;}
    collide(){
      if(!this.result||this.result.charged)return;
      this.result.charged=true;this.lives=Math.max(0,this.lives-1);this.state='collision';this.phaseTime=0;
    }
    update(dt,now){
      if(this.state==='question'){if(this.deadline!==null&&now>=this.deadline)this.resolve('timeout',now);return;}
      if(!ACTIVE.has(this.state))return;
      let left=Math.max(0,Math.min(dt,.1));
      while(left>1e-8&&ACTIVE.has(this.state)){
        const step=Math.min(RULES.step,left);left-=step;this.worldTime+=step;this.phaseTime+=step;
        if(this.state==='collision'){if(this.phaseTime>=.28)this.state='explanation';continue;}
        this.x+=RULES.speed*step;
        if(this.state==='arrival'){if(this.phaseTime>=1.4)this.state='victory';this.camera=Math.max(0,this.x-220);continue;}
        const o=this.obstacle();
        if(this.state==='running'&&this.x>=o.x-RULES.triggerDistance){this.x=o.x-RULES.triggerDistance;this.camera=Math.max(0,this.x-220);this.openQuestion();break;}
        if(this.state==='jump'){
          this.jumpTime+=step;this.y=RULES.ground+RULES.jumpVelocity*this.jumpTime+RULES.gravity*this.jumpTime*this.jumpTime/2;
          if(this.y>=RULES.ground&&this.jumpTime>.1){
            this.y=RULES.ground;
            if(this.x-RULES.playerHalfWidth>o.x+o.w){this.score++;if(this.attempts[this.index]===1)this.first++;this.index++;this.phaseTime=0;this.state=this.index===RULES.total?'arrival':'running';}
          }
        }
        if(this.state==='fail-run'&&this.overlaps(o)){this.x=o.x-RULES.playerHalfWidth+1;this.collide();}
        this.camera=Math.max(0,this.x-220);
      }
    }
    recommendation(){const [pattern,count]=Object.entries(this.reasons).sort((a,b)=>b[1]-a[1])[0];if(!count)return 'Buen recorrido. Sigue alternando too heavy, strong enough e isn’t strong enough con otros objetos.';return pattern==='too'?'Practica TOO antes del adjetivo: too heavy, too dark.':pattern==='not-enough'?'Practica isn’t + adjetivo + ENOUGH: isn’t strong enough. El nivel necesario no se alcanza.':'Practica ENOUGH después del adjetivo: strong enough, clear enough.';}
    snapshot(){return JSON.parse(JSON.stringify({state:this.state,runId:this.runId,index:this.index,lives:this.lives,score:this.score,first:this.first,wrong:this.wrong,timeouts:this.timeouts,x:this.x,y:this.y,camera:this.camera,worldTime:this.worldTime,deadline:this.deadline,questionStart:this.questionStart,budget:this.budget,presentation:this.presentation,options:this.options,attempts:this.attempts,question:this.question(),result:this.result,pausedFrom:this.pausedFrom,pauseRemaining:this.pauseRemaining,records:this.records}));}
  }
  return {Engine,RULES,deck};
});
