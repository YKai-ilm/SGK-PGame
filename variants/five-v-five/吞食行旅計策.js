'use strict';
window.SwallowField=(()=>{
 const g=FiveVFiveGame;let dialog;
 function arrive(){const s=g.read();if(g.worldCurrent(s)==='桃源村'){const key='sgk-swallow-taoyuan-dialogue-v1',story=JSON.parse(localStorage.getItem(key)||'{}');if(!story.active)story.scene='village';localStorage.setItem(key,JSON.stringify(story));location.href='桃園起兵.html';}else if(g.worldCurrent(s)==='下曲陽'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang?.quyangOrdered)location.href='漢軍會師.html?town='+encodeURIComponent('下曲陽');else if(g.worldCurrent(s)==='廣宗'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang?.ordered)location.href='漢軍會師.html?town='+encodeURIComponent('廣宗');else if(g.worldCurrent(s)==='宛城'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.wancheng?.shown)location.href='漢軍會師.html?town='+encodeURIComponent('宛城');else if(g.worldCurrent(s)==='長社'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.hanCampaign?.dispatched)location.href='漢軍會師.html?town='+encodeURIComponent('長社');else location.href=g.worldCurrent(s)==='徐州'?'徐州劇情.html':'三國大地圖.html';}
 function menu(title,description,choices,back){
  if(!dialog){const style=document.createElement('style');style.textContent='#swallowField{box-sizing:border-box;width:min(94vw,480px);max-height:85svh;overflow:auto;border:1px solid #a8b69a;border-radius:12px;padding:18px;background:#fff9e9;color:#294236;font:16px/1.65 system-ui}#swallowField h2{font-size:22px;margin:0}#swallowField header{display:flex;justify-content:space-between;gap:12px}#swallowField button{display:block;box-sizing:border-box;white-space:normal;width:100%;padding:12px;margin:8px 0;background:#fffdf5;border:1px solid #a8b69a;border-radius:8px;color:inherit;font:inherit}#swallowField header button{width:auto;margin:0}#swallowField button:disabled{opacity:.45}#swallowField::backdrop{background:#1c302a88}';document.head.append(style);dialog=document.createElement('dialog');dialog.id='swallowField';dialog.setAttribute('aria-label','行旅計策');document.body.append(dialog);}
  dialog.setAttribute('aria-label',title);dialog.replaceChildren();const header=document.createElement('header'),heading=document.createElement('h2'),close=document.createElement('button');heading.textContent=title;close.textContent='返回';close.onclick=back||(()=>dialog.close());header.append(heading,close);const text=document.createElement('p');text.textContent=description;dialog.append(header,text);
  for(const [label,fn,disabled]of choices){const button=document.createElement('button');button.textContent=label;button.disabled=!!disabled;button.onclick=()=>{try{fn();}catch(e){menu('提示',e.message,[['返回',back||open]],back||open);}};dialog.append(button);}if(!dialog.open)dialog.showModal();
 }
 function records(record){const s=g.read();menu(record?'記錄目前地點':'歸還至記錄地點',record?'目前：'+g.worldCurrent(s)+'。記錄不消耗計策值；點已有記錄的格子即可替換。':'傳送消耗8點計策值，立即抵達；不扣縮地或煙遁次數。',Array.from({length:3},(_,i)=>['第'+(i+1)+'格：'+(s.returnPlaces?.[i]||'尚未記錄')+(!record&&s.returnPlaces?.[i]?' · '+g.regionEnemyLabel(s.returnPlaces[i]):'')+(record?' → 記錄'+g.worldCurrent(s):''),()=>{if(record){g.markReturn(i);records(true);}else{g.useFieldStrategy('return',i);arrive();}},!record&&(!s.returnPlaces?.[i]||s.returnPlaces[i]===g.worldCurrent(s)||s.sp<g.strategies.return.cost)]).concat([['返回歸還選單',returnMenu]]));}
 function returnMenu(){menu('歸還計','三個地點記錄會隨存檔保存。',[['一、記錄目前停留地點',()=>records(true)],['二、傳送至記錄地點',()=>records(false)],['返回行旅計策',open]]);}
 let category='行旅';
 function recoveryTargets(id,caster,message=''){
  const s=g.read(),d=g.strategies[id],busy=!!(s.battle||s.journey||s.active),unavailable=busy||!g.strategyAllowed(s,id)||s.sp<d.cost||!(s.party[caster]?.hp>0);
  menu(d.name+' · '+d.cost+'點',(message?message+'\n':'')+'施放武將：'+s.party[caster].name+'｜計策 '+s.sp+'/'+s.spMax+'。'+(s.sp<d.cost?'計策值不足，請返回選擇其他計策。':'選擇恢復目標，可連續施放。'),s.party.map((u,i)=>[
   u.name+'｜生命 '+u.hp+'/'+u.max,
   ()=>{try{g.useFieldRecovery(id,caster,i);recoveryTargets(id,caster,'已對'+u.name+'使用'+d.name+'。');}catch(e){recoveryTargets(id,caster,e.message);}},
   unavailable||(d.effect==='revive'?u.hp>0:u.hp<=0||u.hp>=u.max)
  ]),()=>open());
 }
 function recoveryCasters(id){
  const s=g.read(),d=g.strategies[id];
  menu(d.name+' · '+d.cost+'點','選擇施放武將；恢復量依該武將的謀攻與輔助力計算。'+(d.all?'本計策會恢復全隊存活武將。':''),s.party.map((u,i)=>[
   u.name+'｜謀攻 '+Math.round(u.magicAttack??u.attack??0)+'・輔助 '+Math.round(u.support||0),
   ()=>{if(d.all){g.useFieldRecovery(id,i);open('已使用'+d.name+'恢復全隊。');}else recoveryTargets(id,i);},u.hp<=0
  ]),()=>open());
 }
 function open(message){
  window.SwallowCampaign?.syncParty?.();
  const s=g.read(),f=s.fieldEffects||{},busy=!!(s.battle||s.journey||s.active);
  const choices=Object.entries(g.strategies).filter(([id,d])=>d.category==='恢復'||['return','poison','shrink','smoke'].includes(id)).filter(([,d])=>d.category===category).map(([id,d])=>{
   const recovery=d.category==='恢復',hasTarget=s.party.some(u=>d.effect==='revive'?u.hp<=0:u.hp>0&&u.hp<u.max);
   return [d.name+' · '+d.cost+'點｜'+(id==='revive'?'復活一名死亡武將，恢復25%生命':d.description),()=>{
    if(recovery)recoveryCasters(id);else if(id==='return')returnMenu();else{g.useFieldStrategy(id);open();}
   },busy||!g.strategyAllowed(s,id)||(id!=='return'&&s.sp<d.cost)||(recovery&&(!hasTarget||!s.party.some(u=>u.hp>0)))];
  });
  choices.push(['前往大地圖',()=>{if(s.battle)throw Error('請先結束戰鬥');const story=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'null');if(story?.active)throw Error('請先結束對話');location.href='三國大地圖.html';},!!s.battle]);
  menu('行旅計策',(typeof message==='string'?message+'\n':'')+'目前：'+g.worldCurrent(s)+'｜計策 '+s.sp+'/'+s.spMax+'。縮地剩'+(f.shrink||0)+'次、煙遁剩'+(f.smoke||0)+'次；毒氣防護：'+(f.poison?'生效至下一場戰鬥':'未啟用')+'。',choices);
  const tabs=document.createElement('nav');tabs.setAttribute('aria-label','計策類別');tabs.style.cssText='display:flex;gap:6px';
  for(const name of ['行旅','恢復','輔助']){const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-pressed',String(category===name));button.style.cssText='flex:1;padding:6px 4px;margin:0 0 8px';if(category===name){button.style.background='#345c4a';button.style.color='#fff9e9';}button.onclick=()=>{category=name;open();};tabs.append(button);}
  dialog.querySelector('p').after(tabs);
 }
 function itemTargets(id,message=''){
  const s=g.read(),d=g.items[id],busy=!!(s.battle||s.journey||s.active);
  if(d.team){menu(d.name+' · '+(s.items[id]||0)+'個',(message?message+'\n':'')+d.description+'\n目前計策值：'+s.sp+'/'+s.spMax,[['對隊伍使用',()=>{g.useItem(id);itemTargets(id,'已使用'+d.name+'。');},busy||!(s.items[id]>0)||!g.canUseItem(s,id,null,false)]],openItems);return;}
  menu(d.name+' · '+(s.items[id]||0)+'個',message||'選擇使用道具的武將。',s.party.map((u,i)=>[
   u.name+'｜生命 '+u.hp+'/'+u.max,
   ()=>{const current=g.read();if(current.battle||current.journey||current.active)throw Error('請先結束戰鬥或移動');g.useItem(id,i);itemTargets(id,'已對'+u.name+'使用'+d.name+'。');},
   busy||!(s.items[id]>0)||(d.revive?u.hp>0:u.hp<=0||!!d.heal&&u.hp>=u.max)
  ]),openItems);
 }
 // Scene rewards are read-only: use the same one-time claim keys as the scene events.
 const profile=()=>JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}');
 let itemCategory='恢復';
 const questNames={redOre:'紅色礦石',clearWaterJug:'清水一壺',redGoldOre:'赤金礦',flameOrchid:'赤焰蘭',dewGrass:'寒露草',essenceMushroom:'凝元芝',flameSnakeSkin:'炎蛇皮',flameSnakeGall:'炎蛇膽',suspectedGoldOre:'疑似金石礦？',fineIronOre:'精鐵礦',blackOre:'黑色礦石',waterBucket:'一桶水',foodVoucher:'軍糧兌換卡',damagedLeatherArmor:'破損皮甲',stoneMilk:'萬年石乳',surrenderLetter:'勸降書',letterXPBook120:'字卡經驗書',attributeCardLow:'自由屬性卡（低）',attributeCard:'自由屬性分配卡'};
 function questName(id,p){return id==='blackOre'&&p.storyEvents?.wancheng?.basaltIdentified?'玄武岩':questNames[id]||id;}
 function questDescription(id,p){
  const w=p.storyEvents?.wancheng||{};
  if(id==='blackOre')return w.basaltIdentified?'玄武岩：可交給神匠提煉，是製作高級槍矛的材料之一，也是噬金鼠喜愛的食物。':w.blackOreSourceConfirmed&&w.loot?.deepBlackOre?'這就是最深處的礦石，硬度非常高，一般武器難傷分毫。':w.blackOreDepthClue?'第一層線索・最深處：據年輕礦工所說，礦洞最深處也有這種黑色礦石。名稱與用途仍不明。':'？';
  if(['redOre','redGoldOre','flameOrchid','dewGrass','essenceMushroom','flameSnakeSkin','flameSnakeGall','suspectedGoldOre'].includes(id))return '？';
  return '劇情道具，可保留供後續事件使用，不能在此直接使用。';
 }
 const mineTreasures=[
  ['礦洞入口','mineCartBarrel',[['金幣',80],['羽扇',1]]],['礦洞入口','mineOpenBarrel',[['復活丹',1]]],
  ['舊礦道','oldMineBarrel',[['解毒散',1]]],['舊礦道','oldMineChest',[['銀項鍊',1],['護身煙',1],['鐵矛',1]]],
  ['地下溪谷','streamBasket',[['赤心丹',2]]],['地下溪谷','goldenRat',[['blackOre',1]],'需完成事件'],
  ['廢棄採掘場','fineIronOre',[['精鐵礦',5]]],['廢棄礦場','suspectedGoldOre',[['疑似金石礦？',1]]],['廢棄礦場','minePeaceCharm',[['平安符',1]]],
  ['礦工休息所','restWineJug',[['赤心丹',2]]],['礦工休息所','restAntidoteJug',[['解毒散',2]]],
  ['廢水坑','wasteSpring',[['清泉',1]]],['廢水坑','wastePlatformBag',[['布衣',1],['布護腕',1]]],['鐘乳洞','stalactiteSpring',[['清泉',1]]],
  ['不知名寒洞','coldPlatformBag',[['赤心丹',1],['短弓',1]]],['舊礦區','redGoldOre',[['赤金礦',2]]],
  ['北側礦洞','clearWaterJug',[['清水一壺',1]]],['西側礦洞','redOre',[['紅色礦石',5]]],['水晶洞','crystalChest',[['青銅刀',1]]],
  ['地下石窟','undergroundSpring',[['清泉',1]]],['地下層礦場','deepBlackOre',[['blackOre',1]]],
  ['水火融洞','flameOrchid',[['赤焰蘭',1]]],['水火融洞','dewGrass',[['寒露草',1]]],['水火融洞','essenceMushroom',[['凝元芝',1]]]
 ];
 function sceneTreasures(scene,p=profile(),s=g.read()){
  const rows=[],w=p.storyEvents?.wancheng||{};
  const add=(items,condition='')=>{for(const [name,count]of items)rows.push({name:name==='blackOre'?questName(name,p):name,count,condition});};
  if(w.ordered&&w.mineBriefed){
   for(const [place,id,items,condition]of mineTreasures)if(place===scene&&!w.loot?.[id])add(items,condition);
   if(scene==='不知名炎洞'&&!s.flameCaveVictory)add([['良馬',1]],'需戰鬥勝利');
   if(scene==='水火融洞'&&!s.serpentCaveVictory)add([['炎蛇皮',1],['炎蛇膽',1]],'需戰鬥勝利');
   if(scene==='石乳深窟'){
    if(!s.zhaoCaveVictory&&!w.zhaoCaveWon&&!w.mineCollected&&!w.letter&&!w.won)add([['厚布衣',1],['會心丹',1]],'需戰鬥勝利');
    if(!w.mineCollected&&!w.letter&&!w.won)add([['萬年石乳',1]],w.mineRequested&&w.zhaoCaveWon?'':'需完成事件');
   }
   if(scene==='內洞'&&(s.caveWaterGod?.stage||0)<3){
    const q=s.caveWaterGod||{};
    if(!q.reconsidered)add([['護身煙',5],['力量屬性丹',1]],'事件分支獎勵');
    add([['赤心丹',1],['新兵木劍',1]],'事件分支獎勵（擇一）');
   }
  }
  if(scene==='宛城外圍'&&w.ordered&&!w.loot?.bag)add([['金幣',40]]);
  if(scene==='宛城城門'&&w.settled&&!w.loot?.chest)add([['赤心丹',1]]);
  const y=p.storyEvents?.yellowOpening||{};
  for(const [id,d]of Object.entries(window.YellowQuest?.loot||{}))if(d.scene===scene&&y[d.requires]&&(!y.loot?.[id]||id==='hqChest'&&!y.hqPillGranted)){
   if(d.coins&&!y.loot?.[id])add([['金幣',d.coins]]);if(d.item)add([[d.itemName||d.item,1]]);
  }
  const h=p.storyEvents?.hanCampaign||{};
  if(scene==='長社營地'){if(h.zhuHeard&&!h.loot?.medicine)add([['解毒散',1]]);if(h.fireReported&&!h.loot?.armor)add([['硬皮甲',1]]);}
  if(window.YunlongExploration){const c=p.rewards?.claims||{};for(const [id,items]of [['yunlongYellowFlowersCloth',[['布衣',1]]],['yunlongCliffChest',[['護身煙',1]]],['yunlongTreeBag',[['金幣',20]]]])if(!c[id])add(items);}
  return rows;
 }
 function mouseOwned(p){return !!(p.storyCompanions?.goldEatingMouse?.following||p.storyEvents?.wancheng?.goldenRatFollowing);}
 function searchScene(){
  const p=profile(),s=g.read();if(!mouseOwned(p))throw Error('噬金鼠尚未跟隨。');if(s.battle||s.journey||s.active)throw Error('請先結束戰鬥或移動。');
  const scene=document.getElementById('place')?.textContent.trim()||g.worldCurrent(s),rows=sceneTreasures(scene,p,s);
  menu('噬金鼠尋寶',scene+'｜'+(rows.length?'嗅到了尚未取得的物品氣息。':'目前沒有嗅到尚未取得的物品。')+' 不標示位置；可無限次使用。',[],openItems);
  const list=document.createElement('ul');list.setAttribute('aria-label','場景物品');list.style.cssText='padding-left:24px';
  for(const row of rows){const li=document.createElement('li');li.textContent=row.name+' ×'+row.count+(row.condition?'（'+row.condition+'）':'');list.append(li);}dialog.append(list);
 }
 function openItems(){
  window.SwallowCampaign?.syncParty?.();
  const s=g.read(),p=profile(),busy=!!(s.battle||s.journey||s.active);let choices=[];
  if(itemCategory==='恢復')choices=Object.entries(g.items).filter(([id])=>s.items[id]>0).map(([id,d])=>[
   d.name+' · '+s.items[id]+'個｜'+(d.description||(d.revive?'復活一名武將，恢復50%生命':d.cure?'解除一名武將的毒傷':'恢復'+d.heal+'生命')),()=>itemTargets(id),busy||d.battleOnly
  ]);
  if(itemCategory==='劇情')choices=Object.keys(questNames).filter(id=>Number(p.storyItems?.[id]||s.items[id]||0)>0&&!g.items[id]).map(id=>[questName(id,p)+' ×'+Number(p.storyItems?.[id]||s.items[id]||0),()=>menu(questName(id,p),questDescription(id,p),[],openItems)]);
  if(itemCategory==='場景'&&mouseOwned(p))choices=[['噬金鼠｜尋寶・無限使用',searchScene,busy]];
  menu('行囊道具',busy?'戰鬥或移動中暫不能使用行囊道具。':itemCategory==='場景'?'查看當前場景尚未取得的物品，不顯示位置。':itemCategory==='劇情'?'查看持有的劇情道具與已解鎖的資訊。':'選擇道具；回策與帳篷作用於隊伍，其餘道具再選擇武將。',choices);
  const tabs=document.createElement('nav');tabs.setAttribute('aria-label','道具類別');tabs.style.cssText='display:flex;gap:6px';
  for(const name of ['恢復','劇情','場景']){const button=document.createElement('button');button.textContent=name;button.setAttribute('aria-pressed',String(itemCategory===name));button.style.cssText='flex:1;padding:6px 4px;margin:8px 0';if(itemCategory===name){button.style.background='#345c4a';button.style.color='#fff9e9';}button.onclick=()=>{itemCategory=name;openItems();};tabs.append(button);}
  dialog.querySelector('header').after(tabs);
  if(!choices.length){const empty=document.createElement('p');empty.textContent='目前沒有'+itemCategory+'道具。';dialog.append(empty);}
 }
 function mountActions(parent){
  if(!parent||document.getElementById('fieldStrategyButton'))return;
  parent.classList.add('has-field-actions');const style=document.createElement('style');style.textContent='main.story>header.has-field-actions::after{display:none}.swallow-field-actions{display:flex;flex-direction:column;gap:2px;flex:0 0 auto;margin-left:auto;align-self:center}.swallow-field-actions>button{box-sizing:border-box;width:100px;min-width:0;min-height:0;margin:0;height:18px;padding:0 6px;font:inherit;font-size:13px;line-height:16px;letter-spacing:0;white-space:nowrap}';document.head.append(style);
  const group=document.createElement('div');group.className='swallow-field-actions';const coins=document.createElement('span');coins.id='fieldCoins';coins.style.cssText='font-size:13px;line-height:16px;white-space:nowrap;text-align:center';const refreshCoins=()=>{coins.textContent='金幣 '+Math.floor(g.read().coins||0).toLocaleString('zh-TW');};refreshCoins();group.append(coins);setInterval(refreshCoins,1000);for(const [id,label,fn]of [['fieldStrategyButton','行旅計策',open],['fieldItemsButton','行囊道具',openItems]]){const button=document.createElement('button');button.id=id;button.textContent=label;button.onclick=fn;group.append(button);}parent.append(group);
 }
 function mount(){if(document.getElementById('hotspots'))mountActions(document.querySelector('main.story>header'));}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
 return {open,openItems,mountActions,arrive,sceneTreasures};
})();
