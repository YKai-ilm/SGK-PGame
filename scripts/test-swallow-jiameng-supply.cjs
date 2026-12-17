'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const pk='sgk-swallow-party-v1',sk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',tk='sgk-swallow-taoyuan-dialogue-v1';
const camp='葭萌關道',landing='涪城會館',map=new Map(),writes=[];
const put=(k,v)=>map.set(k,JSON.stringify(v)),copy=x=>JSON.parse(JSON.stringify(x));
const files=['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','shared/grain-route.js','variants/five-v-five/game.js','variants/five-v-five/葭萌迎援劇情.js','variants/five-v-five/雒城雁信劇情.js'];
function open(campaign=true){
 const ctx={SWALLOW_CAMPAIGN:campaign,structuredClone,FuchengGarrisonUI:{completed:()=>true},localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>{writes.push(k);map.set(k,v);}}};
 ctx.window=ctx;vm.createContext(ctx);for(const f of files)vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
 return ctx;
}
let c=open(),g=c.FiveVFiveGame;
const unit=(name,max,hp)=>({name,max,hp});
const old={version:1,party:[unit('劉備',997,100),unit('關羽',230,222),unit('張飛',400,0),unit('黃忠',3,1)],
 reserves:{諸葛亮:unit('諸葛亮',41,1),糜竺:unit('糜竺',900,899),趙雲:unit('趙雲',1000,1)},support:{strategist:'諸葛亮',quartermaster:'糜竺'},sp:1,spMax:40,coins:765,items:{},unrelated:{retained:true}};
const progress={arrived:true,briefed:true,warned:true,guardChecked:true,wonRun:'victory',last:{runId:'victory',outcome:'victory'},folkChecked:true,crossingReported:true,closed:true};
const profile=(p=progress,faction)=>put(sk,{storyFaction:faction,storyEvents:{jiamengRelief:p},unrelated:{kept:true}});
const city=(scene=camp,active=null)=>put(ck,{scene,active});
const reject=reason=>{assert.deepEqual(copy(g.jiamengSupplyQuote()),{ok:false,reason});assert.equal(writes.length,0);};
profile();city();reject('notHere'); // no default profile
put(pk,old);city(landing);reject('notHere');city();
for(const p of [{...progress,closed:false},{...progress,crossingReported:false},{...progress,folkChecked:false},{...progress,last:{runId:'old',outcome:'victory'}},{...progress,last:{runId:'victory',outcome:'retreat'}}]){
 profile(p);reject('notHere');assert.equal(c.JiamengReliefUI.scene(camp).points.some(r=>r[0]==='前哨留藥'),false);
}
profile({...progress,briefed:false});reject('notHere');profile(progress,'魏');reject('notHere');profile();
put(sk,{...JSON.parse(map.get(sk)),mode:'battle'});reject('notHere');profile();c.FuchengGarrisonUI.completed=()=>false;reject('notHere');c.FuchengGarrisonUI.completed=()=>true;
put(pk,{...old,faction:'吳'});reject('notHere');
for(const k of ['battle','journey','mineArrival','active']){put(pk,{...old,[k]:{outcome:'victory'}});reject('busy');}
put(pk,old);city(camp,{index:0});reject('busy');city();put(tk,{active:{index:0}});reject('busy');map.delete(tk);
put(pk,{...old,party:old.party.map(u=>({...u,hp:0}))});reject('empty');
put(pk,{...old,party:old.party.map(u=>({...u,hp:u.hp?u.max:0})),reserves:{...old.reserves,諸葛亮:unit('諸葛亮',41,41),糜竺:unit('糜竺',900,900)}});reject('full');
put(pk,old);
const api={state:{scene:camp},menu(title,msg,choices){this.last={title,msg,choices};},notice(msg){this.last={msg};},talk(lines){this.last={msg:lines[0][1]};}};
const ask=()=>c.JiamengReliefUI.scene(camp).points.find(r=>r[0]==='前哨留藥')[3]();
c.JiamengReliefUI.install(api);
for(const f of ['deadConfirmed','recovering']){
 const id='verified-143',result={arrived:true,briefed:true,guardChecked:true,wonRun:id,last:{runId:id,outcome:'victory'},medicBriefed:true,fate:f,fateRun:id,...(f==='recovering'?{route:'rescue',treatedRun:id}:{route:'press',witnessRun:id,musterRun:id})};
 put(sk,{storyEvents:{jiamengRelief:progress,luochengSignal:result}});
 assert.equal(c.LuochengSignal.fate(),f);assert(c.LuochengSignalUI.completed());
 const cards=c.JiamengReliefUI.scene(camp).points;
 assert.equal(cards.some(r=>r[0]==='龐統'),false);
 cards.find(r=>r[0]===(f==='recovering'?'軍醫':'軍吏'))[3]();
 assert.match(api.last.msg,f==='recovering'?/活著接回休養/:/陣亡有證/);
 assert(g.jiamengSupplyQuote().ok);assert.equal(writes.length,0);
}
ask();assert.match(api.last.msg,/25%.*268/);const canceled=api.last.choices[0][1];api.last.choices[1][1]();canceled();assert.equal(writes.length,0);
ask();const stale=api.last.choices[0][1];put(pk,{...old,coins:999});stale();assert.match(api.last.msg,/無法領用/);assert.equal(writes.length,0);put(pk,old);
ask();const left=api.last.choices[0][1];city(landing);left();assert.match(api.last.msg,/無法領用/);assert.equal(writes.length,0);city();
ask();const apply=api.last.choices[0][1],other=[map.get(sk),map.get(ck)];apply();assert.match(api.last.msg,/268/);
const expected=copy(old);expected.party[0].hp=349;expected.party[1].hp=230;expected.reserves.諸葛亮.hp=11;expected.reserves.糜竺.hp=900;expected.jiamengMedicalUsed=true;
assert.deepEqual(JSON.parse(map.get(pk)),expected);assert.deepEqual(writes,[pk]);assert.deepEqual([map.get(sk),map.get(ck)],other);
apply();assert.equal(writes.length,1);writes.length=0;
c=open();g=c.FiveVFiveGame;reject('spent');city(landing);city();reject('spent');
c=open(false);g=c.FiveVFiveGame;reject('notHere');
console.log('PASS Jiameng native optional medicines: strict narrative evidence, wrong/missing profiles, scene, busy, empty/full, cancel/stale/reload, exact capped HP and one party-only write; unchanged old fields and named reserves.');
