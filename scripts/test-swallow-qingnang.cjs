const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');const map=new Map();let seed=12345;const math=Object.create(Math);math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const c={console,Math:math,crypto:require('crypto').webcrypto,URLSearchParams,location:{search:''},SWALLOW_CAMPAIGN:true,localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)}};c.window=c;vm.createContext(c);for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','軍師計策值.js','shared/grain-route.js','variants/five-v-five/game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});const g=c.FiveVFiveGame;
function save(s){map.set(g.key,JSON.stringify(s));}
function fixture(){map.clear();const s=g.read();s.scene='徐州';s.party=[{name:'關羽',hp:100,max:1000,attack:1,speed:1,xp:0},{name:'張飛',hp:500,max:1000,attack:1,speed:1,xp:0}];s.reserves={劉備:{name:'劉備',hp:900,max:1000,magicAttack:100,support:100,attack:1,speed:1,xp:0}};s.support={strategist:'劉備'};s.sp=s.spMax=30;s.equipment={story:{items:[{id:'book',name:'青囊書（殘）',slot:'accessory',effect:'qingnangRemnant'}],loadouts:{劉備:{accessory:'book'}}}};save(s);g.sweep();return g.read();}
function endRound(){const s=g.read();s.battle.phase='executing';s.battle.queue=[];s.battle.cursor=0;save(s);g.step();return g.read();}
let s=fixture();assert(g.qingnangStatus(s).canCast);g.castQingnang();s=g.read();assert.equal(s.party[0].hp,310);assert.equal(s.sp,26);assert.throws(()=>g.castQingnang());assert.equal(s.battle.qingnang.hot[0].amount,45);let snapshot=map.get(g.key);vm.runInContext(fs.readFileSync('variants/five-v-five/game.js','utf8'),c);assert.equal(map.get(g.key),snapshot);
s=endRound();assert.equal(s.party[0].hp,310);assert.equal(s.reserves.劉備.hp,930);assert.equal(g.qingnangStatus(s).cooldown,2);
s=endRound();assert.equal(s.party[0].hp,355);assert.equal(g.qingnangStatus(s).cooldown,1);
s=endRound();assert.equal(s.party[0].hp,400);assert.equal(g.qingnangStatus(s).cooldown,0);assert.equal(s.battle.qingnang.hot.length,0);assert.equal(s.reserves.劉備.hp,990);
s=endRound();assert.equal(s.reserves.劉備.hp,1000);assert.equal(s.party[0].hp,400);
s=fixture();s.sp=4;s.battle.orders={0:{kind:'strategy',id:'heal',index:0}};save(s);assert.throws(()=>g.castQingnang());assert.equal(g.read().sp,4);
s=fixture();s.party.forEach(u=>u.hp=u.max);save(s);assert.throws(()=>g.castQingnang());assert.equal(g.read().sp,30);
s=fixture();s.battle.substitutions=[{role:'strategist'}];save(s);assert(!g.qingnangStatus(s).canCast);assert.throws(()=>g.castQingnang());
s=fixture();g.castQingnang();s=g.read();s.party[0].hp=0;s.reserves.劉備.hp=0;save(s);s=endRound();assert.equal(s.party[0].hp,0);assert.equal(s.reserves.劉備.hp,0);assert.equal(s.battle.qingnang.hot.length,0);assert(!g.qingnangStatus(s).canCast);
s=fixture();g.setMode('auto');s=g.read();assert.equal(s.party[0].hp,310);assert.equal(s.sp,26);assert.equal(s.battle.qingnang.readyRound,4);
s=fixture();g.setMode('charge');assert.equal(g.read().sp,30);
s=fixture();s.equipment.story.loadouts={};save(s);assert(g.qingnangStatus(g.read()).equipped); // current battle retains opening equipment
console.log('PASS Qingnang initial heal, two later ticks, full cooldown, passive cap, SP reservations, death, substitution, auto/charge, reload and equipment snapshot');

s=fixture();s.battle.formation='quiet';s.battle.formationActive=true;save(s);assert.throws(()=>g.castQingnang());
s=fixture();const before=map.get(g.key),write=c.localStorage.setItem;c.localStorage.setItem=()=>{throw Error('quota');};assert.throws(()=>g.castQingnang());assert.equal(map.get(g.key),before);c.localStorage.setItem=write;g.castQingnang();assert.equal(g.read().sp,26);
s=fixture();s.battle.qingnang.holders=['關羽'];save(s);s=endRound();assert.equal(s.party[0].hp,130);assert(!g.qingnangStatus(s).equipped);
console.log('PASS formation restriction, failed-write atomicity and deployed holder passive');

function fieldFixture(){let s=fixture();s.battle.qingnang.holders=['關羽'];s.party[0].magicAttack=100;s.party[0].support=100;save(s);return g.read();}
s=fieldFixture();assert.equal(g.strategyData('qingnang').category,'特殊');assert(!g.qingnangStatus(s).equipped);assert(g.qingnangStatus(s,0).canCast);assert(!g.qingnangStatus(s,1).canCast);
g.act('strategy','qingnang');s=g.read();assert.equal(s.battle.orders[0].id,'qingnang');assert.equal(s.battle.orders[0].index,0);assert.equal(s.sp,30);assert.equal(g.available(s).sp,26);
assert.throws(()=>g.act('strategy','qingnang'));g.act('attack',null,0);
g.executeRound();s=g.read();s.battle.queue=[{side:'ally',index:0},{side:'ally',index:1}];s.battle.cursor=0;s.party[0].hp=750;s.party[1].hp=200;save(s);g.step();s=g.read();
assert.equal(s.sp,26);assert.equal(s.party[0].hp,750);assert.equal(s.party[1].hp,410);assert.equal(s.battle.qingnang.hot[0].amount,45);assert.equal(s.battle.event.id,'qingnang');assert.equal(g.qingnangStatus(s,0).cooldown,2);
s=fieldFixture();s.sp=3;save(s);assert.throws(()=>g.act('strategy','qingnang'));assert.equal(g.read().sp,3);
s=fieldFixture();s.party.forEach(u=>u.hp=u.max);save(s);assert.throws(()=>g.act('strategy','qingnang'));assert.equal(g.read().sp,30);
s=fieldFixture();g.act('strategy','qingnang');g.act('attack',null,0);g.executeRound();s=g.read();s.battle.queue=[{side:'ally',index:0},{side:'ally',index:1}];s.battle.cursor=0;s.party.forEach(u=>u.hp=u.max);save(s);g.step();assert.equal(g.read().sp,30);assert.equal(g.read().battle.qingnang.hot.length,0);
console.log('PASS ordinary wearer: planned action, SP reservation, execution retarget, exact recovery, cooldown, rejection, and no charge when fully healed');
