'use strict';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),D=require('../variants/five-v-five/轅門經典資料.js');
const key='sgk-swallow-interface-preview-v1';
function fixture(record){
 const store=new Map([[key,JSON.stringify({storyEvents:{xiaopeiStay:record,unrelated:{keep:1}},rewards:{coins:73},storyItems:{ore:2}})]]);
 const c={window:null,YuanmenStoryData:D,XuzhouSealUI:{completed:()=>true},ClassicStoryArt:{install(){},register(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},FiveVFiveGame:{read:()=>({})}};c.window=c;vm.runInNewContext(fs.readFileSync('variants/five-v-five/小沛求宿劇情.js','utf8'),c);
 const state={scene:'小沛館舍',active:null};const api={state,talk:(lines,action)=>{state.active={lines,action,index:0};},end:()=>{state.active=null;},render(){},notice(){},go:s=>{state.scene=s;}};c.XiaopeiStayUI.install(api);
 return {ui:c.XiaopeiStayUI,state,read:()=>JSON.parse(store.get(key)),click:label=>{const p=c.XiaopeiStayUI.scene(state.scene).points.find(x=>x[0]===label);assert(p,label);p[3]();},last:()=>{state.active.index=state.active.lines.length-1;return c.XiaopeiStayUI.finish(state.active.action);}};
}
const f=fixture({phase:'briefed',yuanmenVersion:1,yuanmenReceipts:[],legacy:'keep'});
assert(!f.ui.scene('小沛館舍').points.some(p=>p[0]==='陳登'));assert(!f.ui.ownsScene(D.field));
for(const step of D.steps){
 f.state.scene=step.scene;f.click(step.label);assert.throws(()=>f.ui.finish(f.state.active.action));
 const a=f.state.active;f.state.scene='內城';assert.throws(()=>f.last());f.state.scene=step.scene;f.state.active=a;f.last();
 assert.equal(D.index(f.read().storyEvents.xiaopeiStay),D.steps.indexOf(step)+1);assert.throws(()=>f.ui.finish('xiaopei-yuanmen:'+step.id));
 assert.equal(f.read().storyEvents.xiaopeiStay.legacy,'keep');
}
assert(!f.ui.completed());f.click('陳登');f.last();assert(f.ui.completed());
assert.deepEqual(f.read().rewards,{coins:73});assert.deepEqual(f.read().storyItems,{ore:2});assert.deepEqual(f.read().storyEvents.unrelated,{keep:1});
for(const phase of ['traveled','heard','lent','briefed','routed']){const old=fixture({phase,legacy:'keep'}),before=old.read();assert.equal(old.ui.completed(),phase==='routed');assert.deepEqual(old.read(),before);assert(!old.ui.ownsScene(D.field));if(phase==='briefed'){old.click('陳登');old.last();assert(old.ui.completed());assert.equal(old.read().storyEvents.xiaopeiStay.legacy,'keep');}}
assert(!fixture({phase:'routed',yuanmenVersion:1,yuanmenReceipts:['returned']}).ui.completed());
assert.throws(()=>D.advance({phase:'briefed',yuanmenVersion:1,yuanmenReceipts:[]},'hit'));
console.log('PASS Yuanmen: nine ordered receipts, correct room and last line, no new rewards/fates, five legacy phases retained.');
