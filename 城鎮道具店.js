'use strict';
window.TownItemShop=(()=>{
 const basic=[
  {id:'revivalPill',name:'復活丹',price:100},
  {id:'antidotePowder',name:'解毒散',price:20},
  {id:'protectionSmoke',name:'護身煙',price:60}
 ];
 // 城鎮追加商品置於此處；共通商品不必逐城複製。
 const townExtras={};
 const swallowPrices={revivalPill:60,antidotePowder:10,protectionSmoke:30};
 const catalogue=city=>[...basic.map(d=>({...d,price:swallow()?swallowPrices[d.id]:d.price})),...(townExtras[city]||[]),...horseStock(city)];
 const swallow=()=>!!window.SWALLOW_CAMPAIGN;
 const cityNames={徐州:'xuzhou',長社:'changshe',宛城:'wancheng',廣宗:'guangzong',下曲陽:'xiaquyang',陳留:'chenliu'};
 const cityId=city=>cityNames[city]||city;
 const story=()=>JSON.parse(localStorage.getItem((swallow()?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1')||'{}').storyEvents||{};
 function horseStock(city){city=cityId(city);const e=story(),h=e.hanCampaign||{},z=e.threeZhang||{},formed=e.grainRoute?.armyFormed||e.yellowOpening?.completed;let name=null;
  if(city==='xuzhou'&&formed||city==='changshe'&&(h.dispatched||h.departed||h.completed))name='驛馬';
  if(city==='wancheng'&&e.wancheng?.completed||city==='guangzong'&&z.reported||['xiaquyang','chenliu'].includes(city)&&z.chapterCompleted)name='良馬';
  return name?[{id:'mount:'+name,name,slot:'mount',price:name==='驛馬'?180:300}]:[];
 }
 const weaponRows=[['新兵木劍','新兵短木刀','新兵木槍','木柄矛','新兵木戟','新兵木斧','新兵木弓','新兵竹扇','新兵木杖'],['短劍','環首刀','長槍','鐵矛','長戟','斧頭','獵弓','羽扇','竹節杖'],['青銅劍','青銅刀','青銅槍','精鋼矛','青銅戟','青銅斧','青銅弓','白羽扇','銅飾杖'],['鐵劍','鐵刀','鐵槍','長刃矛','鐵戟','鐵斧','鐵弓','鶴羽扇','鐵芯杖']];
 const armorRows=[['布衣','布袍'],['厚布衣','厚布袍'],['皮甲','銅甲','青紋袍'],['硬皮甲','鐵甲','雲紋袍']];
 function shopTier(city){const e=story();city=cityId(city);if(city==='xuzhou')return e.yellowOpening?.completed?2:e.grainRoute?.armyFormed?1:0;if(city==='wancheng')return e.wancheng?.completed?3:2;return ({changshe:2,guangzong:2,xiaquyang:3,chenliu:3})[city]??0;}
 function equipmentCatalogue(city,slot){if(!['weapon','armor'].includes(slot))throw Error('商店類別無效。');const E=window.EquipmentSystem;if(!E)throw Error('裝備資料尚未載入。');const rows=slot==='weapon'?weaponRows:armorRows,catalog=slot==='weapon'?E.weaponCatalog:E.armorCatalog;
  return rows.slice(0,shopTier(city)+1).flatMap((names,tier)=>names.map(name=>{const d=catalog.find(d=>d.name===name);if(!d)throw Error('缺少裝備資料：'+name);return {id:slot+':'+name,name,slot,price:(slot==='weapon'?[60,100,220,420]:[60,120,240,400])[tier],...(slot==='weapon'?{weaponType:d.type}:{})};}));
 }
 function inventory(a){a.state.equipment??={};a.state.equipment.story??={items:[],loadouts:{}};return a.state.equipment.story.items??=[];}
 const productCount=(a,d)=>d.slot?inventory(a).filter(i=>i.name===d.name&&i.slot===d.slot).length:a.items[d.id]||0;
 function productDescription(d){if(!d.slot)return description(d.id);return EquipmentSystem.typeText(d)+'；'+EquipmentSystem.effectText(d)+(d.slot==='mount'?(swallow()?'。吞食為出手速度加成，不縮短大地圖移動時間。':'。攻速加成，不縮短大地圖移動時間。'):'')+'。購買後收入背包，可選擇武將裝備。';}
 function description(id){
  if(id==='protectionSmoke')return swallow()?'戰鬥中使用，100%撤退、不扣生命；劇情或背水陣禁止撤退時不可用。':'戰鬥中使當時場上的存活友軍免受傷害3秒；不保護城門。';
  if(id==='antidotePowder')return swallow()?'解除單名存活武將的毒傷。':'解除場上存活友軍的中毒。';
  return swallow()?'復活一名死亡武將，恢復50%生命。':'隨機復活本場一名已陣亡我方武將，以50%生命回到招募區；需有空格，劇情援軍不列入。';
 }
 function account(){
  if(swallow()){window.SwallowCampaign?.syncParty();const s=FiveVFiveGame.read();if(s.battle)throw Error('請先結束戰鬥再購買。');return {state:s,key:FiveVFiveGame.key,wallet:s,items:s.items??={}};}
  const key='three-kingdoms-interface-preview-v1',s=JSON.parse(localStorage.getItem(key)||'{}');
  return {state:s,key,wallet:SharedWallet.init(s),items:s.storyItems??={}};
 }
 function stock(city){const a=account();return {coins:a.wallet.coins,items:catalogue(city).map(d=>({...d,count:productCount(a,d)}))};}
 function purchase(city,id,quantity,slot=null){
  const d=(slot?equipmentCatalogue(city,slot):catalogue(city)).find(d=>d.id===id);
  if(!d||!Number.isSafeInteger(quantity)||quantity<1||quantity>99)throw Error('請選擇1至99個商品。');
  const a=account(),cost=d.price*quantity,n=productCount(a,d);
  if(!Number.isSafeInteger(a.wallet.coins)||a.wallet.coins<cost)throw Error('金幣不足。');
  if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(n+quantity))throw Error('道具數量無效。');
  if(d.slot){const bag=inventory(a);for(let i=0;i<quantity;i++)bag.push({id:'town-shop-'+crypto.randomUUID(),name:d.name,slot:d.slot,...(d.weaponType?{weaponType:d.weaponType}:{})});}else a.items[id]=n+quantity;
  a.wallet.coins-=cost;localStorage.setItem(a.key,JSON.stringify(a.state));return {name:d.name,quantity,cost};
 }
 function buy(city,id,quantity){return purchase(city,id,quantity);}
 function buyEquipment(city,slot,id,quantity=1){return purchase(city,id,quantity,slot);}
 function openEquipment(city,slot,menu,message='',category=null){const a=account(),all=equipmentCatalogue(city,slot),title=slot==='weapon'?'武器店':'防具店';
  if(slot==='weapon'&&!category){const types=[...new Set(all.map(d=>d.weaponType))];menu(title,(message?message+'\n':'')+'持有金幣：'+a.wallet.coins,types.map(type=>[EquipmentSystem.weaponLabels[type]||type,()=>openEquipment(city,slot,menu,'',type)]).concat([['離開',()=>{}]]));return;}
  const goods=category?all.filter(d=>d.weaponType===category):all;
  menu(title,(message?message+'\n':'')+'持有金幣：'+a.wallet.coins,goods.map(d=>[d.name+'　'+d.price+'金幣　持有'+productCount(a,d),()=>choose(d),a.wallet.coins<d.price]).concat([[category?'返回武器分類':'離開',()=>{if(category)openEquipment(city,slot,menu);}]]));
  function choose(d){const balance=account().wallet.coins;menu(d.name,productDescription(d)+'\n單價 '+d.price+' 金幣；持有金幣 '+balance+'。',[[ '購買1件（'+d.price+'金幣）',()=>{try{const r=buyEquipment(city,slot,d.id);openEquipment(city,slot,menu,'已購買'+r.name+'，花費'+r.cost+'金幣。',category);}catch(e){openEquipment(city,slot,menu,e.message,category);}},balance<d.price],['返回'+title,()=>openEquipment(city,slot,menu,'',category)]]);}
 }
 function open(city,menu,message=''){
  const s=stock(city);
  menu('道具店',`${message?message+'\n':''}持有金幣：${s.coins}`,s.items.map(d=>[`${d.name}　${d.price}金幣／個　持有${d.count}`,()=>choose(d),s.coins<d.price]).concat([['離開',()=>{}]]));
  function choose(d){const current=stock(city);menu(d.name,`${productDescription(d)}\n單價 ${d.price} 金幣；持有金幣 ${current.coins}。`,[...(d.slot?[1]:[1,5,10]).map(n=>[`購買${n}個（${n*d.price}金幣）`,()=>{try{const r=buy(city,d.id,n);open(city,menu,`已購買${r.name}×${r.quantity}，花費${r.cost}金幣。`);}catch(e){open(city,menu,e.message);}},current.coins<d.price*n]),['返回道具店',()=>open(city,menu)]]);}
 }
 return {basic,catalogue,stock,buy,open,horseStock,shopTier,equipmentCatalogue,buyEquipment,openEquipment};
})();
