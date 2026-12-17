'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const key='sgk-swallow-interface-preview-v1',partyKey='sgk-swallow-party-v1',cityKey='sgk-swallow-xuzhou-story-v1';
const camp='柴桑江營',front='赤壁水寨',bridge='長坂橋頭';
const copy=x=>JSON.parse(JSON.stringify(x));
const files=['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','shared/grain-route.js','variants/five-v-five/game.js','variants/five-v-five/江上會議劇情.js','variants/five-v-five/赤壁應火劇情.js'];
function run(map,write,campaign=true){
 const ctx={SWALLOW_CAMPAIGN:campaign,structuredClone,localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>{write.push(k);map.set(k,v);}},ChangbanRollCallUI:{completed:()=>true},LongzhongVisitsUI:{completed:()=>true}};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of files)vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
 return ctx;
}
const map=new Map(),writes=[],put=(k,v)=>map.set(k,JSON.stringify(v));
const profile={storyEvents:{chaisangCouncil:{phase:'ready'},elsewhere:{rewarded:true}},storyItems:{stoneMilk:2}};
const flag=(phase='ready')=>put(key,{...profile,storyEvents:{...profile.storyEvents,chaisangCouncil:{phase}}});
const enter=(scene=camp,active=null)=>put(cityKey,{scene,active,flags:{legacy:true}});
flag();enter();
let c=run(map,writes),g=c.FiveVFiveGame,s=copy(g.read());
const unit=(name,max,hp)=>({...s.party[0],name,max,hp});
s.party=[unit('劉備',997,100),unit('關羽',230,222),unit('張飛',400,0)];
s.formationOrder=[0,1,2];
s.reserves={諸葛亮:unit('諸葛亮',41,1),糜竺:unit('糜竺',900,899),趙雲:unit('趙雲',1000,1)};
s.support={strategist:'諸葛亮',quartermaster:'糜竺'};
s.sp=40;s.spMax=43;s.coins=765;s.fieldEffects={smoke:1};s.items.fieldTent=1;
const store=()=>put(partyKey,s);store();const baseline=copy(s);
function reject(reason){
 const before=[...map];assert.deepEqual(copy(g.chaisangSupplyQuote()),{ok:false,reason});
 assert.throws(()=>g.useChaisangSupply(),/目前無法領用/);
 assert.deepEqual([...map],before);assert.equal(writes.length,0);
}
enter(front);reject('notHere');enter();
flag('listed');reject('notHere');flag();
const prevDone=c.ChangbanRollCallUI.completed;c.ChangbanRollCallUI.completed=()=>false;reject('notHere');c.ChangbanRollCallUI.completed=prevDone;
enter(camp,{action:'speaking'});reject('busy');enter();
put('sgk-swallow-taoyuan-dialogue-v1',{active:{flag:'speaking'}});reject('busy');map.delete('sgk-swallow-taoyuan-dialogue-v1');
for(const k of ['journey','active','mineArrival','battle']){
 s=copy(baseline);s[k]=k==='battle'?{enemies:[],phase:'ended',outcome:'victory'}:{id:'wait'};store();reject('busy');
}
s=copy(baseline);s.party.forEach(u=>{u.hp=0;});store();reject('empty');
s=copy(baseline);for(const u of [...s.party,...Object.values(s.reserves)])if(u.hp>0)u.hp=u.max;s.sp=s.spMax;store();reject('full');
s=copy(baseline);store();
const api={state:{scene:camp},last:null,menu(title,message,options){this.last={title,message,options};},talk(lines){this.last={lines};},notice(text){this.last={notice:text};}};
const ask=()=>c.ChaisangCouncilUI.scene(camp).points.find(r=>r[0]==='軍需')[3]();
const pick=label=>api.last.options.find(r=>r[0]===label)[1]();
c.ChaisangCouncilUI.install(api);
ask();assert.match(api.last.message,/沿岸赴赤壁水寨.*不必登舟.*25%.*20%/);
pick('先留著');assert.equal(writes.length,0);
enter(bridge);reject('notHere');enter(); // Travel away and back, even with an old receipt-free save.
ask();const stale=api.last.options[0][1];enter(front);stale();assert.match(api.last.notice,/目前無法領用/);assert.equal(writes.length,0);
enter();ask();const {totalHP,sp}=g.chaisangSupplyQuote();assert.equal(totalHP,268);assert.equal(sp,3);
const splitBefore=[map.get(key),map.get(cityKey)];pick('領用江營醫糧');assert.match(api.last.notice,/268 生命、3 計策值/);
assert.deepEqual(writes,[partyKey]);
assert.deepEqual([map.get(key),map.get(cityKey)],splitBefore);
const expected=copy(baseline);
expected.party[0].hp=349;expected.party[1].hp=230;expected.reserves.諸葛亮.hp=11;expected.reserves.糜竺.hp=900;expected.sp=43;expected.chaisangMedicalUsed=true;
assert.deepEqual(JSON.parse(map.get(partyKey)),expected);
writes.length=0;
c=run(map,writes);g=c.FiveVFiveGame;c.ChaisangCouncilUI.install(api);
reject('spent');ask();assert.match(api.last.lines[0][1],/沿岸赴赤壁水寨.*已領過/);
enter(front);enter();reject('spent');
c=run(map,writes,false);g=c.FiveVFiveGame;reject('notHere');
console.log('PASS Chaisang medical supply: chapter/location/busy/full/all-dead guards, deferred choice, stale callback, exact caps, only living active/support, one atomic party write, old saves and reload.');
