'use strict';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),crypto=require('crypto'),D=require('../variants/five-v-five/虎牢經典資料.js');
const key='sgk-swallow-interface-preview-v1';
function fixture(record={},cast=['關羽','張飛']){
 const store=new Map([[key,JSON.stringify({storyFaction:'蜀',storyEvents:{dongRelief:{completed:true},dongSishui:{reported:true},dongHulao:record,unrelated:{keep:1}},rewards:{wallet:{coins:73}},storyItems:{ore:2}})],['sgk-swallow-taoyuan-dialogue-v1',JSON.stringify({party:cast})]]);
 const c={window:null,HulaoClassicData:D,SWALLOW_CAMPAIGN:true,crypto,SharedWallet:{init:s=>s.rewards.wallet},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};c.window=c;
 for(const file of ['虎牢鏖戰進度.js','關城內景.js','虎牢鏖戰劇情.js'])vm.runInNewContext(fs.readFileSync('variants/five-v-five/'+file,'utf8'),c);
 const state={scene:'聯軍營地',active:null};const api={state,talk:(lines,action)=>{state.active={lines,action,index:0};},end:()=>{state.active=null;},render(){},notice(){},menu(){},go:s=>{state.scene=s;}};c.DongHulaoUI.install(api);
 return {model:c.DongHulao,ui:c.DongHulaoUI,state,read:()=>JSON.parse(store.get(key)),last:()=>{state.active.index=state.active.lines.length-1;return c.DongHulaoUI.finish(state.active.action);},finishFlag(flag,scene){state.scene=scene;state.active={action:'dong-hulao:'+flag,index:1,lines:[['a','b'],['c','d']]};return c.DongHulaoUI.finish(state.active.action);}};
}
for(const cast of [[],['關羽'],['張飛'],['關羽','張飛']]){
 const f=fixture({},cast);f.finishFlag('ordered','聯軍營地');assert.deepEqual(Array.from(f.model.progress().duelCast),cast.length===2?['關羽','張飛']:cast);
 f.finishFlag('briefed','虎牢關前陣');f.finishFlag('challenged','虎牢關前陣');
 assert.throws(()=>f.model.begin());assert.equal(f.model.duel('liu'),false);assert.equal(f.model.advance('checked'),false);
 for(const step of D.steps(f.model.progress())){
  f.state.scene='虎牢關前陣';const point=f.ui.scene(f.state.scene).points.find(p=>p[0]===step.label);assert(point);point[3]();
  assert.throws(()=>f.ui.finish(f.state.active.action));const a=f.state.active;f.state.scene='聯軍營地';assert.throws(()=>f.last());f.state.scene='虎牢關前陣';f.state.active=a;f.last();
  assert.equal(f.model.duel(step.id),false,'duplicate step');
 }
 assert(D.done(f.model.progress()));const a=f.model.begin();assert.equal(f.model.settle('forged','victory',12345),false);assert.equal(f.model.settle(a,'retreat',73),true);assert(!f.model.progress().wonRun);assert.equal(f.model.advance('duelRetreated'),false);
 const b=f.model.begin();assert.notEqual(a,b);assert(f.model.settle(b,'victory',91));assert(!f.ui.ownsScene('虎牢關關內'));assert.equal(f.model.advance('checked'),false);
 f.state.scene='虎牢關前陣';f.ui.scene(f.state.scene).points.find(p=>p[0]==='關前戰況')[3]();assert.throws(()=>f.ui.finish(f.state.active.action));f.last();assert(f.ui.ownsScene('虎牢關關內'));
 assert.throws(()=>f.finishFlag('checked','虎牢關前陣'));f.finishFlag('checked','虎牢關守備署');f.finishFlag('reported','聯軍營地');
 const before=f.read();assert(f.model.settle(b,'victory',99999));assert.deepEqual(f.read(),before);assert.deepEqual(before.rewards,{wallet:{coins:91}});assert.deepEqual(before.storyItems,{ore:2});assert.deepEqual(before.storyEvents.unrelated,{keep:1});assert(!before.officerFates);
}
for(const record of [{ordered:true},{ordered:true,briefed:true,challenged:true},{ordered:true,briefed:true,challenged:true,wonRun:'old'},{ordered:true,briefed:true,challenged:true,wonRun:'old',checked:true,reported:true}]){
 const f=fixture(record),before=f.read();assert(D.done(f.model.progress()));assert(D.entered(f.model.progress()));assert.deepEqual(f.read(),before);if(record.wonRun)assert(f.ui.ownsScene('虎牢關關內'));else if(record.challenged)assert(f.model.begin());
}
const interrupted=fixture({ordered:true,briefed:true,challenged:true,wonRun:'old'});interrupted.finishFlag('checked','虎牢關前陣');assert(interrupted.model.progress().checked);
console.log('PASS Hulao: four companion cases, ordered last-line/place guards, native battle receipt gate, retreat/retry, pass office handover, duplicate settlement and legacy/mid-dialogue preservation.');
