'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),D=require('../variants/five-v-five/空城經典資料.js');
const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',gk='sgk-swallow-party-v1',prior={runId:'qishan',accordRun:'southern'};
function fixture(order='supply',legacy=false,closed=true){
 const store=new Map(),read=k=>JSON.parse(store.get(k)||'{}'),write=(k,v)=>store.set(k,JSON.stringify(v));
 const p={prior,ping:'qishan',blessing:'qishan',order,wonRun:'jieting',last:{runId:'jieting',outcome:'victory',order},confirmed:{runId:'jieting',order},...(closed?{report:'jieting'}:{}),...(!legacy?{emptyCityVersion:1}:{})};
 write(pk,{storyFaction:'蜀',storyEvents:{jietingPlans:p,keep:{life:'resting'}},wallet:{coins:88},items:{ore:3}});write(ck,{scene:'街亭石口',active:null});write(gk,{coins:88,items:{keep:1}});
 const c={SWALLOW_CAMPAIGN:true,crypto:require('crypto').webcrypto,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},QishanExpeditionUI:{result:()=>({...prior,recruit:'姜維'})},SharedWallet:{init:s=>s.wallet}};c.window=c;vm.createContext(c);
 for(const file of ['共用室內場景資料.js',...['北伐關卡共用.js','街亭兩策劇情.js','空城經典資料.js','空城經典劇情.js','陳倉回策劇情.js'].map(n=>'variants/five-v-five/'+n)])vm.runInContext(fs.readFileSync(file,'utf8'),c);
 const state=read(ck);let menu,service,shop;
 const api={state,save:()=>write(ck,state),talk:(lines,action)=>{state.active={lines,index:0,action};write(ck,state);},end:()=>{state.active=null;write(ck,state);},go:n=>{state.scene=n;state.active=null;write(ck,state);},render(){},notice(){},menu:(_a,_b,choices)=>menu=choices,service:(...a)=>service=a,shopTalk:(...a)=>shop=a};c.JietingPlansUI.install(api);c.ChencangReturnUI.install(api);
 const point=n=>{const v=c.JietingPlansUI.scene(state.scene)?.points.find(p=>p[0]===n);assert(v,state.scene+' missing '+n);v[3]();};
 const choose=n=>{const v=menu?.find(p=>p[0]===n);assert(v,n);v[1]();};
 const finish=()=>{const a=state.active;assert(a);a.index=a.lines.length-1;write(ck,state);c.JietingPlansUI.finish(a.action);};
 return {store,read,write,c,p,state,api,point,choose,finish,get service(){return service;},get shop(){return shop;}};
}
for(const order of ['supply','rescue']){
 const f=fixture(order),{c,state,read,write,api,point,finish}=f,original=JSON.stringify(c.JietingPlansUI.result()),before=read(pk);
 assert.equal(c.ChencangReturnUI.departurePoint(),null);assert(!c.EmptyCityEpisode.advance(D.tower,'qin'));
 point('西城');point('西城城內');
 for(const room of D.rooms){point(room);assert.equal(state.scene,'西城・'+room);assert(c.JietingPlansUI.scene(state.scene).image);point('離開');assert.equal(state.scene,D.town);}
 point('客棧');point('客棧掌櫃');assert.deepEqual(f.service,['客棧','xicheng']);point('離開');point('道具店');point('雜貨掌櫃');assert.equal(f.shop[1],'xicheng');point('離開');point('離開');
 for(const [i,step]of D.steps.entries()){
  api.go(step.scene);point(step.label);const a=state.active;
  assert.throws(()=>c.JietingPlansUI.finish(a.action));a.index=a.lines.length-1;write(ck,{...state,scene:D.tower===step.scene?D.outer:D.tower});assert.throws(()=>c.JietingPlansUI.finish(a.action));write(ck,state);
  const bad=JSON.parse(JSON.stringify(state));bad.active.lines[0][1]='changed';write(ck,bad);assert.throws(()=>c.JietingPlansUI.finish(a.action));write(ck,state);finish();assert.equal(D.index(c.EmptyCityEpisode.progress()),i+1);
  assert(!c.EmptyCityEpisode.advance(step.scene,step.id));if(i<7)assert.equal(c.ChencangReturnUI.departurePoint(),null);
 }
 assert(c.EmptyCityEpisode.complete());assert.equal(JSON.stringify(c.JietingPlansUI.result()),original);assert.deepEqual(read(pk).wallet,before.wallet);assert.deepEqual(read(pk).items,before.items);assert.deepEqual(read(pk).storyEvents.keep,before.storyEvents.keep);
 api.go('街亭石口');c.ChencangReturnUI.departurePoint()[3]();f.choose('確認改走陳倉');assert.equal(state.scene,'陳倉城外');assert.equal(c.ChencangReturnUI.progress().prior.order,order);
 c.QishanExpeditionUI.result=()=>({...prior,runId:'changed',recruit:'姜維'});assert.equal(c.EmptyCityEpisode.progress(),null);assert(!c.EmptyCityEpisode.advance(D.outer,'warning'));
}
for(const legacy of [false,true]){const f=fixture('supply',legacy,false);assert.equal(f.c.JietingPlansUI.result(),null);assert(f.c.JietingPlansUI.ownsScene(D.town));assert(!f.c.EmptyCityEpisode.advance(D.outer,'warning'));}
const old=fixture('rescue',true);assert(old.c.ChencangReturnUI.departurePoint());old.api.go(D.outer);old.point('斥候');old.finish();assert(old.c.ChencangReturnUI.departurePoint(),'optional old revisit must not block existing chapter');
const fresh=fixture();fresh.write(pk,{storyFaction:'蜀',storyEvents:{}});fresh.api.go('祁山南口');fresh.c.JietingPlansUI.departurePoint()[3]();fresh.choose('確認赴街亭');assert.equal(fresh.c.JietingPlansUI.progress().emptyCityVersion,1);
const no=fixture();no.c.SWALLOW_CAMPAIGN=false;assert(!no.c.JietingPlansUI.ownsScene(D.town));assert.equal(no.c.EmptyCityEpisode.retail('xicheng'),null);
console.log('PASS empty city: both street outcomes, 8 ordered last-line/place proofs, wrong-source rejection, nine rooms and services, no rewards/fates changes, fresh gate and legacy optional return.');
module.exports={fixture};
