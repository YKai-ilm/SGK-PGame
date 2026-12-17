'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const sk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',pk='sgk-swallow-party-v1';
const origin='江口荒渡',front='麥城外・夜渡',db=new Map(),get=k=>JSON.parse(db.get(k)||'null'),set=(k,v)=>db.set(k,JSON.stringify(v)),copy=x=>JSON.parse(JSON.stringify(x));
const ctx={SWALLOW_CAMPAIGN:true,structuredClone,URLSearchParams,crypto:crypto.webcrypto,location:{search:''},localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},XiangfanLettersUI:{completed:()=>true},SharedWallet:{init:s=>(s.wallet??={})}};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','shared/grain-route.js','variants/five-v-five/game.js','variants/five-v-five/江口失守劇情.js','variants/five-v-five/麥城三路劇情.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const m=ctx.MaichengRoutes,ui=ctx.MaichengRoutesUI,g=ctx.FiveVFiveGame;
const names=['關羽','關平','周倉'],three=Object.fromEntries(names.map(n=>[n,{state:'待查',match:'未合',checked:true}]));
const witness={arrived:true,ferrymanHeard:true,listAsked:true,entries:three,closed:'ferry-liaison-readback-v1'};
const old={storyEvents:{jiangkouRollCall:witness,prior:{unchanged:true}},unlocks:{story:{heroes:names,letters:[]}},gear:{legacy:true}};
const api={state:{scene:origin,active:null},go(scene){this.state={scene,active:null};set(ck,this.state);},talk(lines,action=null){this.state.active={lines,action,index:0};set(ck,this.state);},menu(title,msg,choices){this.choices=choices;},notice(){},render(){},end(){this.state.active=null;set(ck,this.state);}};
ui.install(api);api.go(origin);
for(const variant of [{...old,faction:'吳'},{...old,mode:'battle'},{...old,storyEvents:{jiangkouRollCall:{...witness,closed:true}}},{...old,storyEvents:{jiangkouRollCall:{...witness,entries:{...three,周倉:{checked:true,state:'dead',match:'未合'}}}}}]){
 set(sk,variant);assert.equal(ui.departurePoint(),null);assert.equal(m.arrive(),false);
}
set(sk,old);const visit=()=>{ui.departurePoint()[3]();api.choices[0][1]();assert.equal(api.state.scene,front);};
ui.departurePoint()[3]();const stale=api.choices[0][1];api.choices[1][1]();stale();assert.equal(api.state.scene,origin);
visit();assert.equal(m.advance('liaisonHeard'),false);assert(m.advance('ferrymanHeard'));assert.throws(()=>m.begin());assert(m.advance('liaisonHeard'));assert.equal(m.select('loss'),false);
const weak=g.read();weak.party=[{name:'劉備',hp:1,max:250,attack:10,speed:5,xp:0}];weak.formation='free';weak.coins=43210;weak.items={};weak.combatSuppliesV2=true;set(pk,weak);
const fight=()=>{g.setMode('auto');let n=0;while(!g.read().battle.outcome&&n++<2000)g.step();return g.read();};
const back=(id,b)=>{assert(m.settle(id,b.battle.outcome,b.coins));assert(m.land(id,b.battle.outcome));g.returnFromBattle();api.go(get(ck).scene);};
const defeat=m.begin();g.beginMaichengRoutes(defeat);const lost=fight();assert.equal(lost.battle.outcome,'defeat');back(defeat,lost);assert.equal(api.state.scene,origin);assert(m.prepared());assert.equal(ui.result(),null);
const strong={...weak,party:['劉備','關羽','張飛','趙雲','黃忠'].map((name,i)=>({name,hp:7200,max:7200,attack:650,speed:100-i,xp:0}))};set(pk,strong);
visit();const retreat=m.begin();g.beginMaichengRoutes(retreat);g.retreat();back(retreat,g.read());assert.equal(api.state.scene,origin);assert.equal(ui.result(),null);
visit();const victory=m.begin();assert.notEqual(victory,retreat);assert.equal(m.settle(victory,'victory',999),false);g.beginMaichengRoutes(victory);
const b=g.read().battle;assert.equal(b.terrain,'plain');assert.equal(b.noInstantDeath,true);assert.deepEqual(copy(b.enemies.map(e=>e.name)),['吳軍刀卒','潘璋','吳軍槍卒','丁奉','吳軍弓卒']);
const won=fight();assert.equal(won.battle.outcome,'victory');assert.equal(won.battle.officerLootNames,undefined);assert.equal(m.settle(retreat,'victory',999),false);back(victory,won);
assert.equal(api.state.scene,front);assert.equal(ui.result(),null);assert.equal(m.select('river'),false);assert(m.advance('reported'));
const baseline=get(sk),war=get(pk);
const points=()=>ui.scene(api.state.scene).points,click=label=>points().find(r=>r[0]===label)[3](),choice=label=>api.choices.find(r=>r[0]===label)[1]();
const select=label=>{click(m.progress().dossier?'改選查路':'選查路');choice(label);choice('確認此路');};
const finish=()=>{const a=api.state.active;a.index=a.lines.length-1;set(ck,api.state);return ui.finish(a.action);};
select('夜渡接應');click('關羽核證');assert.throws(()=>ui.finish(api.state.active.action));const staleId=m.progress().dossier.id;finish();assert.equal(ui.result(),null);
select('南驛查俘');assert.deepEqual(copy(m.progress().dossier.proofs),{});assert.equal(m.proof(staleId,'周倉'),false);
click('關平核證');finish();click('回荒渡');assert.equal(m.progress().dossier,undefined);visit();assert.equal(ui.result(),null);
for(const [label,jingzhou,fates] of [['夜渡接應','rescue',['rescued','captured','rescued']],['南驛查俘','captives',['captured','captured','rescued']],['撤線救散兵','loss',['dead','dead','dead']]]){
 set(sk,baseline);api.go(front);select(label);const id=m.progress().dossier.id;assert.equal(m.close(id),false);
 for(const n of names){click(n+'核證');finish();assert.equal(ui.result(),null);}
 click('軍籍覆命');choice('稍後覆命');assert.equal(ui.result(),null);
 click('軍籍覆命');choice('確認入籍');assert.throws(()=>ui.finish(api.state.active.action));assert.equal(ui.result(),null);finish();
 const outcome=copy(ui.result());assert.equal(outcome.jingzhou,jingzhou);assert.deepEqual(Object.values(outcome.fates),fates);assert.equal(m.select('river'),false);assert.equal(m.close(id),false);
 assert.deepEqual(copy(points().map(r=>r[0])),['回荒渡','軍吏']);assert.deepEqual(get(pk),war);
 const final=get(sk);assert.deepEqual(final,{...baseline,storyEvents:{...baseline.storyEvents,maichengRoutes:final.storyEvents.maichengRoutes}});
 const check={...final.storyEvents.maichengRoutes.closed,fates:{...outcome.fates,周倉:'unknown'}};
 set(sk,{...final,storyEvents:{...final.storyEvents,maichengRoutes:{...final.storyEvents.maichengRoutes,closed:check}}});assert.equal(ui.result(),null);
}
console.log('PASS Maicheng: exact 17-2 evidence, native plain defeat/retreat/retry/victory + normal reward',won.battle.reward,'all three dossiers, stale proof discarded, final line irreversible, corruption and party mutation blocked.');
