'use strict';
window.DongSishuiUI=(()=>{
 let api,busy=false;
 const place='汜水關前陣',inner='汜水關關內',office='汜水關守備署',camp='聯軍營地',prefix='dong-sishui:';
 const q=()=>DongSishui.progress(),eligible=()=>DongSishui.eligible()&&!window.SceneTest?.active();
 const point=(name,x,y,act)=>[name,x,y,act];
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function accompanying(hero){
  try { const p=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'{}');
   return Array.isArray(p.party)&&p.party.includes(hero); } catch {return false;}
 }
 function yuan(){
  if(!eligible())return false;
  const p=q();
  if(p.reported){say('袁紹','渡路已通，末隊平安。先留營休整，下一道軍令尚未下達。');return true;}
  if(p.checked){talk([['劉備','華雄已由後關撤走，軍吏在汜水關守備署核對末隊，渡路暢通。'],['袁紹','人員點清再來稟報，做得好。先守住已接管的關城，不得越後關追敵。']],'reported');return true;}
  if(p.ordered){say('袁紹',p.wonRun?'接戰已勝，請進汜水關守備署與軍吏核對末隊，再來覆命。':'先從營地出口前往汜水關前陣，向軍吏問明渡路。可先回陳留整備。');return true;}
  api.menu('汜水交鋒','接應傷者已安頓。汜水關外的義勇尚未全數撤回。',[['聽取汜水軍令',()=>talk([['軍需吏','傷者都已安置。汜水關外尚有三隊義勇未歸，守將華雄截住了渡路。'],['袁紹','玄德可走這一陣。先問軍吏渡路，守住退路就好，不必攻取關城。'],['劉備','備領命。整備後再出營，先護百姓過橋。']],'ordered')],['稍作休整',()=>{}]]);return true;
 }
 function officer(){
  if(!eligible()||!q().ordered)return;
  const p=q();
  if(p.checked){say('軍吏','守備署已核清末隊，不必重點。出關後可循原路回聯軍營地。');return;}
  if(p.wonRun){talk([['軍吏','華雄由後關撤去，前關守卒也散了。我們已接管這段關城，把渡橋名冊搬進守備署核對。'],['軍吏','末隊已過橋，人數和名冊對上，這趟撤路通了。'],['劉備','先安置百姓，不逐殘軍。回營報明渡口與關城的情況。']],'checked');return;}
  if(p.briefed){say('軍吏','橋上還有人撤回，勿追到關內。請先到陣前與華雄交涉。');return;}
  talk([['軍吏','兩隊已出了橋，最後一隊還在關外。先守住這側渡口，莫讓對面騎兵截了泥路。'],['劉備','看清河邊哪座橋能走。等鄉民過去，再迎華雄。']],'briefed');
 }
 function duel(){
  if(!eligible()||!q().ordered)return;
  const p=q();if(p.wonRun) return say('軍吏','華雄已由後關撤走。請到守備署交接，不再追擊。');
  if(!p.briefed)return say('軍吏','先問清渡路，人還沒全過橋！');
  if(p.challenged)return choices();
  talk([['華雄','聯軍營前倒是熱鬧，可有敢上前的？'],['劉備','先穩住陣腳，不可中了激將之計。'],...(accompanying('關羽')?[['關羽','長刀在此。我替兄長護住渡橋，讓末隊把人帶回。']]:[['軍吏','我傳令護衛分守橋頭，讓末隊先過。']])],'challenged');
 }
 function choices(){api.menu('守住汜水渡路','迎擊華雄、李肅與守軍。可先回營整備；擊退不等於攻下汜水關。',[['開始作戰',start],['稍作準備',()=>{}]]);}
 function start(){
  if(!eligible()||busy)return;
  let run;
  try{
   const game=FiveVFiveGame,active=game.read().battle;
   if(active){if(active.dongSishui&&active.dongSishui.runId===q().pending?.runId||active.dongSishui&&active.dongSishui.runId===q().last?.runId){location.href='index.html?campaign=1';return;}throw Error('請先結束目前的戰鬥。');}
   if(game.read().journey)throw Error('請先結束目前的行程。');
   run=DongSishui.begin();api.end();api.state.scene=place;api.save();
   SwallowCampaign.syncParty();game.beginDongSishui(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.dongSishui)DongSishui.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if([inner,office].includes(name))return eligible()&&q().ordered&&q().wonRun?PassInteriorScenes.render('sishui',name,api,{front:place,officer:'軍吏',onOfficer:officer}):null;
  if(name!==place)return null;
  const points=[point('返回聯軍營地',50,91,()=>api.go(camp))];
  if(eligible()&&q().ordered){
   if(q().wonRun)points.unshift(point('進入汜水關',54,16,()=>api.go(inner)));
   else points.unshift(point('軍吏',24,51,officer));
   if(!q().wonRun)points.unshift(point('華雄',75,35,duel));
  }
  return {image:'汜水關前陣-v1.webp',points};
 }
 function campOption(){return eligible()&&q().ordered?['任務：前往汜水關前陣',()=>api.go(place)]:null;}
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length);
  if(!eligible()||!DongSishui.advance(flag)&&!q()[flag])throw Error('請先完成前段汜水軍情。');
  api.end();api.render();
  if(flag==='ordered')api.notice('聯軍營地出口新增「任務：前往汜水關前陣」。');
  if(flag==='challenged')choices();
  if(flag==='checked')api.notice('末隊已清點。請自行回聯軍營地向袁紹覆命。');
  if(flag==='reported')api.notice('汜水交鋒已覆命。請留營休整，後續軍令尚未下達。');
  return true;
 }
 return {install:c=>api=c,ownsScene:name=>name===place||[inner,office].includes(name)&&eligible()&&!!q().wonRun,scene,campOption,yuan,finish};
})();
