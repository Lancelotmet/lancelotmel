'use strict';
// Session-only state: no cookies, portal storage or academic results.
const demoMemory = new Map();
const demoStorage = {getItem:key=>demoMemory.get(key)||null,setItem:(key,value)=>demoMemory.set(key,value)};
function closeDemo(){
  if(window.parent!==window) window.parent.postMessage({type:'lancelot.demo.close'},'*');
  else window.location.href='/prom2027#demo';
}
document.getElementById('close-demo').addEventListener('click',closeDemo);
window.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeDemo();}});
