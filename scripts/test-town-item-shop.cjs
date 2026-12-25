const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
{
 const M=require('../variants/five-v-five/一統續篇資料.js'),db=new Map(),pk='sgk-swallow-interface-preview-v1',gk='continuation-shop-test';
 const p=M.initial({wuzhangRun:'shop-boundary',ending:'hold',pass:'weiwater-seal-registered'},'shop-case'),ctx={life:'unknown'};
 for(const a of M.actions){if(a.depart&&a.depart==='east'&&!M.has(p,'departWest'))continue;if(M.can(p,a.id,a.scene,ctx))M.apply(p,a.id,a.scene,ctx,'shop-'+a.id);}
 // All six town access gates are checked from the continuation state, not map coordinates.
 for(const city of M.cities)assert(M.available(p,M.scenes.find(s=>s.id===city.id)),city.name+' inaccessible');
 const profile={storyFaction:'蜀',storyEvents:{unification:p,shopSupply:{蜀:{chapter:25}}}};
 db.set(pk,JSON.stringify(profile));db.set(gk,JSON.stringify({coins:100000,items:{questLetter:1},equipment:{story:{items:[],loadouts:{}}},progress:{keep:true}}));
 const c={SWALLOW_CAMPAIGN:true,UnificationUI:{retail:M.retail},crypto:require('crypto').webcrypto,localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},FiveVFiveGame:{key:gk,read:()=>JSON.parse(db.get(gk))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','武將裝備.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 vm.runInContext(require('./city-interior-supply.cjs')(fs.readFileSync('城鎮道具店.js','utf8')),c);
 const shop=c.TownItemShop,types=new Set();
 for(const city of M.cities){
  const weapons=shop.equipmentCatalogue(city.name,'weapon'),armor=shop.equipmentCatalogue(city.name,'armor'),items=shop.catalogue(city.name);assert(weapons.length>=4);assert.equal(new Set(weapons.map(w=>w.weaponType)).size,weapons.length);for(const w of weapons)types.add(w.weaponType);assert(armor.length>=3);assert(items.some(v=>v.name==='良馬'));assert(items.some(v=>v.id==='redHeartPill'));
  for(const d of [weapons[0],armor[0]]){const before=c.FiveVFiveGame.read();shop.buyEquipment(city.name,d.slot,d.id);const after=c.FiveVFiveGame.read();assert.equal(after.coins,before.coins-d.price);assert(after.equipment.story.items.some(i=>i.name===d.name));}
  const pill=items.find(v=>v.id==='redHeartPill'),before=c.FiveVFiveGame.read();shop.buy(city.name,pill.id,1);assert.equal(c.FiveVFiveGame.read().coins,before.coins-pill.price);assert.equal(c.FiveVFiveGame.read().items.questLetter,1);
 }
 assert.equal(types.size,9);assert.equal(db.get(pk),JSON.stringify(profile));assert(c.FiveVFiveGame.read().progress.keep);
 c.SWALLOW_CAMPAIGN=false;for(const name of ['長安','洛陽','鄴城','襄陽','建業'])assert.equal(shop.shopTier(name),null);
 console.log('PASS 21–25 reachable six cities: four-plus weapon types each, all nine covered; ordinary armor/medicine/mounts; real purchases and saved inventory; edition isolation');
}
{
 const {earlyTowns}=require('./city-interior-catalog.cjs'),db=new Map(),pk='sgk-swallow-interface-preview-v1',gk='early-shop-test';
 const profile={storyFaction:'蜀',storyEvents:{shopSupply:{蜀:{chapter:5}}}};
 db.set(pk,JSON.stringify(profile));db.set(gk,JSON.stringify({coins:100000,items:{keep:1},equipment:{story:{items:[],loadouts:{}}}}));
 const c={SWALLOW_CAMPAIGN:true,CityInteriorData:earlyTowns,crypto:require('crypto').webcrypto,localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},FiveVFiveGame:{key:gk,read:()=>JSON.parse(db.get(gk))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','武將裝備.js','variants/five-v-five/城內增補.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 vm.runInContext(require('./city-interior-supply.cjs')(fs.readFileSync('城鎮道具店.js','utf8')),c);const shop=c.TownItemShop;
 // Chapter 21 adds waystations, not a new retail tier or legendary equipment.
 for(const chapter of [5,7,21]){
  profile.storyEvents.shopSupply.蜀.chapter=chapter;db.set(pk,JSON.stringify(profile));const union=new Set();
  for(const d of earlyTowns.filter(d=>d.chapter<=chapter)){
   const stock=shop.equipmentCatalogue(d.cityId,'weapon');assert(stock.length>=4);assert.equal(stock.length,new Set(stock.map(w=>w.weaponType)).size);stock.forEach(w=>union.add(w.weaponType));assert.equal(shop.shopTier(d.cityId),chapter<7?2:3);
   const armor=shop.equipmentCatalogue(d.cityId,'armor');assert.equal(armor.length,3);
   for(const id of ['revivalPill','antidotePowder','protectionSmoke','spiritPill'])assert(shop.stock(d.cityId).items.some(x=>x.id===id));
   const horse=shop.horseStock(d.cityId);assert.equal(horse.length,1);assert(['驛馬','良馬'].includes(horse[0].name));
   const coins=c.FiveVFiveGame.read().coins;shop.buyEquipment(d.cityId,'weapon',stock[0].id);shop.buyEquipment(d.cityId,'armor',armor[0].id);assert.equal(c.FiveVFiveGame.read().coins,coins-stock[0].price-armor[0].price);assert.equal(c.FiveVFiveGame.read().items.keep,1);
  }
  assert.equal(union.size,9,'chapter '+chapter+' city pair coverage');
 }
 c.SWALLOW_CAMPAIGN=false;for(const d of earlyTowns)assert.equal(shop.equipmentCatalogue(d.cityId,'weapon').length,0);
 console.log('PASS 北平/平原/小沛: current chapter tier, 4+ categories, combined nine types, basic goods/horse, real purchase persistence and Defense isolation');
}
// New city shops use exactly the Swallow build adapter; no other edition gains this stock.
{
 const {towns}=require('./city-interior-catalog.cjs'),pk='sgk-swallow-interface-preview-v1',gk='city-shop-test',db=new Map();
 const profile={storyFaction:'蜀',storyEvents:{dongCoalition:{ordered:true},legacy:{keep:true}},unlocks:{story:{heroes:['劉備','關羽']}}};
 db.set(pk,JSON.stringify(profile));db.set(gk,JSON.stringify({coins:100000,items:{questLetter:1},equipment:{story:{items:[],loadouts:{}}},progress:{keep:true}}));
 const c={SWALLOW_CAMPAIGN:true,crypto:require('crypto').webcrypto,CityInteriorData:towns,localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},FiveVFiveGame:{key:gk,read:()=>JSON.parse(db.get(gk))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','武將裝備.js','variants/five-v-five/城內增補.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 vm.runInContext(require('./city-interior-supply.cjs')(fs.readFileSync('城鎮道具店.js','utf8')),c);
 const shop=c.TownItemShop,E=c.EquipmentSystem,read=()=>JSON.parse(db.get(gk));let priorTypes=new Set(shop.equipmentCatalogue('許昌','weapon').map(d=>d.weaponType));
 for(const d of towns){
  const stock=shop.equipmentCatalogue(d.cityId,'weapon'),types=new Set(stock.map(w=>w.weaponType));assert(types.size>=4,d.name);assert.equal(types.size,stock.length,d.name+' lower tier duplicate');
  assert.equal(new Set([...priorTypes,...types]).size,9,d.name+' reachable prior towns coverage');for(const t of types)priorTypes.add(t);
  for(const w of stock)assert.equal(E.weaponCatalog.find(x=>x.name===w.name).quality,'藍');
  const armor=shop.equipmentCatalogue(d.cityId,'armor');assert.equal(armor.length,3);
  for(const id of ['revivalPill','antidotePowder','protectionSmoke','redHeartPill','spiritPill'])assert(shop.stock(d.cityId).items.some(x=>x.id===id),d.name+' '+id);
  const horses=shop.horseStock(d.cityId);assert.equal(horses.length,1);assert.equal(horses[0].name,d.horse);assert(['驛馬','良馬'].includes(d.horse));
  const coins=read().coins;shop.buyEquipment(d.cityId,'weapon',stock[0].id);shop.buyEquipment(d.cityId,'armor',armor[0].id);shop.buy(d.cityId,'redHeartPill',1);shop.buy(d.cityId,horses[0].id,1);
  assert.equal(read().coins,coins-stock[0].price-armor[0].price-30-horses[0].price);assert.equal(read().items.questLetter,1);
  let state=read();state.unlocks=profile.unlocks;const item=state.equipment.story.items.find(x=>x.name===stock[0].name);const wearer=item.weaponType==='blade'?'關羽':'劉備';E.equip(state,'story',wearer,'weapon',item.id);db.set(gk,JSON.stringify(state));assert.equal(E.equipped(read(),'story',wearer,'weapon').id,item.id);
 }
 assert.equal(db.get(pk),JSON.stringify(profile));assert.equal(read().progress.keep,true);
 c.SWALLOW_CAMPAIGN=false;assert.equal(shop.equipmentCatalogue('gucheng','weapon').length,0);
 console.log('PASS 17 new city stores: chapter route coverage, >=4 types, current blue tier only, basic supplies/one horse, purchases/equipment persistence, Defense isolation');
}
for(const swallow of [false,true]){
 const saves=new Map(),key=swallow?'swallow-test':'three-kingdoms-interface-preview-v1';let fail=false;
 const initial=swallow?{coins:1000,items:{antidotePowder:2},progress:{keep:true}}:{rewards:{wallet:{coins:1000,diamonds:7}},storyItems:{antidotePowder:2},storyEvents:{keep:true}};
 saves.set(key,JSON.stringify(initial));
 const c={SWALLOW_CAMPAIGN:swallow,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');saves.set(k,v);}},FiveVFiveGame:{key,read:()=>JSON.parse(saves.get(key))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 for(const city of ['xuzhou','changshe','guangzong','wancheng','xiaquyang','chenliu','future-town'])assert.equal(c.TownItemShop.catalogue(city).length,swallow?5:3);
 c.TownItemShop.buy('xuzhou','antidotePowder',5);assert.equal(c.TownItemShop.stock('changshe').coins,swallow?950:900);assert.equal(c.TownItemShop.stock('changshe').items[1].count,7);
 c.TownItemShop.buy('xiaquyang','revivalPill',1);c.TownItemShop.buy('wancheng','protectionSmoke',1);assert.equal(c.TownItemShop.stock('xuzhou').coins,swallow?860:740);
 const before=saves.get(key);for(const n of [0,-1,1.5,100,Infinity])assert.throws(()=>c.TownItemShop.buy('xuzhou','antidotePowder',n));assert.throws(()=>c.TownItemShop.buy('xuzhou','missing',1));assert.throws(()=>c.TownItemShop.buy('xuzhou','revivalPill',99));assert.equal(saves.get(key),before);
 fail=true;assert.throws(()=>c.TownItemShop.buy('xuzhou','antidotePowder',1));assert.equal(saves.get(key),before);fail=false;
 const s=JSON.parse(saves.get(key));assert.equal(swallow?s.progress.keep:s.storyEvents.keep,true);if(!swallow)assert.equal(s.rewards.wallet.diamonds,7);
}
console.log('PASS shared town stock, both inventories, exact costs, invalid purchases, failed-save atomicity and preserved progress');
for(const swallow of [false,true]){
 const saves=new Map(),profileKey=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',key=swallow?'swallow-gear-test':profileKey;let fail=false;
 const profile={unlocks:{story:{heroes:['劉備']}},storyEvents:{},rewards:{wallet:{coins:5000,diamonds:9}}};saves.set(profileKey,JSON.stringify(profile));if(swallow)saves.set(key,JSON.stringify({coins:5000,items:{},progress:{keep:true}}));
 const c={SWALLOW_CAMPAIGN:swallow,crypto:require('crypto').webcrypto,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');saves.set(k,v);}},FiveVFiveGame:{key,read:()=>JSON.parse(saves.get(key))}};c.window=c;vm.createContext(c);for(const f of ['共用錢包.js','武將裝備.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);const shop=c.TownItemShop,E=c.EquipmentSystem;
 const setEvents=events=>{const p=JSON.parse(saves.get(profileKey));p.storyEvents=events;saves.set(profileKey,JSON.stringify(p));};
 assert.equal(shop.horseStock('xuzhou').length,0);assert.equal(shop.shopTier('xuzhou'),0);assert(!shop.equipmentCatalogue('xuzhou','weapon').some(d=>d.name==='鐵劍'));
 setEvents({grainRoute:{armyFormed:true}});assert.equal(shop.horseStock('徐州')[0].name,'驛馬');assert.equal(shop.shopTier('xuzhou'),1);shop.buy('xuzhou','mount:驛馬',1);
 setEvents({yellowOpening:{completed:true},hanCampaign:{departed:true},wancheng:{won:true}});assert.equal(shop.shopTier('xuzhou'),1);assert.equal(shop.horseStock('wancheng').length,0);assert.equal(shop.horseStock('changshe')[0].name,'驛馬');
 setEvents({grainRoute:{armyFormed:true},wancheng:{completed:true},threeZhang:{reported:true,chapterCompleted:true}});assert.equal(shop.shopTier('wancheng'),1);for(const city of ['wancheng','guangzong','xiaquyang','chenliu'])assert.equal(shop.horseStock(city)[0].name,'良馬');shop.buy('wancheng','mount:良馬',1);
 // Current chapter city pairs cover all nine types; each store has four or more, no duplicate type or old tiers.
 for(const pair of [['xuzhou','changshe'],['wancheng','guangzong'],['xiaquyang','chenliu']]){
  const union=new Set();for(const city of pair){const goods=shop.equipmentCatalogue(city,'weapon');assert(goods.length>=4&&goods.length<=5);assert.equal(new Set(goods.map(d=>d.weaponType)).size,goods.length);goods.forEach(d=>{union.add(d.weaponType);assert.equal(E.weaponCatalog.find(w=>w.name===d.name).quality,'綠');});}assert.equal(union.size,9);
 }
 assert.equal(shop.equipmentCatalogue('future-town','weapon').length,0);
 assert.throws(()=>shop.buyEquipment('xuzhou','weapon','weapon:羽扇'));
 assert.throws(()=>shop.buyEquipment('xuzhou','weapon','weapon:新兵木劍'));
 assert.throws(()=>shop.buyEquipment('xuzhou','armor','armor:布衣'));
 for(const city of ['xuzhou','changshe','wancheng','guangzong','xiaquyang','chenliu','future-town']){assert(shop.horseStock(city).length<=1);for(const slot of ['weapon','armor'])for(const d of shop.equipmentCatalogue(city,slot)){assert(E.effects(d));assert(E.effectText(d));}}
 shop.buyEquipment('xuzhou','weapon','weapon:短劍');shop.buyEquipment('xuzhou','weapon','weapon:短劍');shop.buyEquipment('xuzhou','armor','armor:厚布衣');let state=JSON.parse(saves.get(key)),bag=state.equipment.story.items;assert.equal(bag.length,5);assert.equal(new Set(bag.map(i=>i.id)).size,5);assert.equal(shop.stock('xuzhou').items.find(d=>d.name==='驛馬').count,1);assert.equal(shop.stock('xuzhou').coins,4200);
 state.unlocks={story:{heroes:['劉備']}};E.equip(state,'story','劉備','weapon',bag.find(i=>i.name==='短劍').id);E.equip(state,'story','劉備','armor',bag.find(i=>i.name==='厚布衣').id);E.equip(state,'story','劉備','mount',bag.find(i=>i.name==='良馬').id);assert.equal(E.effects(E.equipped(state,'story','劉備','mount')).haste,.05);
 const before=saves.get(key);for(const [slot,id]of [['weapon','weapon:倚天劍'],['armor','armor:真龍鱗鎧'],['weapon','weapon:鐵劍']])assert.throws(()=>shop.buyEquipment('xuzhou',slot,id));assert.throws(()=>shop.buy('xuzhou','mount:赤兔馬',1));assert.throws(()=>shop.buyEquipment('xuzhou','weapon','weapon:短劍',99));assert.equal(saves.get(key),before);fail=true;assert.throws(()=>shop.buyEquipment('xuzhou','weapon','weapon:短劍'));assert.equal(saves.get(key),before);fail=false;
 const savedGear=JSON.stringify(JSON.parse(saves.get(key)).equipment);setEvents({dongCoalition:{ordered:true}});assert.equal(shop.shopTier('xuzhou'),2);assert.throws(()=>shop.buyEquipment('xuzhou','weapon','weapon:短劍'));assert.equal(JSON.stringify(JSON.parse(saves.get(key)).equipment),savedGear);
 setEvents({});assert.throws(()=>shop.buy('xuzhou','mount:驛馬',1));if(swallow){state=JSON.parse(saves.get(key));state.battle={};saves.set(key,JSON.stringify(state));assert.throws(()=>shop.buyEquipment('xuzhou','armor','armor:布衣'),/結束戰鬥/);}else assert.equal(JSON.parse(saves.get(key)).rewards.wallet.diamonds,9);
}
console.log('PASS story-gated one-horse stock, weapon/armor tiers, real equipment/equipping, exact wallet costs, unique items, no rare/locked purchases and atomic saves in both games');

// Separate faction progress, stable chapter supply, and no implicit upgrades from region enemy levels.
for(const swallow of [false,true]){
 const saves=new Map(),key=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',c={SWALLOW_CAMPAIGN:swallow,localStorage:{getItem:k=>saves.get(k)||null}};c.window=c;vm.createContext(c);for(const f of ['武將裝備.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);const shop=c.TownItemShop;
 const set=(f,storyEvents)=>saves.set(key,JSON.stringify({storyFaction:f,storyEvents}));
 set('蜀',{});assert.equal(shop.equipmentCatalogue('徐州','weapon').length,9);
 set('蜀',{grainRoute:{armyFormed:true}});assert.equal(shop.equipmentCatalogue('徐州','weapon').length,9);assert.equal(shop.equipmentCatalogue('徐州','weapon')[0].name,'短劍');
 set('蜀',{hanCampaign:{dispatched:true}});assert.equal(shop.equipmentCatalogue('徐州','weapon').length,4);assert.equal(shop.equipmentCatalogue('長社','weapon').length,5);
 set('蜀',{hanCampaign:{completed:true},threeZhang:{reported:true,chapterCompleted:true}});assert.equal(shop.shopTier('廣宗'),1);assert.equal(shop.shopTier('宛城'),1);
 set('蜀',{dongCoalition:{ordered:true}});assert.equal(shop.shopTier('陳留'),2);assert.equal(shop.equipmentCatalogue('陳留','weapon').filter(d=>d.weaponType==='sword')[0].name,'青銅劍');assert(!shop.equipmentCatalogue('陳留','weapon').some(d=>d.name==='短劍'));assert(!shop.equipmentCatalogue('陳留','armor').some(d=>d.name==='布衣'));
 set('魏',{dongCoalition:{completed:true},threeZhang:{chapterCompleted:true},grainRoute:{armyFormed:true}});assert.equal(shop.shopTier('徐州'),0);assert.equal(shop.horseStock('徐州').length,0);
 set('魏',{shopSupply:{蜀:{chapter:20},魏:{chapter:7}}});assert.equal(shop.shopTier('徐州'),3);assert.equal(shop.equipmentCatalogue('徐州','weapon').filter(d=>d.weaponType==='spear')[0].name,'鐵槍');
 set('吳',{shopSupply:{魏:{chapter:7}}});assert.equal(shop.shopTier('徐州'),0);
 for(const f of ['蜀','魏','吳'])for(const chapter of [1,3,4,7,20]){set(f,{shopSupply:{[f]:{chapter}}});for(const city of Object.keys(shop.cityWeapons)){for(const slot of ['weapon','armor']){const goods=shop.equipmentCatalogue(city,slot);assert(goods.length);for(const d of goods){const def=(slot==='weapon'?c.EquipmentSystem.weaponCatalog:c.EquipmentSystem.armorCatalog).find(v=>v.name===d.name);assert(['綠','藍'].includes(def.quality));}}}}
}
console.log('PASS chapter-specific current-only stock, city coverage, four-type minimum, faction isolation, no rare gear and no enemy-level-driven downgrade');

// Exercise the actual travel adapters, not a hand-picked list of complementary cities.
for(const swallow of [false,true]){
 const saves=new Map(),key=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1';let events={};
 const c={SWALLOW_CAMPAIGN:swallow,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v)},location:{replace(){}},FiveVFiveGame:{read:()=>({}),worldCurrent:()=> '徐州'},SwallowCampaign:{syncParty(){}},YunlongRescue:{stay:()=>false},GrainQuest:{},YellowQuest:{},HanQuest:{progress:()=>events.hanCampaign||{}},WanQuest:{progress:()=>events.wancheng||{}},ThreeZhangQuest:{progress:()=>events.threeZhang||{}},ThreeLordsQuest:{}};c.window=c;vm.createContext(c);
 for(const f of ['武將裝備.js','城鎮道具店.js',swallow?'variants/five-v-five/吞食徐州.js':'大地圖通行.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
 const cityIds={徐州:'xuzhou',長社:'changshe',宛城:'wancheng',廣宗:'guangzong',下曲陽:'xiaquyang',陳留:'chenliu'},shop=c.TownItemShop;
 if(!swallow){for(const town of c.WorldTravel.fareNetwork().towns.filter(t=>!t.transitOnly&&t.name!=='桃源村'))assert(cityIds[town.name]&&shop.cityWeapons[cityIds[town.name]],'新增場景城市須配置商店與章節供貨測試：'+town.name);}
 const steps=[{}, {grainRoute:{armyFormed:true}}, {yellowOpening:{completed:true},hanCampaign:{departed:true,luHeard:true}}, {hanCampaign:{departed:true,luHeard:true,dispatched:true}}, {hanCampaign:{dispatched:true,completed:true},wancheng:{ordered:true}}, {wancheng:{ordered:true,mineBriefed:true}}, {wancheng:{ordered:true,mineBriefed:true,mineFound:true}}, {wancheng:{ordered:true,mineBriefed:true,mineRequested:true,zhaoCaveWon:true}}, {wancheng:{ordered:true,mineRequested:true,mineCollected:true}}, {wancheng:{ordered:true,milkDelivered:true,letter:true}}, {wancheng:{ordered:true,hanWon:true,hanShown:true}}, {wancheng:{ordered:true,surrendered:true,won:true,shown:true}}, {wancheng:{ordered:true,won:true,shown:true,wonRoute:'story'}}, {wancheng:{won:true,shown:true,wonRoute:'direct'}}, {wancheng:{ordered:true,won:true,shown:true,completed:true}}, {threeZhang:{ordered:true}}, {threeZhang:{ordered:true,guangzongRecovered:true,reported:true,quyangOrdered:true}}, {threeZhang:{guangzongRecovered:true,reported:true,quyangOrdered:true,quyangRecovered:true,chapterCompleted:true}}, {dongCoalition:{ordered:true}}, {dongCoalition:{registered:true,introduced:true,briefed:true,completed:true},dongRelief:{ordered:true}}, {dongRelief:{ordered:true,briefed:true,won:true,handedOver:true,completed:true}}];
 let previousTier=0;
 for(const step of steps){for(const [k,v]of Object.entries(step))events[k]={...events[k],...v};saves.set(key,JSON.stringify({storyFaction:'蜀',storyEvents:events}));
  const available=Object.keys(cityIds).filter(n=>n==='徐州'||c.WorldTravel.unlocked(n)&&(!c.WorldTravel.hasScene||c.WorldTravel.hasScene(n)));
  if(events.dongCoalition?.ordered)assert(available.includes('陳留'),'會盟軍令後必須開放陳留商店');const types=new Set();for(const n of available){const goods=shop.equipmentCatalogue(cityIds[n],'weapon');assert(goods.length>=4,n);assert.equal(new Set(goods.map(d=>d.weaponType)).size,goods.length,n);goods.forEach(d=>types.add(d.weaponType));assert(shop.equipmentCatalogue(cityIds[n],'armor').length>0,n);assert(shop.catalogue(cityIds[n]).length>=3,n);}
  assert.equal(types.size,9,JSON.stringify({swallow,available,events}));const tier=shop.shopTier('xuzhou');assert(tier>=previousTier);previousTier=tier;
  if(c.WorldTravel.unlocked('長社')&&(!c.WorldTravel.hasScene||c.WorldTravel.hasScene('長社')))assert.equal(shop.equipmentCatalogue('xuzhou','weapon').length,4);else assert.equal(shop.equipmentCatalogue('xuzhou','weapon').length,9);
 }
}
console.log('PASS actual travel adapters across campaign snapshots including mine search: reachable-store coverage, siege exclusions, city registration and monotonic stock');

for(const swallow of [false,true]){let chapter=1;const state={coins:5000,items:{},progress:{}},saves=new Map();const key='shop-items';const c={SWALLOW_CAMPAIGN:swallow,localStorage:{getItem:k=>k===key?JSON.stringify(state):JSON.stringify({storyFaction:'蜀',storyEvents:{shopSupply:{蜀:{chapter}}}}),setItem:(k,v)=>{Object.assign(state,JSON.parse(v));}},FiveVFiveGame:{key,read:()=>JSON.parse(JSON.stringify(state))}};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync('城鎮道具店.js','utf8'),c);const shop=c.TownItemShop;for(chapter of [1,3,4]){const ids=shop.catalogue('xuzhou').map(x=>x.id);assert.equal(ids.includes('spiritPill'),swallow);assert.equal(ids.includes('fieldTent'),swallow);assert.equal(ids.includes('focusPill'),swallow&&chapter>=3);assert.equal(ids.includes('greaterSpiritPill'),swallow&&chapter>=4);assert(!ids.includes('clearSpring'));assert(!ids.includes('spiritSpring'));}if(swallow){const before=state.coins;for(const id of ['spiritPill','focusPill','greaterSpiritPill','fieldTent']){shop.buy('xuzhou',id,1);assert.equal(state.items[id],1);}assert.equal(state.coins,before-940);}else assert.throws(()=>shop.buy('xuzhou','spiritPill',1));}
console.log('PASS swallow-only SP supplies, chapter stock, purchase prices and spring exclusion');

{
 const key='swallow-sell-test',profileKey='sgk-swallow-interface-preview-v1';
 const profile={storyEvents:{grainRoute:{armyFormed:true}},equipment:{story:{items:[{id:'regional-drop-import',slot:'weapon',name:'短劍'}]}}};
 const items=[{id:'town-shop-free',slot:'weapon',name:'短劍'},{id:'town-shop-equipped',slot:'weapon',name:'短劍'},
  {id:'regional-drop-import',slot:'weapon',name:'短劍'},{id:'town-shop-armor',slot:'armor',name:'厚布衣'},
  {id:'regional-drop-mount',slot:'mount',name:'良馬'},{id:'quest-armor',slot:'armor',name:'厚布衣'},
  {id:'quest-book',slot:'accessory',name:'青囊書（殘）',effect:'qingnangRemnant'}];
 const initial={coins:100,items:{antidotePowder:7,redHeartPill:3,letterOfSurrender:1},equipment:{story:{items,loadouts:{劉備:{weapon:'town-shop-equipped'}}}},progress:{keep:true}};
 const saves=new Map([[key,JSON.stringify(initial)],[profileKey,JSON.stringify(profile)],['three-kingdoms-interface-preview-v1','{"sentinel":1}']]);let fail=false;
 const c={SWALLOW_CAMPAIGN:true,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');saves.set(k,v);}},FiveVFiveGame:{key,read:()=>JSON.parse(saves.get(key))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','武將裝備.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 const shop=c.TownItemShop,saved=()=>JSON.parse(saves.get(key)),q=(slot,id)=>shop.resaleStock(slot).items.find(x=>x.id===id);
 assert.equal(q(null,'letterOfSurrender'),undefined);
 assert.equal(q('armor','armor:厚布衣').count,1);
 assert.deepEqual(Array.from(q('weapon','weapon:短劍').instanceIds),['town-shop-free']);
 const potion=q(null,'antidotePowder');assert.equal(potion.price,5);
 const before=saves.get(key);for(const n of [0,-1,1.5,8,100,Infinity])assert.throws(()=>shop.sell(null,'antidotePowder',n,potion));
 assert.throws(()=>shop.sell(null,'letterOfSurrender',1,potion));assert.throws(()=>shop.sell(null,'antidotePowder',1));
 fail=true;assert.throws(()=>shop.sell(null,'antidotePowder',1,potion),/quota/);fail=false;
 assert.equal(saves.get(key),before);
 const receipt=shop.sell(null,'antidotePowder',5,potion);assert.equal(receipt.earnings,25);assert.equal(saved().coins,125);assert.equal(saved().items.antidotePowder,2);
 assert.throws(()=>shop.sell(null,'antidotePowder',1,potion),/背包內容已變動/);
 shop.sell('weapon','weapon:短劍',1,q('weapon','weapon:短劍'));assert.equal(saved().coins,175);
 assert.deepEqual(saved().equipment.story.items.map(i=>i.id),items.slice(1).map(i=>i.id));assert.equal(saved().equipment.story.loadouts.劉備.weapon,'town-shop-equipped');
 shop.sell('armor','armor:厚布衣',1,q('armor','armor:厚布衣'));shop.sell(null,'mount:良馬',1,q(null,'mount:良馬'));assert.equal(saved().coins,385);assert(saved().progress.keep);assert.equal(saved().items.letterOfSurrender,1);
 assert.equal(saves.get(profileKey),JSON.stringify(profile));assert.equal(saves.get('three-kingdoms-interface-preview-v1'),'{"sentinel":1}');
 c.SWALLOW_CAMPAIGN=false;assert.throws(()=>shop.resaleStock(null));assert.throws(()=>shop.sell(null,'antidotePowder',1,potion));
 console.log('PASS 吞食商店出售：護住劇情道具、裝備與已穿戴品；跨店收購、扣庫存與回款單寫、拒絕舊確認或存檔失敗；走防資料不變');
}

{
 const key='swallow-resale-price-test',profileKey='sgk-swallow-interface-preview-v1';
 const saves=new Map([[key,JSON.stringify({coins:100000,items:{},equipment:{story:{items:[],loadouts:{}}}})]]);
 const c={SWALLOW_CAMPAIGN:true,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v)},FiveVFiveGame:{key,read:()=>JSON.parse(saves.get(key))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','武將裝備.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 const mins=new Map(),state=c.FiveVFiveGame.read(),shop=c.TownItemShop;
 for(const [chapter,formed] of [[1,false],[1,true],[3,true],[4,true],[7,true]]){
  saves.set(profileKey,JSON.stringify({storyFaction:'蜀',storyEvents:{grainRoute:{armyFormed:formed},hanCampaign:formed?{dispatched:true}:null,wancheng:formed?{completed:true}:null,threeZhang:formed?{reported:true,chapterCompleted:true}:null,shopSupply:{蜀:{chapter}}}}));
  for(const city of ['xuzhou','changshe','wancheng','guangzong','xiaquyang','chenliu']){
   for(const d of [...shop.catalogue(city),...shop.equipmentCatalogue(city,'weapon'),...shop.equipmentCatalogue(city,'armor')]){
    mins.set(d.id,Math.min(mins.get(d.id)||Infinity,d.price));
    if(d.slot){if(!state.equipment.story.items.some(i=>i.name===d.name&&i.slot===d.slot))state.equipment.story.items.push({id:'town-shop-'+d.id,slot:d.slot,name:d.name,...(d.weaponType?{weaponType:d.weaponType}:{})});}
    else state.items[d.id]=1;
   }
  }
 }
 saves.set(key,JSON.stringify(state));
 for(const entry of [null,'weapon','armor'].flatMap(slot=>shop.resaleStock(slot).items)){assert.equal(entry.price,Math.floor(mins.get(entry.id)/2),entry.id);mins.delete(entry.id);}
 assert.equal(mins.size,0,JSON.stringify([...mins]));
 console.log('PASS 吞食六城全部價階：所有常規上架品的回收價為最低正常買價的一半（向下取整）');
}
{
 const saves=new Map(),key='swallow-xuchang-shop-test',profileKey='sgk-swallow-interface-preview-v1';
 saves.set(key,JSON.stringify({coins:1000,items:{questLetter:1},equipment:{story:{items:[],loadouts:{}}},progress:{keep:true}}));
 const profile={storyFaction:'蜀',storyEvents:{dongCoalition:{registered:true},xuduPlum:{phase:'departed'}}};
 saves.set(profileKey,JSON.stringify(profile));
 const c={SWALLOW_CAMPAIGN:true,crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v)},FiveVFiveGame:{key,read:()=>JSON.parse(saves.get(key))}};
 c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','武將裝備.js','城鎮道具店.js','variants/five-v-five/青梅聞雷劇情.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 const shop=c.TownItemShop,read=()=>JSON.parse(saves.get(key));
 assert.equal(shop.supplyState().chapter,4);
 const types=Array.from(shop.equipmentCatalogue('許昌','weapon'),d=>d.weaponType);
 assert.deepEqual(types,['sword','lance','halberd','bow','fan','staff']);
 assert.equal(new Set(types).size,6);
 assert.equal(new Set([...types,...shop.equipmentCatalogue('徐州','weapon').map(d=>d.weaponType)]).size,9);
 assert(shop.equipmentCatalogue('許都','weapon').every(d=>d.price===420));
 assert.deepEqual(Array.from(shop.equipmentCatalogue('xuchang','armor'),d=>[d.name,d.price]),[['硬皮甲',400],['鐵甲',400],['雲紋袍',400]]);
 assert.equal(shop.stock('許昌').items.find(d=>d.id==='redHeartPill').price,30);
 assert(!shop.catalogue('徐州').some(d=>d.id==='redHeartPill'));
 assert.equal(shop.shopTier('徐州'),2);assert.equal(shop.shopTier('陳留'),2);
 assert.equal(shop.dropStock('許昌',20).city,null);
 assert.equal(shop.dropStock('許昌',20).equipment.length,0);
 assert(!shop.dropStock('許昌',20).items.some(d=>d.id==='redHeartPill'));
 shop.buy('xuchang','redHeartPill',1);assert.equal(read().coins,970);assert.equal(read().items.redHeartPill,1);
 const pill=shop.resaleStock(null).items.find(d=>d.id==='redHeartPill');
 assert.equal(shop.sell(null,'redHeartPill',1,pill).earnings,5);assert.equal(read().coins,975);
 assert.equal(read().items.questLetter,1);assert.equal(saves.get(profileKey),JSON.stringify(profile));

 let eligible=true,opened=null,to=null;
 c.XiapiGateUI={chapterCompleted:()=>eligible};
 c.SharedInteriorScenes=[['武器店','鐵匠'],['防具店','甲匠'],['道具店','雜貨掌櫃']].map(([id,npc])=>({id,npc,image:id+'.webp',npcX:51,npcY:25,exitX:50,exitY:91}));
 c.XuduPlumUI.install({go:n=>{to=n;},shopTalk:(id,city,npc)=>{opened=[id,city,npc];}});
 const town=c.XuduPlumUI.scene('許昌城內').points;
 for(const [id,npc] of [['武器店','鐵匠'],['防具店','甲匠'],['道具店','雜貨掌櫃']]){
  const scene='許昌・'+id;
  town.find(([n])=>n===id)[3]();assert.equal(to,scene);
  const points=c.XuduPlumUI.scene(scene).points;
  points.find(([n])=>n===npc)[3]();assert.deepEqual(opened,[id,'xuchang',npc]);
  points.find(([n])=>n==='回許昌城內')[3]();assert.equal(to,'許昌城內');
  assert(!c.XuduPlumUI.scene('赴許都驛路').points.some(([n])=>n===id));
  assert(!c.XuduPlumUI.scene('許都官署門前').points.some(([n])=>n===id));
 }
 eligible=false;assert.equal(c.XuduPlumUI.scene('許昌・武器店'),null);
 c.SWALLOW_CAMPAIGN=false;assert.equal(shop.shopTier('許昌'),null);
 assert(!shop.catalogue('許昌').some(d=>d.id==='redHeartPill'));
 assert.equal(c.XuduPlumUI.scene('許昌城內'),null);
 console.log('PASS 許昌三間零售店：原場景來回與對話代理、地方價格與實買賣；其餘城池、掉落、道路及走防保持不變');
}

// Newly reachable peripheral towns use the same shops and progression.
require('./test-peripheral-towns.cjs');

// Xicheng is a real accessible Chapter 20 service town.
require('./test-empty-city-shops.cjs');

// 北海解圍新增主線入城入口；同城零售仍由上述25城實買測試核對。
require("./test-beihai-classic.cjs");
require('./test-xinye-shops.cjs');
// Five passes is an early-story visit, never the later unification retail gate.
{
 const db=new Map(),pk='sgk-swallow-interface-preview-v1',gk='five-passes-shop';const D=require('../variants/five-v-five/五關經典資料.js');
 const profile={storyFaction:'蜀',storyEvents:{xuzhouSplit:{routed:true,fivePassesVersion:1},shopSupply:{蜀:{chapter:8}},fivePasses:{version:1,receipts:D.steps.slice(0,8).map(d=>d.id),wins:{east:'e',luo:'l'}}}};
 db.set(pk,JSON.stringify(profile));db.set(gk,JSON.stringify({coins:99999,items:{questLetter:1},equipment:{story:{items:[],loadouts:{}}}}));const c={SWALLOW_CAMPAIGN:true,XuzhouSplitUI:{completed:()=>true},crypto:require('crypto').webcrypto,localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},FiveVFiveGame:{key:gk,read:()=>JSON.parse(db.get(gk))}};c.window=c;vm.createContext(c);for(const f of ['共用錢包.js','武將裝備.js','variants/five-v-five/五關經典資料.js','variants/five-v-five/五關經典劇情.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);vm.runInContext(require('./city-interior-supply.cjs')(fs.readFileSync('城鎮道具店.js','utf8')),c);
 const shop=c.TownItemShop,city='fivePassesLuoyang',weapons=shop.equipmentCatalogue(city,'weapon');assert.equal(weapons.length,9);assert.equal(new Set(weapons.map(d=>d.weaponType)).size,9);assert.equal(shop.shopTier(city),3);assert.equal(shop.equipmentCatalogue(city,'armor').length,3);assert.equal(shop.horseStock(city)[0].name,'良馬');for(const id of ['revivalPill','antidotePowder','redHeartPill','spiritPill'])assert(shop.catalogue(city).some(d=>d.id===id));
 const before=c.FiveVFiveGame.read();shop.buyEquipment(city,'weapon',weapons[0].id);shop.buy(city,'antidotePowder',1);const after=c.FiveVFiveGame.read();assert.equal(after.coins,before.coins-weapons[0].price-10);assert.equal(after.items.antidotePowder,1);assert.equal(after.items.questLetter,1);const item=after.equipment.story.items[0];after.unlocks={story:{heroes:['劉備']}};c.EquipmentSystem.equip(after,'story','劉備','weapon',item.id);db.set(gk,JSON.stringify(after));assert.equal(c.EquipmentSystem.equipped(c.FiveVFiveGame.read(),'story','劉備','weapon').id,item.id);
 profile.storyEvents.fivePasses.receipts=[];db.set(pk,JSON.stringify(profile));assert.equal(shop.shopTier(city),null);c.SWALLOW_CAMPAIGN=false;assert.equal(shop.shopTier(city),null);console.log('PASS five-passes Luoyang: true passage gate, chapter-8 ordinary stock, nine weapons, armor, recovery, horse, purchase/equip persistence and Defense isolation');
}

require('./test-ganlu-shops.cjs');
