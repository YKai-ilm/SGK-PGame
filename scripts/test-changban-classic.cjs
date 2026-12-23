'use strict';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm');
const D=require('../variants/five-v-five/長坂經典資料.js');
const key='sgk-swallow-interface-preview-v1';
function fixture(record){
 const store=new Map([[key,JSON.stringify({storyEvents:{changbanRollCall:record,unrelated:{keep:1}},rewards:{coins:73},storyItems:{ore:2}})]]);
 const c={window:null,ChangbanStandData:D,SWALLOW_CAMPAIGN:true,ChangbanRescueUI:{completed:()=>true},ChangbanRescue:{progress:()=>({reached:true})},ClassicStoryArt:{install(){},register(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}};c.window=c;vm.runInNewContext(fs.readFileSync('variants/five-v-five/橋頭點名劇情.js','utf8'),c);
 const state={scene:'長坂橋頭',active:null};const api={state,talk:(lines,action)=>{state.active={lines,action,index:0};},end:()=>{state.active=null;},render(){},notice(){},go:s=>{state.scene=s;}};c.ChangbanRollCallUI.install(api);
 return {ui:c.ChangbanRollCallUI,state,read:()=>JSON.parse(store.get(key)),click:label=>{const p=c.ChangbanRollCallUI.scene(state.scene).points.find(x=>x[0]===label);assert(p,label);p[3]();},last:()=>{state.active.index=state.active.lines.length-1;return c.ChangbanRollCallUI.finish(state.active.action);}};
}
const f=fixture({phase:'warned',standVersion:1,standReceipts:[]});
assert(!f.ui.scene('長坂橋頭').points.some(p=>p[0]==='劉備'));
for(const step of D.steps){
 f.click(step.label);assert.throws(()=>f.ui.finish(f.state.active.action));assert.equal(D.index(f.read().storyEvents.changbanRollCall),D.steps.indexOf(step));
 const active=f.state.active;f.state.scene='坡下後隊';assert.throws(()=>f.last());f.state.scene='長坂橋頭';f.state.active=active;f.last();
 assert.equal(D.index(f.read().storyEvents.changbanRollCall),D.steps.indexOf(step)+1);
 assert.throws(()=>f.ui.finish('changban-stand:'+step.id));
}
assert.equal(f.ui.scene('長坂橋頭').image,D.broken);assert(!f.ui.completed());f.click('劉備');f.last();assert(!f.ui.completed());f.click('驛使');f.last();assert(f.ui.completed());
assert.deepEqual(f.read().rewards,{coins:73});assert.deepEqual(f.read().storyItems,{ore:2});assert.deepEqual(f.read().storyEvents.unrelated,{keep:1});
for(const phase of ['arrived','warned','listed','heard']){
 const old=fixture({phase,legacy:'keep'}),before=old.read();assert.equal(old.ui.scene('長坂橋頭').image,'長坂橋頭-v1.webp');assert.equal(old.ui.completed(),phase==='heard');assert.deepEqual(old.read(),before);
 if(phase==='warned'){old.click('劉備');old.last();assert.equal(old.read().storyEvents.changbanRollCall.phase,'listed');assert.equal(old.read().storyEvents.changbanRollCall.legacy,'keep');}
}
assert(!fixture({phase:'heard',standVersion:1,standReceipts:['cut']}).ui.completed());
assert.throws(()=>D.advance({phase:'warned',standVersion:1,standReceipts:[]},'third'));
console.log('PASS Changban: six ordered receipts, last-line/place guards, no extra rewards or fate writes, four legacy phases unchanged.');
