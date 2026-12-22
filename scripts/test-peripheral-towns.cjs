'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const D=require('../周邊城池資料.js');
assert.equal(D.towns.length,25);assert.equal(new Set(D.towns.map(d=>d.image)).size,25);
(async()=>{
 for(const swallow of [false,true]){
  const db=new Map(),pk=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',gk='peripheral-game-test';
  const profile={mode:'story',storyFaction:'蜀',worldTravel:{current:'徐州'},storyEvents:{grainRoute:{armyFormed:true},shopSupply:{蜀:{chapter:2}},keep:{untouched:true}},teams:{'story:蜀':{slots:['劉備','關羽','張飛']}},rewards:{wallet:{coins:1000000,diamonds:7}},storyMorale:{value:30}};
  const battle={coins:1000000,party:[{name:'劉備',hp:30,max:100},{name:'關羽',hp:20,max:100},{name:'張飛',hp:0,max:100}],sp:3,spMax:20,items:{questLetter:1},equipment:{story:{items:[],loadouts:{}}}};
  db.set(pk,JSON.stringify(profile));db.set(gk,JSON.stringify(battle));
  const c={SWALLOW_CAMPAIGN:swallow,crypto:crypto.webcrypto,localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},FiveVFiveGame:{key:gk,read:()=>JSON.parse(db.get(gk))}};c.window=c;vm.createContext(c);
  for(const f of ['周邊城池資料.js','共用錢包.js','武將裝備.js','周邊城池服務.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
  vm.runInContext(swallow?require('./city-interior-supply.cjs')(fs.readFileSync('城鎮道具店.js','utf8')):fs.readFileSync('城鎮道具店.js','utf8'),c);
  for(const chapter of swallow?[2,4,7,13,20,25]:[2,3,4]){
   const p=JSON.parse(db.get(pk));p.storyEvents.shopSupply.蜀.chapter=chapter;db.set(pk,JSON.stringify(p));const events=JSON.stringify(p.storyEvents),union=new Set();
   for(const d of D.towns){
    const shop=c.TownItemShop,w=shop.equipmentCatalogue(d.id,'weapon'),a=shop.equipmentCatalogue(d.id,'armor'),items=shop.catalogue(d.id);
    assert(w.length>=4,d.name);assert.equal(w.length,new Set(w.map(x=>x.weaponType)).size);w.forEach(x=>union.add(x.weaponType));assert(a.length>=(chapter<4?2:3),d.name+' armor');if(swallow)assert(items.some(x=>x.name==='回神丹'));assert(items.some(x=>x.name==='驛馬'));
    const before=swallow?c.FiveVFiveGame.read().coins:c.SharedWallet.init(JSON.parse(db.get(pk))).coins;
    shop.buyEquipment(d.id,'weapon',w[0].id);shop.buyEquipment(d.id,'armor',a[0].id);
    const after=swallow?c.FiveVFiveGame.read().coins:c.SharedWallet.init(JSON.parse(db.get(pk))).coins;
    assert.equal(after,before-w[0].price-a[0].price);assert.equal(JSON.stringify(JSON.parse(db.get(pk)).storyEvents),events);
   }
   assert.equal(union.size,9,'reachable cities cover nine weapons');
  }
  const before=swallow?c.FiveVFiveGame.read().coins:c.SharedWallet.init(JSON.parse(db.get(pk))).coins,q=c.PeripheralTownServices.quote('shouchun');assert.equal(q.total,28);
  await c.PeripheralTownServices.stay('shouchun',q.total);
  if(swallow){const s=c.FiveVFiveGame.read();assert.equal(s.coins,before-28);assert.deepEqual(Array.from(s.party,u=>u.hp),[100,100,0]);assert.equal(s.sp,20);assert.equal(s.items.questLetter,1);}else{const p=JSON.parse(db.get(pk));assert.equal(c.SharedWallet.init(p).coins,before-28);assert.equal(p.storyMorale.value,100);assert.equal(p.rewards.wallet.diamonds,7);}
  await assert.rejects(c.PeripheralTownServices.stay('shouchun',999),/變動/);
  console.log('PASS '+(swallow?'吞食':'走防')+': 25 cities, phase stock, nine weapon classes, exact payments, inn/no revival, story preservation');
 }
 const db=new Map(),key='three-kingdoms-interface-preview-v1',c={localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)}};c.window=c;vm.createContext(c);
 for(const f of ['周邊城池資料.js','大地圖通行.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 assert(!c.WorldTravel.enabled());for(const d of D.towns)assert(!c.WorldTravel.unlocked(d.name));
 db.set(key,JSON.stringify({storyEvents:{grainRoute:{armyFormed:true}}}));
 for(const d of D.towns){assert(c.WorldTravel.unlocked(d.name));assert(c.WorldTravel.hasScene(d.name));assert.deepEqual(Array.from(c.WorldTravel.fare('徐州',d.name).path),d.route);assert.equal(d.points.length,10);assert.equal(new Set(d.points.map(p=>p[3])).size,10);for(const p of d.points)assert(p[1]>0&&p[1]<100&&p[2]>0&&p[2]<100);}
 console.log('PASS real road graph, pre-formation gate, all city entries and unique room/exit cards');
})().catch(e=>{console.error(e);process.exitCode=1;});

