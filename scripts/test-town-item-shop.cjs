const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const swallow of [false,true]){
 const saves=new Map(),key=swallow?'swallow-test':'three-kingdoms-interface-preview-v1';let fail=false;
 const initial=swallow?{coins:1000,items:{antidotePowder:2},progress:{keep:true}}:{rewards:{wallet:{coins:1000,diamonds:7}},storyItems:{antidotePowder:2},storyEvents:{keep:true}};
 saves.set(key,JSON.stringify(initial));
 const c={SWALLOW_CAMPAIGN:swallow,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');saves.set(k,v);}},FiveVFiveGame:{key,read:()=>JSON.parse(saves.get(key))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 for(const city of ['xuzhou','changshe','guangzong','wancheng','xiaquyang','chenliu','future-town'])assert.equal(c.TownItemShop.catalogue(city).length,3);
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
 setEvents({yellowOpening:{completed:true},hanCampaign:{departed:true},wancheng:{won:true}});assert.equal(shop.shopTier('xuzhou'),2);assert.equal(shop.horseStock('wancheng').length,0);assert.equal(shop.horseStock('changshe')[0].name,'驛馬');
 setEvents({grainRoute:{armyFormed:true},wancheng:{completed:true},threeZhang:{reported:true,chapterCompleted:true}});assert.equal(shop.shopTier('wancheng'),3);for(const city of ['wancheng','guangzong','xiaquyang','chenliu'])assert.equal(shop.horseStock(city)[0].name,'良馬');shop.buy('wancheng','mount:良馬',1);
 for(const city of ['xuzhou','changshe','wancheng','guangzong','xiaquyang','chenliu','future-town']){assert(shop.horseStock(city).length<=1);for(const slot of ['weapon','armor'])for(const d of shop.equipmentCatalogue(city,slot)){assert(E.effects(d));assert(E.effectText(d));}}
 shop.buyEquipment('xuzhou','weapon','weapon:短劍');shop.buyEquipment('xuzhou','weapon','weapon:短劍');shop.buyEquipment('xuzhou','armor','armor:布衣');let state=JSON.parse(saves.get(key)),bag=state.equipment.story.items;assert.equal(bag.length,5);assert.equal(new Set(bag.map(i=>i.id)).size,5);assert.equal(shop.stock('xuzhou').items.find(d=>d.name==='驛馬').count,1);assert.equal(shop.stock('xuzhou').coins,4260);
 state.unlocks={story:{heroes:['劉備']}};E.equip(state,'story','劉備','weapon',bag.find(i=>i.name==='短劍').id);E.equip(state,'story','劉備','armor',bag.find(i=>i.name==='布衣').id);E.equip(state,'story','劉備','mount',bag.find(i=>i.name==='良馬').id);assert.equal(E.effects(E.equipped(state,'story','劉備','mount')).haste,.05);
 const before=saves.get(key);for(const [slot,id]of [['weapon','weapon:倚天劍'],['armor','armor:真龍鱗鎧'],['weapon','weapon:鐵劍']])assert.throws(()=>shop.buyEquipment('xuzhou',slot,id));assert.throws(()=>shop.buy('xuzhou','mount:赤兔馬',1));assert.throws(()=>shop.buyEquipment('xuzhou','weapon','weapon:短劍',99));assert.equal(saves.get(key),before);fail=true;assert.throws(()=>shop.buyEquipment('xuzhou','weapon','weapon:短劍'));assert.equal(saves.get(key),before);fail=false;
 setEvents({});assert.throws(()=>shop.buy('xuzhou','mount:驛馬',1));if(swallow){state=JSON.parse(saves.get(key));state.battle={};saves.set(key,JSON.stringify(state));assert.throws(()=>shop.buyEquipment('xuzhou','armor','armor:布衣'));}else assert.equal(JSON.parse(saves.get(key)).rewards.wallet.diamonds,9);
}
console.log('PASS story-gated one-horse stock, weapon/armor tiers, real equipment/equipping, exact wallet costs, unique items, no rare/locked purchases and atomic saves in both games');
