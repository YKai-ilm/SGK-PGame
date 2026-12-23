'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),D=require('../variants/five-v-five/華容經典資料.js');
const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1';
function fixture(phase=null,legacy=false){
 const store=new Map(),read=k=>JSON.parse(store.get(k)||'{}'),write=(k,v)=>store.set(k,JSON.stringify(v));
 write(pk,{storyFaction:'蜀',storyEvents:{...(phase?{huarongRelief:{phase,...(!legacy?{classicVersion:1}:{})}}:{}),keep:{life:'resting'}},coins:88,items:{ore:3}});write(ck,{scene:phase?D.road:'赤壁水寨',active:null});
 const c={SWALLOW_CAMPAIGN:true,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},RedCliffsEscortUI:{completed:()=>true},GuchengDrumsUI:{completed:()=>true},ClassicStoryArt:{register:(id,fn)=>c.art=fn}};c.window=c;vm.createContext(c);
 for(const n of ['華容餘路劇情.js','華容經典資料.js','華容經典劇情.js','江陵議盟劇情.js'])vm.runInContext(fs.readFileSync('variants/five-v-five/'+n,'utf8'),c);
 const state=read(ck);let menu;
 const api={state,save:()=>write(ck,state),talk:(lines,action)=>{state.active={lines,index:0,action};write(ck,state);},end:()=>{state.active=null;write(ck,state);},go:n=>{state.scene=n;state.active=null;write(ck,state);},render(){},notice(){},menu:(_a,_b,choices)=>menu=choices};c.HuarongReliefUI.install(api);c.JianglingCouncilUI.install(api);
 const point=n=>{const s=c.HuarongReliefUI.scene(state.scene)||c.JianglingCouncilUI.scene(state.scene);const q=s?.points.find(p=>p[0]===n);assert(q,state.scene+' missing '+n);q[3]();};
 const choose=n=>{const q=menu?.find(p=>p[0]===n);assert(q,n);q[1]();};
 const finish=()=>{const a=state.active;assert(a);a.index=a.lines.length-1;write(ck,state);if(!c.HuarongReliefUI.finish(a.action))c.JianglingCouncilUI.finish(a.action);};
 return {store,read,write,c,state,api,point,choose,finish};
}
const f=fixture(),{c,state,read,write,api,point,choose,finish}=f,before=read(pk);
c.HuarongReliefUI.departurePoint()[3]();choose('確認赴華容道');assert.equal(read(pk).storyEvents.huarongRelief.classicVersion,1);assert.equal(c.JianglingCouncilUI.departurePoint(),null);
point('軍議帳');point('離開');assert.equal(state.scene,D.road);assert(!c.HuarongClassic.advance(D.pass,'block'));
for(const step of D.steps){
 if(step.id==='scout'){
  api.go(D.road);assert(!c.HuarongClassic.canRead(step));for(const label of ['前哨','看軍盔','問逃難者','劉備']){point(label);finish();}point('確認留路');choose('確認留路');finish();
  assert(c.HuarongReliefUI.completed());assert.equal(c.JianglingCouncilUI.departurePoint(),null);point('往歇腳棚');choose('確認往歇腳棚');point('逃難者');finish();point('前哨');finish();point('回華容道');
 }
 api.go(step.scene);point(step.label);const a=state.active;assert.throws(()=>c.HuarongReliefUI.finish(a.action));a.index=a.lines.length-1;
 write(ck,{...state,scene:step.scene===D.hall?D.road:D.hall});assert.throws(()=>c.HuarongReliefUI.finish(a.action));write(ck,state);
 const bad=JSON.parse(JSON.stringify(state));bad.active.lines[0][1]='changed';write(ck,bad);assert.throws(()=>c.HuarongReliefUI.finish(a.action));write(ck,state);
 if(step.art)assert.equal(c.art(a).image,step.art);finish();assert(!c.HuarongClassic.advance(step.scene,step.id));
 if(step.id!=='file')assert.equal(c.JianglingCouncilUI.departurePoint(),null);
}
assert(c.HuarongClassic.complete());assert.deepEqual(read(pk).items,before.items);assert.equal(read(pk).coins,before.coins);assert.deepEqual(read(pk).storyEvents.keep,before.storyEvents.keep);assert.deepEqual(read(pk).storyEvents.huarongRefuge,{civilians:true,scout:true});
point('離開');c.JianglingCouncilUI.departurePoint()[3]();choose('確認赴江陵南渡');assert.equal(state.scene,'江陵南渡');assert(c.JianglingCouncilUI.ownsScene(state.scene));
for(const phase of ['arrived','scouted','helmet','identified','cleared','closed']){const old=fixture(phase,true);assert(old.c.HuarongClassic.readyForJiangling());assert.equal(!!old.c.JianglingCouncilUI.departurePoint(),phase==='closed');assert.equal(old.read(pk).storyEvents.huarongRelief.classicVersion,undefined);}
const missing=fixture('closed');missing.c.GuchengDrumsUI.completed=()=>false;assert(!missing.c.HuarongClassic.canRead(D.steps[0]));assert(!missing.c.HuarongClassic.advance(D.hall,'order'));assert(!missing.c.HuarongClassic.readyForJiangling());missing.c.SWALLOW_CAMPAIGN=false;assert(!missing.c.HuarongReliefUI.ownsScene(D.hall));
console.log('PASS Huarong: ten last-line/place steps, civilian gate, no skip to Jiangling, actual reunion gate, two event images, legacy optional, refuge and unrelated saves preserved.');
module.exports={fixture};
