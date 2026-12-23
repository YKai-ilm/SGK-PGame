'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('dist/swallow/guide/蜀線第20章攻略.html','utf8');
const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.startsWith('(()=>{const rounds='));assert(script);
const end=script.indexOf('const assert={ok(){}};');assert(end>0);
const c={assert};vm.createContext(c);vm.runInContext(script.slice(0,end)+'globalThis.api={rounds,newState,perform,visible};})();',c);
for(const order of ['supplyJ','rescueJ']){
 const {perform,visible,newState}=c.api,s=newState(20),act=k=>assert(perform(20,s,'act',k),'action '+k),move=k=>assert(perform(20,s,'route',k),'route '+k);
 for(const k of ['ferry20','pass20','ledger20','meng20','acc20'])act(k);move('20-1');for(const k of ['briefQ','guardQ','winQ','consentQ','doneQ'])act(k);move('20-2');for(const k of ['pingJ','officerJ',order,'winJ',order==='supplyJ'?'wellJ':'ridgeJ','doneJ'])act(k);
 assert(!visible(20,s).some(e=>e[1]==='20-3'));move('ec-outer');act('ec-warning');move('ec-town');
 for(const id of Object.keys(c.api.rounds[20].nodes).filter(id=>id.startsWith('ec-room-'))){move(id);move('ec-town');}
 const line=perform(20,s,'act','ec-grain');assert.match(line,order==='supplyJ'?/井口/:/前哨/);move('ec-hall');act('ec-plan');move('ec-town');move('ec-outer');act('ec-gate');move('ec-town');act('ec-quiet');move('ec-tower');assert.equal(perform(20,s,'act','ec-watch'),'');act('ec-qin');act('ec-watch');move('ec-town');move('ec-hall');act('ec-handover');move('ec-town');move('ec-outer');move('20-2');move('20-3');
 assert.equal(s.place,'20-3');assert(s.flags.has(order));assert.equal(perform(20,s,'act','ec-handover'),'');
}
console.log('PASS chapter20 existing continuous route: both street choices, 8 required empty-city steps, nine room returns, no early Chencang and no repeat completion.');
