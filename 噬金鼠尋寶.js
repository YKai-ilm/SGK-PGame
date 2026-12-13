'use strict';
window.SceneTreasure=(()=>{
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
 function sceneTreasures(scene,p,s=p,swallow=!!window.SWALLOW_CAMPAIGN){
  const rows=[],w=p.storyEvents?.wancheng||{};
  const add=(items,condition='')=>{for(const [name,count]of items)rows.push({name:name==='blackOre'?(p.storyEvents?.wancheng?.basaltIdentified?'玄武岩':'黑色礦石'):name,count,condition});};
  if(w.ordered&&w.mineBriefed){
   for(const [place,id,items,condition]of mineTreasures)if(place===scene&&!w.loot?.[id]&&!(id==='goldenRat'&&w.goldenRatFollowing)&&(swallow||!['wasteSpring','stalactiteSpring','undergroundSpring'].includes(id)))add(items,condition);
   if(scene==='廢棄採掘場'&&!w.letter&&!w.milkDelivered&&!w.won&&!(p.storyItems?.surrenderLetter>0))add([['勸降書',1]],'需完成事件');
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
  if(scene==='雲龍山'&&window.YunlongExploration){const c=p.rewards?.claims||{};for(const [id,items]of [['yunlongYellowFlowersCloth',[['布衣',1]]],['yunlongCliffChest',[['護身煙',1]]],['yunlongTreeBag',[['金幣',20]]]])if(!c[id])add(items);}
  return rows;
 }

 const profile=()=>JSON.parse(localStorage.getItem('three-kingdoms-interface-preview-v1')||'{}');
 const owned=p=>!!(p.storyCompanions?.goldEatingMouse?.following||p.storyEvents?.wancheng?.goldenRatFollowing);
 let dialog;
 function show(title,description,back){
  if(!dialog){dialog=document.createElement('dialog');dialog.id='sceneTreasure';dialog.style.cssText='box-sizing:border-box;width:min(92vw,460px);max-height:85svh;overflow:auto;padding:18px;background:#fff9e9;color:#294236;border:1px solid #a8b69a;border-radius:12px;font:16px/1.65 system-ui';document.body.append(dialog);}
  dialog.replaceChildren();dialog.setAttribute('aria-label',title);const header=document.createElement('header'),heading=document.createElement('h2'),button=document.createElement('button'),p=document.createElement('p');header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px';heading.textContent=title;heading.style.cssText='font-size:22px;margin:0';button.textContent='返回';button.onclick=back||(()=>dialog.close());header.append(heading,button);p.textContent=description;dialog.append(header,p);if(!dialog.open)dialog.showModal();
 }
 function search(){const p=profile();if(!owned(p))return open();
  const scene=document.getElementById('place')?.textContent.trim()||(window.YunlongExploration?'雲龍山':'');
  const rows=sceneTreasures(scene,p,p,false);show('噬金鼠尋寶',scene+'｜'+(rows.length?'嗅到了尚未取得的物品氣息。':'目前沒有嗅到尚未取得的物品。')+' 不標示位置；可無限次使用。',open);
  const list=document.createElement('ul');list.setAttribute('aria-label','場景物品');for(const row of rows){const li=document.createElement('li');li.textContent=row.name+' ×'+row.count+(row.condition?'（'+row.condition+'）':'');list.append(li);}dialog.append(list);
 }
 function open(){show('場景道具',owned(profile())?'噬金鼠可查看目前場景尚未取得的物品，不標位置。':'目前沒有場景道具。');if(owned(profile())){const b=document.createElement('button');b.textContent='噬金鼠｜尋寶・無限使用';b.style.cssText='width:100%;padding:12px';b.onclick=search;dialog.append(b);}}
 function mount(){if(window.SWALLOW_CAMPAIGN||document.getElementById('sceneItemsButton'))return;const header=document.querySelector('main.story>header')||document.querySelector('body>header');if(!header)return;const button=document.createElement('button');button.id='sceneItemsButton';button.textContent='場景道具';button.style.cssText='flex:0 0 auto;font:inherit;font-size:13px;padding:3px 7px;white-space:nowrap';button.onclick=open;header.append(button);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
 return {list:sceneTreasures,open,search};
})();
