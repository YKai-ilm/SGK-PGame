'use strict';
// 僅由各自攻略發布載入；正式遊戲不載入此檔。
window.GuideSimulation={
 dongStages:[['dong-ready','第三章完成・待領徐州軍令'],['dong-ordered','持軍令・陳留待登記'],['dong-registered','已登記・待公孫瓚引見'],['dong-introduced','已引見・待曹操軍情'],['dong-briefed','已聽軍情・待袁紹受令'],['dong-completed','會盟完成・待軍需吏領令'],['dong-relief-ordered','接應領令・待斥候軍情'],['dong-relief-briefed','接應戰前・可重試'],['dong-relief-won','接應勝利・待孫堅交接'],['dong-relief-handedOver','已交接・待回營覆命'],['dong-relief-completed','覆命完成・不可重領']],
 seedDong(p,stage){
  const coalition=['ordered','registered','introduced','briefed','completed'],relief=['ordered','briefed','won','handedOver','completed'],r=stage.startsWith('dong-relief-'),flag=stage.replace(r?'dong-relief-':'dong-','');
  p.storyEvents={grainRoute:{armyFormed:true,captainGift:true,completed:true},threeZhang:{chapterCompleted:true,completed:true},dongCoalition:Object.fromEntries(coalition.slice(0,r?5:coalition.indexOf(flag)+1).map(f=>[f,true])),dongRelief:r?Object.fromEntries(relief.slice(0,relief.indexOf(flag)+1).map(f=>[f,true])):{}};
  p.rewards={wallet:{coins:1000,diamonds:0}};
 },
 seed(p,local,route){
  const swallow=window.GUIDE_EDITION==='swallow';
  if(route.group==='討董會盟'||route.group==='陳留')this.seedDong(p,route.scene==='城主府'?'dong-ready':route.scene==='聯軍營地'?'dong-registered':route.scene==='接應前線'?'dong-relief-ordered':'dong-ordered');
  if(swallow&&route.shuStage){
   const stages=window.SWALLOW_SHU_CHAPTERS.flatMap(c=>c.stages),i=stages.findIndex(s=>s.id===route.shuStage);
   if(i<0)throw Error('蜀線重測場景未接入');
   this.seedDong(p,'dong-relief-completed');
   p.storyEvents.peachOath=true;
   const previous=stages.slice(0,i),done=Object.fromEntries(previous.map(s=>[s.id,true]));
   const roster=Object.fromEntries([['8-3','separated'],['9-2','reunion'],['18-4','postBaidi']].filter(([id])=>done[id]).map(([id,phase])=>[id,phase]));
   p.storyEvents.partyRoster={phase:Object.values(roster).at(-1)||'brothers',history:[]};
   const known=['劉備','關羽','張飛',...previous.flatMap(s=>s.recruit||[])];if(done['18-4'])known.push('諸葛亮');
   p.unlocks.story.heroes=[...new Set(known)];
   const defaults=done['17-3']?{jingzhou:'rescue',guanyu:'rescued',guanping:done['18-3']?'rescued':'captured',zhoucang:'rescued'}:{};
   p.storyEvents.shuContinuation={version:1,opened:{},choices:{},flags:defaults,victories:{},done};
   for(const k of Object.keys(local))if(k.startsWith('sgk-swallow-'))delete local[k];
   // Start with a fresh simulated combat inventory, never copied from the player.
   local['sgk-swallow-taoyuan-dialogue-v1']=JSON.stringify({scene:'home',party:['關羽','張飛'],seen:['oath'],active:null});
  }
  if(swallow){for(const k of Object.keys(local))if(k.startsWith('sgk-')&&!k.startsWith('sgk-swallow-'))delete local[k];local['sgk-guide-seed']=JSON.stringify({scene:route.scene,profile:p});}
  local[(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1']=JSON.stringify(p);
 },
 prepare(){
  if(window.GUIDE_EDITION!=='swallow'||!window.SceneTest?.active()||!window.FiveVFiveGame)return;
  const raw=localStorage.getItem('sgk-guide-seed');if(!raw)return;
  const {profile:p,scene}=JSON.parse(raw),g=FiveVFiveGame,s=g.read();s.world={current:scene==='home'||scene==='village'?'桃源村':/^(陳留|聯軍營地|接應前線)/.test(scene)?'陳留':'長社'};s.battle=null;s.journey=null;
  s.coins=p.rewards?.wallet?.coins??100;s.villageCoinsReceived=s.coins;
  s.items={...s.items,...p.storyItems};s.storyItemsReceived={...p.storyItems};s.caveWaterGod=p.caveWaterGod||{stage:0};
  localStorage.setItem(g.key,JSON.stringify(s));localStorage.removeItem('sgk-guide-seed');
 }
};
