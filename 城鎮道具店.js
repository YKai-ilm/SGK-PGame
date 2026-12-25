'use strict';
window.TownItemShop=(()=>{
 const basic=[
  {id:'revivalPill',name:'復活丹',price:100},
  {id:'antidotePowder',name:'解毒散',price:20},
  {id:'protectionSmoke',name:'護身煙',price:60}
 ];
 // 城鎮追加商品置於此處；共通商品不必逐城複製。
 const townExtras={};
 // 吞食 8-1 許昌的零售貨架，與全局供貨階段與野外掉落分開。
 const xuchangRetail={
  tier:3,
  weapons:['sword','lance','halberd','bow','fan','staff'],
  goods:[{id:'redHeartPill',name:'赤心丹',price:30}]
 };
 const swallowPrices={revivalPill:60,antidotePowder:10,protectionSmoke:30};
 const strategyProducts=[
  {id:'spiritPill',name:'回神丹',price:40,chapter:1},
  {id:'fieldTent',name:'野外帳篷',price:350,chapter:1},
  {id:'focusPill',name:'凝神丹',price:150,chapter:3},
  {id:'greaterSpiritPill',name:'還神丹',price:400,chapter:4}
 ];
 const catalogue=(city,retail=true)=>[...basic.map(d=>({...d,price:swallow()?swallowPrices[d.id]:d.price})),...(swallow()?strategyStock():[]),...(townExtras[city]||[]),...(retail?(window.PeripheralTownServices?.retail(city)||localRetail(city))?.goods||[]:[]),...horseStock(city)];
 const swallow=()=>!!window.SWALLOW_CAMPAIGN;
 const cityNames={徐州:'xuzhou',長社:'changshe',宛城:'wancheng',廣宗:'guangzong',下曲陽:'xiaquyang',陳留:'chenliu'};
 const cityId=city=>cityNames[city]||city;
 const localRetail=city=>swallow()&&['許昌','許都','xuchang'].includes(city)?xuchangRetail:null;
 const profile=()=>JSON.parse(localStorage.getItem((swallow()?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1')||'{}');
 const story=()=>profile().storyEvents||{};
 const faction=()=>profile().storyFaction||profile().faction||'蜀';
 function strategyStock(){const chapter=supplyState().chapter;return strategyProducts.filter(d=>chapter>=d.chapter).map(({chapter:_,...d})=>d);}
 function horseStock(city){if(faction()!=='蜀')return [];const peripheral=window.PeripheralTownServices?.retail(city);if(peripheral)return peripheral.horse?[{id:'mount:'+peripheral.horse,name:peripheral.horse,slot:'mount',price:mountPrices[peripheral.horse]}]:[];city=cityId(city);const e=story(),h=e.hanCampaign||{},z=e.threeZhang||{},formed=e.grainRoute?.armyFormed||e.yellowOpening?.completed;let name=null;
  if(city==='xuzhou'&&formed||city==='changshe'&&(h.dispatched||h.departed||h.completed))name='驛馬';
  if(city==='wancheng'&&e.wancheng?.completed||city==='guangzong'&&z.reported||['xiaquyang','chenliu'].includes(city)&&z.chapterCompleted)name='良馬';
  return name?[{id:'mount:'+name,name,slot:'mount',price:mountPrices[name]}]:[];
 }
 // 同章依城市分工供貨；每類只列當期一款，不累積前階商品。
 const weaponTypes=['sword','blade','spear','lance','halberd','axe','bow','fan','staff'];
 const cityWeapons={
  xuzhou:['sword','blade','spear','axe'],
  changshe:['lance','halberd','bow','fan','staff'],
  wancheng:['blade','sword','lance','fan'],
  guangzong:['spear','halberd','axe','bow','staff'],
  xiaquyang:['spear','lance','halberd','fan','staff'],
  chenliu:['sword','blade','axe','bow','fan']
 };
 const weaponRows=[
  ['新兵木劍','新兵短木刀','新兵木槍','木柄矛','新兵木戟','新兵木斧','新兵木弓','新兵竹扇','新兵木杖'],
  ['短劍','環首刀','長槍','鐵矛','長戟','斧頭','獵弓','羽扇','竹節杖'],
  ['青銅劍','青銅刀','青銅槍','精鋼矛','青銅戟','青銅斧','青銅弓','白羽扇','銅飾杖'],
  ['鐵劍','鐵刀','鐵槍','長刃矛','鐵戟','鐵斧','鐵弓','鶴羽扇','鐵芯杖']
 ];
 const armorRows=[['布衣','布袍'],['厚布衣','厚布袍'],['皮甲','銅甲','青紋袍'],['硬皮甲','鐵甲','雲紋袍']];
 // 後續劇情使用獨立陣營供貨章節；尚未接入的章節不靠敵人等級、所在城市或蜀線旗標猜測。
 function supplyState(){const p=profile(),e=p.storyEvents||{},f=p.storyFaction||p.faction||'蜀',authored=e.shopSupply?.[f]||{},chapter=Number.isInteger(authored.chapter)&&authored.chapter>=1&&authored.chapter<=20?authored.chapter:1;
  const h=f==='蜀'?e.hanCampaign||{}:{},d=f==='蜀'?e.dongCoalition||{}:{},z=f==='蜀'?e.threeZhang||{}:{};
  const late=!!(d.ordered||d.registered||d.introduced||d.briefed||d.completed),campaignChapter=Math.max(chapter,late?4:f==='蜀'&&(e.yellowOpening?.completed||h.departed||h.dispatched||h.completed||e.wancheng?.ordered||e.wancheng?.completed||z.ordered||z.reported||z.chapterCompleted)?3:1);
  const formed=f==='蜀'&&!!(e.grainRoute?.armyFormed||e.yellowOpening?.completed)||campaignChapter>=3;
  // 大地圖抵達不等於進城；長社軍令解鎖進城後，兩城合計完整九類。
  const distributed=campaignChapter>=4||!!(h.dispatched||h.completed||e.wancheng&&f==='蜀'&&(e.wancheng.ordered||e.wancheng.completed)||z.ordered||z.chapterCompleted)||Array.isArray(authored.openCities)&&authored.openCities.includes('changshe');
  return {faction:f,chapter:campaignChapter,formed,distributed};
 }
 function shopTier(city){const retail=window.PeripheralTownServices?.retail(city)||localRetail(city);if(retail)return retail.tier;if(!cityWeapons[cityId(city)])return null;const state=supplyState();return state.chapter>=7?3:state.chapter>=4?2:state.formed?1:0;}
 function equipmentCatalogue(city,slot){if(!['weapon','armor'].includes(slot))throw Error('商店類別無效。');const E=window.EquipmentSystem;if(!E)throw Error('裝備資料尚未載入。');city=cityId(city);const tier=shopTier(city);if(tier===null)return [];
  const state=supplyState(),types=window.PeripheralTownServices?.retail(city)?.weapons||localRetail(city)?.weapons||(city==='xuzhou'&&!state.distributed?weaponTypes:cityWeapons[city]),names=slot==='weapon'?weaponRows[tier].filter((_,i)=>types.includes(weaponTypes[i])):armorRows[tier],catalog=slot==='weapon'?E.weaponCatalog:E.armorCatalog;
  return names.map(name=>{const d=catalog.find(d=>d.name===name);if(!d)throw Error('缺少裝備資料：'+name);return {id:slot+':'+name,name,slot,price:(slot==='weapon'?weaponPrices:armorPrices)[tier],...(slot==='weapon'?{weaponType:d.type}:{})};});
 }
 // Drop candidates share the actual current shop catalogue; no independent equipment list.
 function dropStock(place,level=1){const city=cityId(place),known=!!cityWeapons[city],goods=catalogue(city,false),tier=known?shopTier(city):null,minimum=[1,3,8,12];return {city:known?city:null,items:goods.filter(d=>!d.slot).map(d=>({...d})),equipment:known&&level>=minimum[tier]?[...equipmentCatalogue(city,'weapon'),...equipmentCatalogue(city,'armor')]:[],mounts:known&&level>=4?goods.filter(d=>d.slot==='mount'):[]};}
 function inventory(a){a.state.equipment??={};a.state.equipment.story??={items:[],loadouts:{}};return a.state.equipment.story.items??=[];}
 const productCount=(a,d)=>d.slot?inventory(a).filter(i=>i.name===d.name&&i.slot===d.slot).length:a.items[d.id]||0;
 function productDescription(d){if(!d.slot)return description(d.id);return EquipmentSystem.typeText(d)+'；'+EquipmentSystem.effectText(d)+(d.slot==='mount'?(swallow()?'。吞食為出手速度加成，不縮短大地圖移動時間。':'。攻速加成，不縮短大地圖移動時間。'):'')+'。購買後收入背包，可選擇武將裝備。';}
 function description(id){
  if(swallow()&&id==='redHeartPill')return FiveVFiveGame.items[id].description;
  if(swallow()&&['spiritPill','focusPill','greaterSpiritPill'].includes(id))return '恢復隊伍'+({spiritPill:8,focusPill:20,greaterSpiritPill:50}[id])+'點計策值；戰鬥中占用一次行動，最多恢復至上限。';
  if(swallow()&&id==='fieldTent')return '非戰鬥時補滿上陣與軍師、糧官中存活武將的生命及隊伍計策值；不復活。';
  if(id==='protectionSmoke')return swallow()?'戰鬥中使用，100%撤退、不扣生命；劇情或背水陣禁止撤退時不可用。':'戰鬥中使當時場上的存活友軍免受傷害3秒；不保護城門。';
  if(id==='antidotePowder')return swallow()?'解除單名存活武將的毒傷。':'解除場上存活友軍的中毒。';
  return swallow()?'復活一名死亡武將，恢復50%生命。':'隨機復活本場一名已陣亡我方武將，以50%生命回到招募區；需有空格，劇情援軍不列入。';
 }
 function account(sync=true){
  if(swallow()){if(sync)window.SwallowCampaign?.syncParty();const s=FiveVFiveGame.read();if(s.battle)throw Error('請先結束戰鬥再交易。');return {state:s,key:FiveVFiveGame.key,wallet:s,items:s.items??={}};}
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

 // 只讀目前編隊及穿戴，不把整個收藏庫或待命武將當成購買需求。
 function weaponFit(item,state=account(false).state){
  const E=window.EquipmentSystem;if(item?.slot!=='weapon'||!E)return {compatible:0,improved:0};
  const p=swallow()?profile():state,playerName=p.playerOfficer?.name;
  const names=swallow()?[...(state.party||[]).map(u=>u.name),state.support?.strategist,state.support?.quartermaster]:(state.teams?.['story:'+(p.storyFaction||p.faction||'蜀')]?.slots||[]);
  const owned=swallow()?null:new Set(p.unlocks?.story?.heroes||[]);
  let compatible=0,improved=0;for(const name of new Set(names.filter(n=>typeof n==='string'&&n))){
   if(owned&&!owned.has(name)&&name!==playerName)continue;
   if(name!==playerName&&!E.compatible(item,name,'weapon'))continue;
   compatible++;const current=E.equipped(state,'story',name,'weapon');if(E.compare(item,current,name).delta>0)improved++;
  }
  return {compatible,improved};
 }
 function weaponFitText(item,state){if(item?.slot!=='weapon')return '';const n=weaponFit(item,state);return '可裝備武將：'+n.compatible+'人，戰力可提高：'+n.improved+'人';}
 const weaponFitHint='依目前編隊計算，包含軍師與糧官；戰力與各人目前穿戴的武器比較。';

 // 只收購常見補給，以及城鎮購買或地區戰利品的普通裝備。
 // 劇情道具、贈禮、主檔匯入的裝備和武將身上的裝備不列入。
 const resaleSupplies={
  ...Object.fromEntries(basic.map(({id,name})=>[id,[name,swallowPrices[id]]])),
  ...Object.fromEntries(strategyProducts.map(({id,name,price})=>[id,[name,price]])),
  redHeartPill:['赤心丹',10],bronzePill:['銅仙丹',20],clearSpring:['清泉',20],spiritSpring:['靈泉',60]
 };
 const weaponPrices=[60,100,220,420],armorPrices=[60,120,240,400],mountPrices={驛馬:180,良馬:300};
 const sellButton=(slot,menu,back)=>swallow()?[['出售物品',()=>openSell(slot,menu,back)]]:[];
 function resales(a,slot){
  const pack=a.state.equipment?.story??{},imported=new Set((profile().equipment?.story?.items||[]).map(item=>item.id)),offered=new Map();
  if(!slot)for(const [id,[name,price]] of Object.entries(resaleSupplies)){
   const count=a.items[id];if(Number.isSafeInteger(count)&&count>0)offered.set(id,{id,name,count,price:Math.floor(price/2),instanceIds:null});
  }
  const counts=new Map();for(const item of pack.items||[])counts.set(item.id,(counts.get(item.id)||0)+1);
  for(const item of pack.items||[]){
   if(item.slot!==(slot||'mount')||typeof item.id!=='string'||!(/^(town-shop-|regional-drop-)/).test(item.id)||counts.get(item.id)!==1||imported.has(item.id)||EquipmentSystem.owner(a.state,'story',item.id)||item.effect||item.questItem||item.bound||item.locked)continue;
   const price=slot==='weapon'?weaponPrices[weaponRows.findIndex(row=>row.includes(item.name))]:
    slot==='armor'?armorPrices[armorRows.findIndex(row=>row.includes(item.name))]:Object.hasOwn(mountPrices,item.name)?mountPrices[item.name]:null;
   if(!price)continue;
   const id=item.slot+':'+item.name,entry=offered.get(id)||{id,name:item.name,count:0,price:Math.floor(price/2),instanceIds:[]};
   entry.count++;entry.instanceIds.push(item.id);offered.set(id,entry);
  }
  return offered;
 }
 function resaleStock(slot){
  if(!swallow()||![null,'weapon','armor'].includes(slot))throw Error('商店類別無效。');
  const a=account();return {coins:a.wallet.coins,items:[...resales(a,slot).values()]};
 }
 function sell(slot,id,quantity,quote){
  if(!swallow()||![null,'weapon','armor'].includes(slot)||!Number.isSafeInteger(quantity)||quantity<1||quantity>99)throw Error('請選擇1至99件可出售物品。');
  // 不在成交時寫入同步狀態；庫存與回款只用一次存檔提交。
  const a=account(false),d=resales(a,slot).get(id),recheck='背包內容已變動，請重新選擇出售物品。';
  if(!d||!quote||d.count!==quote.count||d.price!==quote.price||Array.isArray(d.instanceIds)!==Array.isArray(quote.instanceIds)||d.count<quantity)throw Error(recheck);
  if(d.instanceIds&&d.instanceIds.some((idValue,i)=>idValue!==quote.instanceIds[i]))throw Error(recheck);
  const earnings=d.price*quantity;
  if(!Number.isSafeInteger(a.wallet.coins)||a.wallet.coins<0||!Number.isSafeInteger(a.wallet.coins+earnings))throw Error('金幣數量無效，尚未出售。');
  if(d.instanceIds){const selling=new Set(d.instanceIds.slice(0,quantity));a.state.equipment.story.items=a.state.equipment.story.items.filter(item=>!selling.has(item.id));}
  else if(d.count===quantity)delete a.items[id];
  else a.items[id]=d.count-quantity;
  a.wallet.coins+=earnings;localStorage.setItem(a.key,JSON.stringify(a.state));return {name:d.name,quantity,earnings};
 }
 function openSell(slot,menu,back,message=''){
  const s=resaleStock(slot),title=slot==='weapon'?'武器店':slot==='armor'?'防具店':'道具店',policy='只收購一般物品；劇情道具、特殊裝備與穿戴中的裝備不收購。';
  const state=account(false).state,advice=d=>weaponFitText(state.equipment?.story?.items?.find(item=>d.instanceIds?.includes(item.id)),state);
  menu(title+'・出售物品',(message?message+'\n':'')+'持有金幣：'+s.coins+'\n'+(s.items.length?'':'沒有可出售的物品。\n')+policy+(slot==='weapon'?'\n'+weaponFitHint:''),s.items.map(d=>[d.name+'　收購 '+d.price+' 金幣／件　可售 '+d.count+(slot==='weapon'?'\n'+advice(d):''),()=>choose(d)]).concat([['返回'+title,back]]));
  function choose(d){
   const quantities=[...new Set([1,5,10,Math.min(d.count,99)].filter(n=>n<=d.count))].sort((a,b)=>a-b);
   let settled=false;
   menu(d.name,'可售 '+d.count+' 件；收購價每件 '+d.price+' 金幣。'+(slot==='weapon'?'\n'+advice(d)+'\n'+weaponFitHint:''),quantities.map(n=>['確認出售 '+n+' 件（+'+n*d.price+' 金幣）',()=>{
    if(settled)return;settled=true;
    let message;
    try{const r=sell(slot,d.id,n,d);message='已出售 '+r.name+' ×'+r.quantity+'，收到 '+r.earnings+' 金幣。';}catch(e){message=e.message;}
    openSell(slot,menu,back,message);
   }]).concat([['取消並返回出售清單',()=>openSell(slot,menu,back)]]));
  }
 }
 function openEquipment(city,slot,menu,message='',category=null){const a=account(),all=equipmentCatalogue(city,slot),title=slot==='weapon'?'武器店':'防具店';
  if(slot==='weapon'&&!category){const types=[...new Set(all.map(d=>d.weaponType))];menu(title,(message?message+'\n':'')+'持有金幣：'+a.wallet.coins,types.map(type=>[EquipmentSystem.weaponLabels[type]||type,()=>openEquipment(city,slot,menu,'',type)]).concat(sellButton(slot,menu,()=>openEquipment(city,slot,menu)),[['離開',()=>{}]]));return;}
  const goods=category?all.filter(d=>d.weaponType===category):all;
  menu(title,(message?message+'\n':'')+'持有金幣：'+a.wallet.coins+(slot==='weapon'?'\n'+weaponFitHint:''),goods.map(d=>[d.name+'　'+d.price+'金幣　持有'+productCount(a,d)+(slot==='weapon'?'\n'+weaponFitText(d,a.state):''),()=>choose(d),a.wallet.coins<d.price]).concat(category?[]:sellButton(slot,menu,()=>openEquipment(city,slot,menu)),[[category?'返回武器分類':'離開',()=>{if(category)openEquipment(city,slot,menu);}]]));
  function choose(d){const current=account(),balance=current.wallet.coins;menu(d.name,productDescription(d)+'\n單價 '+d.price+' 金幣；持有金幣 '+balance+'。'+(slot==='weapon'?'\n'+weaponFitText(d,current.state)+'\n'+weaponFitHint:''),[[ '購買1件（'+d.price+'金幣）',()=>{try{const r=buyEquipment(city,slot,d.id);openEquipment(city,slot,menu,'已購買'+r.name+'，花費'+r.cost+'金幣。',category);}catch(e){openEquipment(city,slot,menu,e.message,category);}},balance<d.price],['返回'+title,()=>openEquipment(city,slot,menu,'',category)]]);}
 }
 function open(city,menu,message=''){
  const s=stock(city);
  menu('道具店',`${message?message+'\n':''}持有金幣：${s.coins}`,s.items.map(d=>[`${d.name}　${d.price}金幣／個　持有${d.count}`,()=>choose(d),s.coins<d.price]).concat(sellButton(null,menu,()=>open(city,menu)),[['離開',()=>{}]]));
  function choose(d){const current=stock(city);menu(d.name,`${productDescription(d)}\n單價 ${d.price} 金幣；持有金幣 ${current.coins}。`,[...(d.slot?[1]:[1,5,10]).map(n=>[`購買${n}個（${n*d.price}金幣）`,()=>{try{const r=buy(city,d.id,n);open(city,menu,`已購買${r.name}×${r.quantity}，花費${r.cost}金幣。`);}catch(e){open(city,menu,e.message);}},current.coins<d.price*n]),['返回道具店',()=>open(city,menu)]]);}
 }
 return {dropStock,basic,catalogue,stock,buy,open,horseStock,shopTier,supplyState,cityWeapons,equipmentCatalogue,buyEquipment,openEquipment,resaleStock,sell,weaponFit};
})();
