'use strict';
const assert=require('assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const D=require('../variants/five-v-five/赤壁經典資料.js'),key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
const data=new Map(),c={console,crypto:{randomUUID:()=> 'epic-test-battle'},document:{body:{dataset:{}}},SWALLOW_CAMPAIGN:true,ChaisangCouncilUI:{completed:()=>true},SharedWallet:{init:s=>s.rewards.wallet},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}};c.window=c;vm.createContext(c);
for(const n of ['赤壁經典資料.js','赤壁應火劇情.js','赤壁經典劇情.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../variants/five-v-five',n),'utf8'),c);
const profile=()=>JSON.parse(data.get(key)),put=p=>data.set(key,JSON.stringify(p));
const sentinel={wallet:{coins:1234},history:['already-claimed']};
put({storyEvents:{chaisangCouncil:{phase:'ready'},other:{keep:true},redCliffsEscort:{arrived:true}},rewards:sentinel,storyItems:{rare:3}});
const api={state:{scene:D.hall,active:null},end(){this.state.active=null;},render(){},talk(lines,action){this.state.active={lines,index:0,action};},go(n){this.state.scene=n;data.set(city,JSON.stringify(this.state));},notice(){}};
c.RedCliffsEscortUI.install(api);c.RedCliffsEpic.begin();
const initial=JSON.stringify(profile());assert.equal(c.RedCliffsEpic.advance(D.fire,'ignite'),false);assert.equal(JSON.stringify(profile()),initial);
for(let i=0;i<D.steps.length;i++){
 const s=D.steps[i];assert.equal(c.RedCliffsEpic.readyForBattle(),false);assert.equal(c.RedCliffsEpic.advance('wrong',s[0]),false);
 api.go(s[1]);const scene=c.RedCliffsEscortUI.scene(s[1]);assert(scene.points.some(p=>p[0]===s[2]),s[0]);
 scene.points.find(p=>p[0]===s[2])[3]();assert.throws(()=>c.RedCliffsEscortUI.finish(api.state.active.action));
 api.state.active.index=api.state.active.lines.length-1;c.RedCliffsEscortUI.finish(api.state.active.action);
 assert.equal(c.RedCliffsEpic.advance(s[1],s[0]),false,'repeat must not advance');
 assert.equal(D.index(c.RedCliffsEpic.progress()),i+1);
 assert.deepEqual(profile().rewards,sentinel);assert.deepEqual(profile().storyItems,{rare:3});assert.deepEqual(profile().storyEvents.other,{keep:true});
}
assert.equal(c.RedCliffsEpic.readyForBattle(),true);api.go('赤壁水寨');c.RedCliffsEscort.advance('briefed');c.RedCliffsEscort.advance('prepared');
const run=c.RedCliffsEscort.begin();assert.equal(c.RedCliffsEscort.settle('wrong','victory',1234),false);assert.equal(c.RedCliffsEscort.settle(run,'retreat',1234),true);assert.equal(c.RedCliffsEscort.won(),false);assert.equal(D.index(c.RedCliffsEpic.progress()),14);
c.RedCliffsEscort.begin();assert(c.RedCliffsEscort.settle(run,'victory',1234));assert(c.RedCliffsEscort.advance('checked'));assert(c.RedCliffsEscort.advance('reported'));assert(c.RedCliffsEscortUI.completed());
for(const old of [{arrived:true,briefed:true},{prepared:true,pending:{runId:'old'}},{prepared:true,wonRun:'old',last:{runId:'old',outcome:'victory'},checked:true,reported:true}]){
 put({storyEvents:{redCliffsEscort:old},rewards:sentinel});const before=data.get(key);assert(c.RedCliffsEpic.readyForBattle());assert.equal(data.get(key),before,'reading legacy save must not mutate it');
}
put({storyEvents:{redCliffsEpic:{version:1,receipts:['alliance']},redCliffsEscort:{arrived:true,prepared:true}},rewards:sentinel});api.go('赤壁水寨');assert.throws(()=>c.RedCliffsEscort.begin(),/借箭/);
assert.equal(D.index({receipts:['alliance','ignite']}),1);assert.equal(D.canEnter({},D.fire),false);
console.log('Red Cliffs passed: 14 ordered receipts, wrong-place/skip/early-finish guards, repeat safety, retreat, rewards preservation and legacy saves.');
