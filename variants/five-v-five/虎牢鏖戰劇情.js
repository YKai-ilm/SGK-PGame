'use strict';
window.DongHulaoUI=(()=>{
 let api,busy=false;
 const place='虎牢關前陣',camp='聯軍營地',prefix='dong-hulao:';
 const q=()=>DongHulao.progress(),eligible=()=>DongHulao.eligible()&&!window.SceneTest?.active();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function accompanying(hero){
  try{const p=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'{}');return Array.isArray(p.party)&&p.party.includes(hero);}catch{return false;}
 }
 function yuan(){
  if(!eligible())return false;
  const p=q();
  if(p.reported){say('袁紹','虎牢關前的回報已收妥。關門仍閉，各部先安置人馬，不得擅進。');return true;}
  if(p.checked){talk([['劉備','呂布已撤回虎牢關內。斥候勘過關道，我軍接應陣地仍可通行。'],['袁紹','軍情已記下。先安置傷者，關門未開，不可把逼退騎兵說成攻下虎牢。']],'reported');return true;}
  if(p.ordered){say('袁紹',p.wonRun?'再到虎牢關前找斥候確認關道，才算交差。':'由營地出口往虎牢關前陣，先向斥候查明地勢；可回陳留整備。');return true;}
  api.menu('虎牢鏖戰','汜水覆命已畢，聯軍另有虎牢關前軍令。',[['聽取虎牢軍令',()=>talk([['袁紹','虎牢關門緊閉，呂布騎隊在山道口往來。我軍需守住接應陣地，不是強攻關城。'],['劉備','備領命。先向斥候問清可走的路，再決定何時接戰。']],'ordered')],['稍作休整',()=>{}]]);return true;
 }
 function scout(){
  if(!eligible()||!q().ordered)return;
  const p=q();
  if(p.checked){say('斥候','關道已查清。門未開，請從原路回聯軍營地。');return;}
  if(p.wonRun){talk([['斥候','呂布已收兵退入關內。關門仍閉，我查過兩側山壁，接應隊可從南側原路回營。'],['劉備','不追關門。先護本隊回營，把關道虛實報給袁紹。']],'checked');return;}
  if(p.briefed){say('斥候','守住關前接應陣地即可。不想現在接戰，可以回營整備。');return;}
  talk([['斥候','關前那支騎隊進退極快，為首之人便是呂布。兩壁逼近，勿讓騎兵截斷回營的山道。'],['劉備','不可逐騎追遠，先守住接應的陣地。']],'briefed');
 }
 function face(){
  if(!eligible()||!q().ordered)return;
  const p=q();if(p.wonRun)return;
  if(!p.briefed)return say('斥候','先來看關道，別讓呂布的騎隊封住回營路。');
  if(p.challenged)return choices();
  const all=accompanying('關羽')&&accompanying('張飛');
  talk([['呂布','既已來到關前，便讓我看看你們有多少本事！'],...(accompanying('張飛')?[['張飛','這一陣我來擋，休讓他的騎兵越過山道！']]:[]),...(accompanying('關羽')?[['關羽',all?'翼德守住道口，我護旗側，莫逐那騎隊入關。':'我去護住旗側，請兄長守在接應口。']]:[]),['劉備',all?'我們三人守住此陣，掩護後隊。':'各守其位，掩護後隊。']],'challenged');
 }
 function choices(){api.menu('守住虎牢關前','迎擊呂布、張遼與關前守軍。勝後仍須勘查回程，再覆命。',[['開始作戰',start],['稍作準備',()=>{}]]);}
 function start(){
  if(!eligible()||busy)return;
  let run;
  try{
   const game=FiveVFiveGame,active=game.read().battle;
   if(active){
    const running=active.dongHulao?.runId;
    if(running&&(running===q().pending?.runId||running===q().last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前的戰鬥。');
   }
   if(game.read().journey)throw Error('請先結束目前的行程。');
   run=DongHulao.begin();api.end();api.state.scene=place;api.save();
   SwallowCampaign.syncParty();game.beginDongHulao(run);
   busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!FiveVFiveGame.read().battle?.dongHulao)DongHulao.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(name!==place)return null;
  if(!eligible()||!q().ordered)return null;
  const points=[['斥候',20,43,scout],['返回聯軍營地',50,91,()=>api.go(camp)]];
  if(!q().wonRun)points.splice(1,0,['呂布',76,45,face]);
  return {image:'虎牢關前陣-v1.webp',points};
 }
 function campOption(){return eligible()&&q().ordered?['任務：前往虎牢關前陣',()=>api.go(place)]:null;}
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),p=q();
  if(!eligible()||!DongHulao.advance(flag)&&!p[flag])throw Error('請先完成前段虎牢軍情。');
  api.end();api.render();
  if(flag==='ordered')api.notice('聯軍營地出口新增「任務：前往虎牢關前陣」。');
  if(flag==='challenged')choices();
  if(flag==='checked')api.notice('關道已確認。請回聯軍營地向袁紹覆命。');
  if(flag==='reported')api.notice('虎牢鏖戰已覆命。各部暫在聯軍營地整備。');
  return true;
 }
 return {install:c=>api=c,ownsScene:name=>name===place,scene,campOption,yuan,finish};
})();
