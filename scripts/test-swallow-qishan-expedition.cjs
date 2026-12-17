'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/出師與祁山劇情.js'),'utf8');
const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',gk='sgk-swallow-party-v1';
function fixture({allied='蜀',old=false}={}){
 const store=new Map(),data=JSON.stringify({party:[{name:old?'姜維':'劉備',hp:123}],reserves:{},shop:{heroes:[]},equipment:{姜維:'existing'},officers:{姜維:{xp:7}}});
 const write=(k,v)=>store.set(k,typeof v==='string'?v:JSON.stringify(v)),read=k=>JSON.parse(store.get(k)||'{}');
 write(pk,{storyFaction:allied,storyEvents:{irrelevant:{done:true}},wallet:{coins:100}});write(ck,{scene:'南中山寨'});write(gk,data);
 let id=0;
 const scope={console,SWALLOW_CAMPAIGN:true,crypto:{randomUUID:()=>`battle-${++id}`},SharedWallet:{init:s=>s.wallet},localStorage:{getItem:k=>store.get(k),setItem:write},location:{}};
 scope.window=scope;vm.createContext(scope);vm.runInContext(source,scope);
 const {QishanExpedition:m,QishanExpeditionUI:ui}=scope;
 const state={scene:'南中山寨'};let choices;
 const api={state,talk(lines,action){state.active={lines,index:0,action};write(ck,state);},end(){state.active=null;write(ck,state);},render(){},notice(){},menu(_a,_b,c){choices=c;},go(scene){state.scene=scene;this.end();}};
 ui.install(api);
 const proofs={ferry:'local-ferry-self-governed',passage:'no-requisition-by-emblem',ledgers:'dual-ledgers-south-and-chengdu'};
 const expected={runId:'accord',accordRun:'accord',proofs},publish=(result=expected,complete=true)=>{scope.SouthernAccordUI={completed:()=>!!(complete&&result),result:()=>complete?result:null};};
 function pick(label){const found=ui.scene(state.scene)?.points.find(x=>x[0]===label);assert.ok(found,label);found[3]();}
 function select(label){const action=choices?.find(x=>x[0]===label);assert.ok(action,label);action[1]();}
 function finish({wrong=false}={}){
  const a=state.active;assert.ok(a?.action);assert.throws(()=>ui.finish(a.action));
  a.index=a.lines.length-1;
  if(wrong){const old=read(ck);old.active.index=a.index;old.active.lines[0][1]='transposed';write(ck,old);assert.throws(()=>ui.finish(a.action));}
  write(ck,state);assert.equal(ui.finish(a.action),true);
 }
 function beginOpen(){ui.departurePoint()[3]();select('確認循漢中道赴祁山');assert.equal(state.scene,'祁山南口');}
 function battle(result,paid=100){
  const run=m.begin();assert.equal(m.begin(),run);assert.equal(m.settle(run,result,paid),false);
  const g=read(gk);g.battle={kind:'story',outcome:result,qishanExpedition:{runId:run}};write(gk,g);
  assert.equal(m.settle(run,result,paid),true);assert.equal(m.settle(run,result,1000),true);
  assert.equal(read(pk).wallet.coins,paid);assert.equal(m.land(run,result),true);api.go(read(ck).scene);write(gk,data);return run;
 }
 return {read,write,scope,m,ui,state,select,pick,finish,beginOpen,battle,publish,expected,api,data,store};
}
const foreign=fixture({allied:'魏'});foreign.publish();assert.equal(foreign.ui.departurePoint(),null);
for(const old of [false,true]){
 const t=fixture({old});const {m,ui,publish,expected,state,select,pick,finish,read,write}=t;
 assert.equal(ui.departurePoint(),null);publish(expected,false);assert.equal(ui.departurePoint(),null);
 publish({...expected,accordRun:'wrong'});assert.equal(ui.departurePoint(),null);
 for(const proof of Object.keys(expected.proofs)){
  const bad={...expected.proofs};delete bad[proof];publish({...expected,proofs:bad});assert.equal(ui.departurePoint(),null);
 }
 publish();ui.departurePoint()[3]();select('稍後再去');assert.equal(state.scene,'南中山寨');
 assert.equal(ui.ownsScene('祁山南口'),false);
 t.beginOpen();assert.throws(()=>m.begin());pick('讀出師表與道冊');finish({wrong:true});pick('關吏');finish();
 assert.equal(ui.result(),null);assert.equal(m.advance('enlisted'),false);
 t.battle('retreat');assert.equal(state.scene,'南中山寨');t.beginOpen();assert.equal(m.stage(m.progress()),'battle');
 t.battle('defeat');assert.equal(state.scene,'南中山寨');t.beginOpen();
 const win=t.battle('victory',200);assert.equal(state.scene,'祁山南口');assert.equal(ui.result(),null);
 pick('姜維');finish();assert.equal(ui.result(),null);pick('軍帳核登');select('稍後核登');assert.equal(ui.result(),null);
 pick('循原路返南中');t.beginOpen();pick('軍帳核登');select('確認核登');finish();
 assert.equal(ui.result().runId,win);assert.equal(ui.result().accordRun,'accord');assert.equal(ui.result().recruit,'姜維');
 assert.equal(ui.recruitAvailable(),!old);assert.equal(t.store.get(gk),t.data);
 assert.equal(read(pk).storyEvents.irrelevant.done,true);assert.equal(ui.scene(state.scene).points.some(p=>/街亭/.test(p[0])),false);
 publish({...expected,runId:'new',accordRun:'new'});assert.equal(ui.result(),null);assert.equal(m.arrive('new'),false);
}
console.log('PASS exact three-proof Ch19 bridge guards, same-run real-result shape settlement, retreat/defeat/victory, independent consent and final word, old roster unchanged, no subsequent stage.');
