const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const store=new Map(),math=Object.create(Math);math.random=()=>.5;
const c={console,Math:math,crypto:require('node:crypto').webcrypto,URLSearchParams,location:{search:''},SWALLOW_CAMPAIGN:true,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}};c.window=c;vm.createContext(c);
for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','軍師計策值.js','shared/grain-route.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
c.SwallowMartialCatalog=require('./build-swallow-skills.cjs')();
for(const f of ['variants/five-v-five/武技.js','variants/five-v-five/game.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
vm.runInContext(fs.readFileSync('variants/five-v-five/武技演出.js','utf8'),c);
const g=c.FiveVFiveGame,m=c.SwallowMartial,save=s=>store.set(g.key,JSON.stringify(s));
function unit(name,enemy=false){return {name,hp:enemy?100000:1000,max:enemy?100000:3000,attack:100,magicAttack:100,def:0,mdef:0,support:100,rate:1,speed:10,rage:100,level:50,xp:0,stars:1};}
function fixture(name='劉備'){store.clear();const s=g.read();s.scene='徐州';s.party=[unit(name),unit('關羽'),unit('張飛'),unit('趙雲'),unit('黃忠')];s.formation='free';s.formationCells=[0,1,5,6,10];s.sp=s.spMax=60;s.support={};s.items={revivalPill:2};save(s);g.sweep();const a=g.read();a.battle.enemies=Array.from({length:5},(_,i)=>unit('敵軍'+i,true));a.battle.enemyFormation='front3';a.battle.enemyFormationActive=false;a.battle.formationCells=[0,1,5,6,10];m.ensure(a);save(a);return a;}
{const s=fixture('劉備');assert.equal(m.visual(m.skill(s,s.party[0],0)).vfxKind,'heal');assert.equal(m.visual(m.skill(s,s.party[0],1)).vfxKind,'shield');}
{const s=fixture('劉備'),u=s.party[0],st=m.state(s,u);st.effects.attackUp={power:.15,starts:1,until:2};st.effects.slow={power:.2,starts:2,until:2};st.effects.stun={power:1,starts:1,until:99};assert(m.statusList(s,u).some(x=>x.short==='攻↑'&&x.badge===2));assert(m.statusList(s,u).some(x=>x.short==='速↓'&&x.badge==='後1'));assert(m.statusList(s,u).some(x=>x.short==='暈'&&x.badge==='待'));s.battle.round=3;assert(!m.statusList(s,u).some(x=>x.short==='攻↑'));}
let castCount=0;
for(const [name,skills]of Object.entries(c.SwallowMartialCatalog))for(const [id,d]of skills.entries()){
 if(d.mode==='被動')continue;const s=fixture(name),u=s.party[0];m.state(s,u).effects.slow={power:.2,until:3};m.state(s,u).dots.test={amount:10,until:3};
 assert(m.can(s,u,id,0),name+' '+d.name+' can cast');m.beginAction(s);const event=m.cast(s,{side:'ally',index:0},id,0),plan=c.SwallowMartialVfx.plan(event);assert(plan.family&&Number.isFinite(plan.duration));assert(event.presentation.strikes.every(h=>Number.isFinite(h.before)&&Number.isFinite(h.after)));m.endAction(s,u,'martial');assert.equal(u.rage,100-d.cost,name+' exact rage cost');m.roundEnd(s);s.battle.round++;m.roundStart(s);
 for(const v of [...s.party,...s.battle.enemies])assert(Number.isFinite(v.hp)&&v.hp>=0&&v.hp<=v.max&&Number.isFinite(v.rage)&&v.rage>=0&&v.rage<=100,name+' finite state');castCount++;
}
assert.equal(castCount,518);console.log('PASS all 518 active skills execute and persist finite states; two passives remain non-castable');
{const s=fixture('馬超'),event=m.cast(s,{side:'ally',index:0},0,0);assert.equal(s.battle.enemies[0].hp,99680);assert.deepEqual(Array.from(event.thrustFrames),[99750,99680]);assert.equal(event.chargeFrames.find(x=>x.index===0).after,99850);}
{const s=fixture('馬超');s.battle.enemyFormationActive=true;const event=m.cast(s,{side:'ally',index:0},1,0);assert(event.pressure.broken);assert.equal(event.pressure.units.length,5);assert.equal(s.battle.enemyFormation,'line');assert.equal(m.effect(s,s.battle.enemies[0],'defenseDown').power,.3);}
{const s=fixture('馬超'),event=m.cast(s,{side:'ally',index:0},1,0);assert(!event.pressure.broken);assert.equal(s.battle.enemies[0].hp,99985);assert.equal(m.effect(s,s.battle.enemies[0],'slow').power,.15);assert.equal(m.effect(s,s.battle.enemies[0],'defenseDown').power,.3);}
console.log('PASS Machao 150% charge + 100%/70% thrusts and both pressure branches');
{const s=fixture('諸葛亮'),rolls=[0,.1,0,.3,0,.5,0,.7,0,.9];math.random=()=>rolls.shift()??.5;const event=m.cast(s,{side:'ally',index:0},1,0);math.random=()=>.5;assert.deepEqual(Array.from(event.eightEffects.enemies,v=>v.effect),['stun','late','slow','attackDown','defenseDown']);assert.equal(event.eightEffects.allies.length,5);assert(s.battle.enemies.every(v=>v.hp===100000));}
{const s=fixture('諸葛亮');math.random=()=>.99;const event=m.cast(s,{side:'ally',index:0},1,0);math.random=()=>.5;assert(event.eightEffects.enemies.every(v=>v.effect===null));assert.equal(event.eightEffects.allies.length,5);}
let s=fixture('呂蒙');m.cast(s,{side:'ally',index:0},0,0);assert.equal(s.battle.enemies[0].hp,100000-170-135);
s=fixture('皇甫嵩');s.party[1].hp=2000;m.cast(s,{side:'ally',index:0},0,0);assert.equal(m.state(s,s.party[0]).shield.amount,150);assert.equal(m.state(s,s.party[1]).shield.amount,300);
s=fixture('諸葛亮');m.cast(s,{side:'ally',index:0},0,0);assert.equal(s.battle.enemies[0].hp,99880);m.roundEnd(s);assert.equal(s.battle.enemies[0].hp,96880);s.battle.round++;m.roundStart(s);assert.equal(s.battle.enemies[0].hp,96760);assert.equal(s.battle.roundEffects.length,1);assert.equal(s.battle.roundEffects[0].visual.vfxKind,'meteor');assert.equal(s.battle.roundEffects[0].meteorFrames.length,5);m.roundStart(s);assert.equal(s.battle.enemies[0].hp,96760);m.roundEnd(s);assert.equal(s.battle.enemies[0].hp,93760);s.battle.round++;m.roundStart(s);assert.equal(s.battle.enemies[0].hp,93760);
s=fixture('周瑜');m.cast(s,{side:'ally',index:0},0,0);for(let i=0;i<3;i++){m.roundEnd(s);s.battle.round++;}assert.equal(s.battle.enemies[0].hp,100000-135-15000);m.roundEnd(s);assert.equal(s.battle.enemies[0].hp,84865);
s=fixture('陸遜');m.cast(s,{side:'ally',index:0},1,0);assert.equal(m.state(s,s.party[0]).shield.amount,178);assert.equal(m.state(s,s.party[1]).shield.amount,80);
s=fixture('司馬徽');s.sp=20;m.cast(s,{side:'ally',index:0},1,0);assert.equal(s.sp,25);
s=fixture('童淵');m.cast(s,{side:'ally',index:0},0,0);assert(m.state(s,s.battle.enemies[0]).effects.slow);assert(m.effect(s,s.battle.enemies[0],'attackDown'));assert(m.effect(s,s.battle.enemies[0],'defenseDown'));
s=fixture('姜維');m.cast(s,{side:'ally',index:0},0,0);assert.equal(m.effect(s,s.battle.enemies[0],'defenseDown').power,.05);
s=fixture('張角');m.cast(s,{side:'ally',index:0},0,0);assert(s.battle.enemies.every(v=>v.hp<100000));
s=fixture('華佗');m.cast(s,{side:'ally',index:0},0,0);assert(s.party.every(v=>v.hp===1175));
for(const name of ['徐庶','華佗','張角','荀彧']){s=fixture(name);m.state(s,s.party[1]).dots.burn={amount:200,until:3};m.cast(s,{side:'ally',index:0},1,1);assert.equal(Object.keys(m.state(s,s.party[1]).dots).length,0,name+' cleanses DoT');}
console.log('PASS agreed skills: dual damage, current-HP shield, exactly two meteor waves, three burn ticks, Luxun split shields, SP recovery, segment debuffs, five-target chain and group healing');
// Deferred orders, cancellation, persistence, caps and direct-hit rage aggregation.
s=fixture('劉備');s.party[0].rage=40;save(s);g.act('martial',0,0);assert.equal(g.read().party[0].rage,40);g.previous();g.act('attack',null,0);assert.equal(g.read().party[0].rage,40);
s=fixture('劉備');s.party[0].rage=0;m.beginAction(s);m.hurt(s,s.party[0],100,{direct:true});m.hurt(s,s.party[0],100,{direct:true});m.endAction(s,s.party[1],'attack');assert.equal(s.party[0].rage,10);m.hurt(s,s.party[0],s.party[0].hp);assert.equal(s.party[0].rage,0);
s=fixture('劉備');s.party[0].rage=40;save(s);g.act('martial',0,0);for(let i=1;i<5;i++)g.act('attack',null,0);g.executeRound();let loops=0;while(g.read().battle.phase==='executing'&&loops++<20)g.step();assert(loops<20);assert(g.read().party[0].hp>1000);assert(g.read().party[0].rage<40);assert(g.read().battle.log.some(t=>t.includes('仁德')));
console.log('PASS rage deferred spending, replacement, multi-hit receive cap, death reset and real queued martial execution');
// Strategist-exclusive resurrection: both appointment and level gates are necessary.
s=fixture('劉備');s.reserves={華佗:unit('華佗')};s.support={strategist:'華佗'};s.reserves.華佗.level=49;assert(!g.strategyAllowed(s,'rebirth'));s.reserves.華佗.level=50;assert(g.strategyAllowed(s,'rebirth'));s.battle.substitutions=[{role:'strategist'}];assert(!g.strategyAllowed(s,'rebirth'));s.battle.substitutions=[];assert.equal(g.strategies.revive.cost,10);assert.equal(g.strategies.rebirth.cost,15);
s.party[1].hp=0;save(s);g.act('strategy','rebirth',1);for(let i=1;i<g.read().battle.planners.length;i++)g.act('attack',null,0);g.executeRound();loops=0;while(g.read().battle.phase==='executing'&&loops++<20)g.step();s=g.read();assert(s.party[1].hp>=2250);assert(m.effect(s,s.party[1],'invulnerable'));const hp=s.party[1].hp;m.hurt(s,s.party[1],99999,{direct:true});assert.equal(s.party[1].hp,hp);m.roundEnd(s);s.battle.round++;m.hurt(s,s.party[1],100);assert.equal(s.party[1].hp,hp-100);
console.log('PASS Huatuo level-50 strategist, 15 SP rebirth, 75% HP and next-round-only immunity');
