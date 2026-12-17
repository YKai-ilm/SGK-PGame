'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const sk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',pk='sgk-swallow-party-v1',origin='成都尚書臺',front='瀘水渡口';
const db=new Map(),get=k=>JSON.parse(db.get(k)||'null'),set=(k,v)=>db.set(k,JSON.stringify(v)),copy=x=>JSON.parse(JSON.stringify(x));
const proof={caseRun:'official-baidi',yilingRun:'real-yiling-win',succession:'劉禪'};
const ctx={SWALLOW_CAMPAIGN:true,structuredClone,URLSearchParams,crypto:crypto.webcrypto,location:{search:''},localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},BaidiTestamentUI:{completed:()=>true,result:()=>proof},SharedWallet:{init:s=>(s.wallet??={})}};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','shared/grain-route.js','variants/five-v-five/game.js','variants/five-v-five/兩道詔書劇情.js','variants/five-v-five/瀘水採診劇情.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const m=ctx.LushuiTriage,ui=ctx.LushuiTriageUI,g=ctx.FiveVFiveGame,decrees=ctx.SouthernDecreesUI;
const handoff={caseRun:proof.caseRun,yilingRun:proof.yilingRun},decree={handoff,arrived:true,heard:true,advised:true,sent:{east:'wu-eastern-crossing',south:'nanzhong-mountain-post'},closed:'separate-dispatches-read-back-v1'};
const old={storyEvents:{southernDecrees:decree,older:{keep:true}},unlocks:{story:{heroes:['劉備','關羽']}},older:{sealed:true}};
const api={state:{scene:origin,active:null},go(scene){this.state={scene,active:null};set(ck,this.state);},talk(lines,action=null){this.state.active={lines,action,index:0};set(ck,this.state);},menu(t,msg,choices){this.choices=choices;},notice(){},render(){},end(){this.state.active=null;set(ck,this.state);}};
ui.install(api);decrees.install(api);api.go(origin);
const points=()=>((api.state.scene===origin?decrees:ui).scene(api.state.scene)?.points||[]);
const click=n=>points().find(r=>r[0]===n)[3](),pick=n=>api.choices.find(r=>r[0]===n)[1](),finish=()=>{const a=api.state.active;a.index=a.lines.length-1;set(ck,api.state);return ui.finish(a.action);};
for(const d of [{...decree,closed:false},{...decree,sent:{east:'wu-eastern-crossing'}},{...decree,handoff:{...handoff,caseRun:'other'}}]){
 set(sk,{...old,storyEvents:{southernDecrees:d}});assert.equal(ui.officePoints().length,0);assert.equal(m.reply('south'),false);
}
set(sk,{...old,faction:'魏'});assert.equal(ui.officePoints().length,0);set(sk,old);
assert(decrees.completed());assert.equal(m.arrive(),false);
click('核東渡回牒');finish();assert(m.replied('east'));assert(!m.replied('south'));assert.equal(m.arrive(),false);
click('核山驛回報');assert.throws(()=>ui.finish(api.state.active.action));assert.equal(m.arrive(),false);finish();
assert(!ui.completed());assert(m.replied('south'));
click('赴瀘水');const oldOpen=api.choices[0][1];pick('稍後再去');oldOpen();assert.equal(api.state.scene,origin);
function visit(){click('赴瀘水');pick('確認赴瀘水');assert.equal(api.state.scene,front);}
visit();assert.throws(()=>m.begin());click('醫工');finish();click('諸葛亮');finish();assert.throws(()=>m.begin());click('問嚮導');finish();assert.equal(m.advance('patientBoatRun'),false);
const weak=g.read();weak.party=[{name:'劉備',hp:1,max:300,attack:10,speed:5,xp:0}];weak.formation='free';weak.coins=43210;weak.items={};weak.combatSuppliesV2=true;set(pk,weak);
const act=()=>{g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();return g.read();};
function returnFrom(id,s){assert(m.settle(id,s.battle.outcome,s.coins));assert(m.land(id,s.battle.outcome));g.returnFromBattle();api.go(get(ck).scene);}
const defeated=m.begin();g.beginLushuiTriage(defeated);const lost=act();assert.equal(lost.battle.outcome,'defeat');returnFrom(defeated,lost);assert.equal(api.state.scene,origin);assert(!ui.completed());
const strong={...weak,party:['劉備','關羽','張飛','趙雲','黃忠'].map((name,i)=>({name,hp:7200,max:7200,attack:650,speed:100-i,xp:0})),formation:'backwater'};set(pk,strong);
visit();const retreat=m.begin();g.beginLushuiTriage(retreat);assert.equal(g.read().battle.terrain,'water');assert.equal(g.read().battle.formationActive,false);g.retreat();returnFrom(retreat,g.read());assert.equal(api.state.scene,origin);assert.equal(g.read().formation,'backwater');
visit();const win=m.begin();assert.equal(m.settle(win,'victory',43210),false);g.beginLushuiTriage(win);
const b=g.read().battle;assert.deepEqual(copy(b.enemies.map(e=>e.name)),['渡口刀卒','董荼那','渡口槍卒','阿會喃','渡口弓卒']);assert.equal(b.terrain,'water');
assert.deepEqual(copy(b.enemies[1].abilities),{name:'董荼那',str:68,int:51,lead:66,body:81,agi:61,charm:64});
assert.deepEqual(copy(b.enemies[3].abilities),{name:'阿會喃',str:72,int:47,lead:62,body:78,agi:67,charm:60});
const won=act();assert.equal(won.battle.outcome,'victory');assert.equal(won.battle.officerLootNames,undefined);assert.equal(m.settle(defeated,'victory',999),false);returnFrom(win,won);
assert.equal(api.state.scene,front);assert.equal(ui.result(),null);assert.equal(m.advance('guideReleaseRun'),false);
const afterBattle=get(pk),before=get(sk);
click('核病者渡冊');finish();assert.equal(m.advance('closed'),false);click('放回嚮導');pick('稍後處理');assert.equal(m.progress().guideReleaseRun,undefined);
click('放回嚮導');pick('確認放行');finish();assert.equal(ui.result(),null);
click('醫工');assert.throws(()=>ui.finish(api.state.active.action));finish();assert(ui.completed());assert.deepEqual(copy(ui.result()),{runId:win,patientBoatDone:true,waterGuidesReturned:2,mengHuoTalkPending:true});
const final=get(sk);assert.deepEqual(final,{...before,storyEvents:{...before.storyEvents,lushuiTriage:final.storyEvents.lushuiTriage}});assert.deepEqual(get(pk),afterBattle);
assert.deepEqual(copy(points().map(r=>r[0])),['回尚書臺','望石階','醫工']);assert.equal(won.coins,43210+won.battle.reward.coins);
console.log('PASS Lushui verified decrees, separate true responses, then optional land route; native water defeat/retreat/retry/win, ordinary reward',won.battle.reward,'ordered triage/release/final and no 19-3.');
