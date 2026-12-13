'use strict';
// 僅由各自攻略發布載入；正式遊戲不載入此檔。
window.GuideSimulation={
 seed(p,local,route){
  if(window.GUIDE_EDITION==='swallow'){
   for(const k of Object.keys(local))if(k.startsWith('sgk-')&&!k.startsWith('sgk-swallow-'))delete local[k];
   local['sgk-swallow-interface-preview-v1']=JSON.stringify(p);
   local['sgk-guide-seed']=JSON.stringify({scene:route.scene,profile:p});
  }
  if(route.group==='討董會盟'||route.group==='陳留'){
   p.storyEvents={grainRoute:{armyFormed:true,completed:true},threeZhang:{chapterCompleted:true,completed:true},dongCoalition:{ordered:true,registered:route.scene!=='陳留',introduced:false,briefed:false,completed:route.scene==='接應前線'},dongRelief:{ordered:route.scene==='接應前線'}};
   p.rewards={wallet:{coins:1000,diamonds:0}};local['three-kingdoms-interface-preview-v1']=JSON.stringify(p);
  }
 },
 prepare(){
  if(window.GUIDE_EDITION!=='swallow'||!window.SceneTest?.active()||!window.FiveVFiveGame)return;
  const raw=localStorage.getItem('sgk-guide-seed');if(!raw)return;
  const {profile:p,scene}=JSON.parse(raw),g=FiveVFiveGame,s=g.read();s.world={current:scene==='home'||scene==='village'?'桃源村':'長社'};s.battle=null;s.journey=null;
  s.coins=p.rewards?.wallet?.coins??100;s.villageCoinsReceived=s.coins;
  s.items={...s.items,...p.storyItems};s.storyItemsReceived={...p.storyItems};s.caveWaterGod=p.caveWaterGod||{stage:0};
  localStorage.setItem(g.key,JSON.stringify(s));localStorage.removeItem('sgk-guide-seed');
 }
};
