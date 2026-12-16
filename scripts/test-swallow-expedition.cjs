'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const clone=x=>JSON.parse(JSON.stringify(x));
function setup(campaign=true){
 const map=new Map();
 const localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 const c={SWALLOW_CAMPAIGN:campaign,crypto:crypto.webcrypto,structuredClone,localStorage};
 c.window=c;vm.createContext(c);
 for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','shared/grain-route.js','宛城礦洞場景.js','宛城進度.js','遭遇敵軍規則.js','礦洞行旅.js','variants/five-v-five/game.js','宛城劇情.js']){
   const text=fs.readFileSync(f,'utf8').replaceAll('three-kingdoms-interface-preview-v1',campaign?'sgk-swallow-interface-preview-v1':'three-kingdoms-interface-preview-v1');
   vm.runInContext(text,c,{filename:f});
 }
 const g=c.FiveVFiveGame,save=s=>map.set(g.key,JSON.stringify(s));
 const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 const scenario={storyEvents:{hanCampaign:{completed:true},wancheng:{ordered:true,mineBriefed:true,mineRequested:true}},storyItems:{surrenderLetter:0,stoneMilk:0},rewards:{wallet:{coins:123,diamonds:0}}};
 const enter=(scene,active=null)=>map.set(city,JSON.stringify({scene,active}));
 const profile=(x=scenario)=>map.set(key,JSON.stringify(x));
 profile();enter('礦工休息所');
 const p=g.read();
 p.items.redHeartPill=10;p.items.bronzePill=10;p.items.revivalPill=3;p.coins=123;
 save(p);
 return {c,g,map,save,profile,enter,scenario,key};
}
// Same item shape in field and battle, sensible low-HP floor and late-game scaling; upper tier strictly stronger.
for(const [id,max,hp,expect]of [['redHeartPill',400,10,110],['redHeartPill',1400,100,310],['redHeartPill',997,10,159],['bronzePill',400,10,190],['bronzePill',1400,100,492],['bronzePill',1400,1300,1400]]){
 const {g,save}=setup();let s=g.read();s.party[0].max=max;s.party[0].hp=hp;save(s);g.useItem(id,0);s=g.read();assert.equal(s.party[0].hp,expect);assert.equal(s.items[id],9);
}
{
 const {g,save}=setup();let s=g.read();s.party[0].hp=0;save(s);
 assert.throws(()=>g.useItem('redHeartPill',0));assert.equal(g.read().items.redHeartPill,10);
 g.useItem('revivalPill',0);s=g.read();assert.equal(s.party[0].hp,Math.ceil(s.party[0].max*.5));assert.equal(s.items.revivalPill,2);
}
{
 const {g,save}=setup(false);let s=g.read();s.party[0].max=500;s.party[0].hp=100;save(s);
 g.useItem('redHeartPill',0);g.useItem('bronzePill',0);assert.equal(g.read().party[0].hp,215);
 assert.equal(g.mineRestQuote().reason,'notHere');
}
{
 const {g,save}=setup();let s=g.read();s.party[0].max=1400;s.party[0].hp=100;save(s);
 g.beginMineMove('礦工休息所','廢棄礦場');assert(g.read().battle.mineTrip);
 const actor=g.read().battle.turn;g.act('item','redHeartPill',0);
 assert.equal(g.read().items.redHeartPill,10,'planning may not spend it');
 for(let i=0;i<5&&g.read().battle.phase==='planning';i++)g.attack(g.read().battle.enemies.findIndex(u=>u.hp>0));
 g.executeRound();s=g.read();s.battle.queue=[{side:'ally',index:actor}];s.battle.cursor=0;save(s);g.step();
 s=g.read();assert.equal(s.party[0].hp,310);assert.equal(s.items.redHeartPill,9);assert(s.battle.log.some(l=>l.includes('生命＋210')));
}
console.log('PASS medicine tiers in field and actual combat, precise floors/rates/caps, reserve-before-spend, no revival or previous preview changes.');

{
 const {c,g,save,map,profile,enter,scenario,key}=setup();
 let s=g.read();for(const u of s.party)u.hp=u.max;s.sp=s.spMax;save(s);assert.equal(g.mineRestQuote().reason,'full');assert.throws(()=>g.useMineRestSupply('first'));assert(!g.read().mineRestSupply);
 s=g.read();s.party[0].max=1000;s.party[0].hp=400;s.party[1]={...s.party[0],name:'張飛',max:900,hp:0};s.reserves={諸葛亮:{...s.party[0],name:'諸葛亮',max:1200,hp:100}};s.support={strategist:'諸葛亮'};s.sp=10;s.spMax=40;s.caveWard=2;s.fieldEffects={smoke:2};save(s);
 enter('舊礦道');assert.equal(g.mineRestQuote().reason,'notHere');assert.throws(()=>g.useMineRestSupply('first'));
 enter('礦工休息所',{id:'in-progress'});assert.equal(g.mineRestQuote().reason,'busy');assert.throws(()=>g.useMineRestSupply('first'));
 enter('礦工休息所');let q=g.mineRestQuote();assert.deepEqual(clone(q),{ok:true,slot:'first',totalHP:770,sp:10});
 const beforeProfile=map.get(key),beforeInventory=clone(g.read().items);
 assert.deepEqual(clone(g.useMineRestSupply('first')),{totalHP:770,sp:10});
 s=g.read();assert.equal(s.party[0].hp,750);assert.equal(s.party[1].hp,0);assert.equal(s.reserves.諸葛亮.hp,520);assert.equal(s.sp,20);
 assert.equal(s.coins,123);assert.equal(s.caveWard,2);assert.equal(s.fieldEffects.smoke,2);assert.deepEqual(clone(s.items),beforeInventory);assert.equal(map.get(key),beforeProfile);
 assert.equal(g.mineRestQuote().reason,'awaitProgress');assert.throws(()=>g.useMineRestSupply('first'));
 const deeper=clone(scenario);deeper.storyEvents.wancheng.zhaoCaveWon=true;deeper.storyItems.stoneMilk=1;profile(deeper);
 assert.equal(g.mineRestQuote().slot,'returned');assert.throws(()=>g.useMineRestSupply('first'));g.useMineRestSupply('returned');s=g.read();assert.equal(s.party[0].hp,1000);assert.equal(s.party[1].hp,0);assert.equal(s.sp,30);
 assert.equal(g.mineRestQuote().reason,'spent');assert.throws(()=>g.useMineRestSupply('returned'));
 assert.deepEqual(JSON.parse(map.get(key)),deeper);
 // New travel remains dangerous and is not marked by either rest.
 s.fieldEffects.smoke=0;s.caveWard=0;save(s);g.beginMineMove('礦工休息所','廢棄礦場');assert(g.read().battle.mineTrip);
}
{
 const {c,g,save,enter,profile,scenario}=setup(),api={state:{scene:'礦工休息所',active:null},go(){},talk(){},menu(title,text,choices){this.last={title,text,choices};},notice(text){this.status=text;}};
 c.WanQuestUI.install(api);
 const row=c.WanQuestUI.scene('礦工休息所'),point=row.points.find(r=>r[0]==='守棚礦工');assert(point);
 const visible=s=>s.points.some(r=>r[0]==='守棚礦工');assert(!visible(c.WanQuestUI.scene('廢棄礦場')));
 let s=g.read();s.party[0].hp=Math.ceil(s.party[0].max/2);save(s);point[3]();assert.equal(api.last.title,'礦工休息所・補給');
 api.last.choices.find(r=>r[0]==='先留著')[1]();assert(!g.read().mineRestSupply);point[3]();api.last.choices.find(r=>r[0]==='領用這一箱')[1]();assert(g.read().mineRestSupply.first);assert(api.status.includes('已補給'));
 const legacy=clone(scenario);legacy.storyEvents.wancheng={ordered:true,won:true,completed:true};legacy.storyItems={surrenderLetter:1,stoneMilk:0};profile(legacy);enter('礦工休息所');
 assert(visible(c.WanQuestUI.scene('礦工休息所')),'returning old saves retain access');
}
console.log('PASS existing rest-room NPC, two serialized receipts, first/conditional return, no full-health consumption, no cash/item/quest changes, old-save return, cave encounters unchanged.');
