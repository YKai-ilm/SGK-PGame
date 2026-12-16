'use strict';
// 白馬軍書 is a local story route, not a connection in either edition's world graph.
window.WhiteHorseUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',prefix='white-horse:';
 const town='北平城內',gate='北平城門',camp='北平軍營',office='北平役所',inn='北平客棧',chenliu='陳留';
 const phases=['arrived','listed','routed'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.northLetter||{};
 const index=(p=progress())=>phases.indexOf(p.phase);
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&!window.SceneTest?.active()&&window.DongFinaleUI?.northernInvitationReady()===true;
 const ownsScene=name=>eligible()&&index()>=0&&[town,gate,camp,office,inn].includes(name);
 const shouldResume=()=>{const name=JSON.parse(localStorage.getItem(cityKey)||'{}').scene;return ownsScene(name)||!!window.WhiteWolfUI?.ownsScene(name)||!!window.PingyuanUI?.ownsScene(name);};
 const point=(name,x,y,act)=>[name,x,y,act],move=n=>()=>api.go(n);
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,phase)=>api.talk(lines,prefix+phase);
 function invite(){
  if(!eligible()||api.state.scene!==chenliu)return;
  if(FiveVFiveGame.read().battle||FiveVFiveGame.read().journey){api.notice('請先結束目前的戰鬥或行程。');return;}
  const returning=index()>=0;
  api.menu('白馬軍書｜應北地邀約',returning?'按白馬軍的原路回北平，先入城，不直入軍營。':'公孫瓚相邀往北平。此行先落北平城內；不會開啟大地圖或驛站捷徑。',[
   [returning?'確認返回北平':'確認北行',()=>{
    if(!eligible()||api.state.scene!==chenliu||FiveVFiveGame.read().battle||FiveVFiveGame.read().journey)return;
    if(returning){api.go(town);return;}
    talk([['劉備','陳留的義勇已安置妥當。今往北平拜會伯珪，先入城歇腳。'],['旁白','一行沿北地驛道而行，未入軍營，先抵北平城門內。']],'arrived');
   }],
   ['稍後再去',()=>{}]
  ]);
 }
 function cityOption(){
  return eligible()?[index()>=0?'任務：返回北平城內':'任務：應北地邀約',invite]:null;
 }
 function roster(){
  if(window.WhiteWolfUI?.campRoster())return;
  if(index()>=1){say('公孫瓚',index()===2?'邊民名冊在你手中，白狼坡的位置也已問明。先安頓自家人馬，還不必交回名冊。':'名冊已交你。請向軍吏問清斷車的去處。');return;}
  api.menu('白馬軍書','公孫瓚帶來邊民消息。',[['領邊民名冊',()=>talk([
   ['公孫瓚','虎牢一散，還有三十戶邊民沒回來。先找人，再查誰在山口攔路。'],
   ['劉備','留下名冊。我去找他們，回營前再逐戶核對。']
  ],'listed')],['稍後再談',()=>{}]]);
 }
 function quartermaster(){
  if(index()===0){say('軍吏','哪一隊要出營？先從公孫將軍手上領邊民名冊，我才能核對車隊。');return;}
  if(index()===2){say('軍吏','斷車在白狼坡。軍營外的去向已標出，可先回城備齊人手。');return;}
  talk([['軍吏','斷車陷在白狼坡，入夜前還看得見烽旗。'],['劉備','我記下路口，先回城補整人手，再往坡上找人。']],'routed');
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const cityImage='北平城內-v1.webp';
  if(name===town)return {image:cityImage,points:[
   point('往城門',84,16,move(gate)),point('役所',74,52,move(office)),point('客棧',27,66,move(inn))
  ]};
  // 原手冊轉點沿用同一張城圖；改用兩個出口字卡，不冒稱有獨立城門原圖。
  if(name===gate)return {image:cityImage,points:[point('回城內',50,89,move(town)),point('赴軍營',84,16,move(camp))]};
  if(name===camp)return {image:'北平軍營-v1.webp',points:[
   point('回城門',50,89,move(gate)),point('公孫瓚',31,45,roster),point('軍吏',79,50,quartermaster),
   ...[window.PingyuanUI?.campPoint()].filter(Boolean),
   ...(index()===2?[point('白狼坡',83,22,()=>window.WhiteWolfUI?.ownsScene('白狼坡')?api.go('白狼坡'):api.notice('已知斷車在白狼坡。5-2「白狼護民」尚未開放；可沿原路回北平城內整備。'))]:[])
  ]};
  const id=name===inn?'客棧':'役所',base=SharedInteriorScenes.find(x=>x.id===id);
  if(!base)return {image:cityImage,points:[point('回城內',50,89,move(town))]};
  return {image:base.image.replace(/\.png$/i,'.webp'),points:[
   point(base.npc,base.npcX,base.npcY,()=>say(base.npc,name===inn?'客人可在城裡落腳。北平的住宿服務尚未開放，不收費。':'這裡只處理城內日常事務；公孫將軍在城外軍營，須從城門前往。')),
   point('離開',base.exitX,base.exitY,move(town))
  ]};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const phase=action.slice(prefix.length),next=phases.indexOf(phase),active=api.state.active,s=read(),before=index(s.storyEvents?.northLetter||{});
  if(!eligible()||next<0||(next===0?api.state.scene!==chenliu:api.state.scene!==camp)||!(before===next-1||before===next)||
     active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先依序領軍書並查問路線。');
  if(before!==next){
   s.storyEvents.northLetter={phase};
   localStorage.setItem(key,JSON.stringify(s));
  }
  if(next===0){api.go(town);return true;}
  api.end();api.render();
  if(next===2)api.notice('白馬軍書：已查明白狼坡方向。救援、清點及交回名冊留待下一節。');
  return true;
 }
 return {install:c=>api=c,progress,eligible,ownsScene,shouldResume,cityOption,scene,finish,routeReady:()=>eligible()&&index()===2};
})();
