'use strict';
window.DongHulaoUI=(()=>{
 let api,busy=false;
 const place='虎牢關前陣',inner='虎牢關關內',office='虎牢關守備署',camp='聯軍營地',prefix='dong-hulao:';
 const D=window.HulaoClassicData,duelPrefix='dong-hulao-duel:';
 const q=()=>DongHulao.progress(),eligible=()=>DongHulao.eligible()&&!window.SceneTest?.active();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function accompanying(hero){
  try{const p=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'{}');return Array.isArray(p.party)&&p.party.includes(hero);}catch{return false;}
 }
 function yuan(){
  if(!eligible())return false;
  const p=q();
  if(p.reported){say('袁紹','虎牢關的回報已收妥。先安置關內人馬，西面的後關仍待軍令，不得擅追。');return true;}
  if(p.checked){talk([['劉備','呂布退往西道，前關守軍也已撤離。斥候在關內守備署核明了回程與接應路線。'],['袁紹','軍情已記下。先守好接管的關城、安置傷者；西面的深關尚未查清，不可擅進。']],'reported');return true;}
  if(p.ordered){say('袁紹',p.wonRun?(D.entered(p)?'請到虎牢關內守備署找斥候核對關道，再回營覆命。':'先回虎牢關前確認退兵戰況，再入關勘查。'):'由營地出口往虎牢關前陣，先向斥候查明地勢；可回陳留整備。');return true;}
  api.menu('虎牢鏖戰','汜水覆命已畢，聯軍另有虎牢關前軍令。',[['聽取虎牢軍令',()=>talk([['袁紹','虎牢關門緊閉，呂布騎隊在山道口往來。我軍需守住接應陣地，不是強攻關城。'],['劉備','備領命。先向斥候問清可走的路，再決定何時接戰。']],'ordered')],['稍作休整',()=>{}]]);return true;
 }
 function scout(){
  if(!eligible()||!q().ordered)return;
  const p=q();
  if(p.checked){say('斥候','關道與接應路線已記在守備署。出關後可從原路回聯軍營地，西道仍不可追。');return;}
  if(p.wonRun){talk([['斥候','呂布已退往西道，前關守軍撤離，我們沿開放的前門進入關城。兩側山壁與回程都查過了，接應隊可以通行。'],['劉備','在守備署記清關內守備，先護本隊回營，把關道虛實報給袁紹。']],'checked');return;}
  if(p.briefed){say('斥候','守住關前接應陣地即可。不想現在接戰，可以回營整備。');return;}
  talk([['斥候','關前那支騎隊進退極快，為首之人便是呂布。兩壁逼近，勿讓騎兵截斷回營的山道。'],['劉備','不可逐騎追遠，先守住接應的陣地。']],'briefed');
 }
 function face(){
  if(!eligible()||!q().ordered)return;
  const p=q();if(p.wonRun)return;
  if(!p.briefed)return say('斥候','先來看關道，別讓呂布的騎隊封住回營路。');
  if(p.challenged)return D.done(p)?choices():say('斥候','關前對陣尚在進行，先聽在場軍士的接戰安排。');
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
  if([inner,office].includes(name))return eligible()&&q().ordered&&q().wonRun&&D.entered(q())?PassInteriorScenes.render('hulao',name,api,{front:place,officer:'斥候',onOfficer:scout}):null;
  if(name!==place)return null;
  if(!eligible()||!q().ordered)return null;
  const p=q(),step=D.steps(p)[D.index(p)];
  const points=[p.wonRun?(D.entered(p)?['進入虎牢關',52,24,()=>api.go(inner)]:['關前戰況',52,48,()=>talk(D.retreat.lines,'duelRetreated')]):['斥候',20,43,scout],['返回聯軍營地',50,91,()=>api.go(camp)]];
  if(!p.wonRun&&p.challenged&&D.required(p)&&step)points.push([step.label,step.x,step.y,()=>api.talk(step.lines,duelPrefix+step.id)]);
  if(!q().wonRun)points.splice(1,0,['呂布',76,45,face]);
  return {image:'虎牢關前陣-v1.webp',points};
 }
 function campOption(){return eligible()&&q().ordered?['任務：前往虎牢關前陣',()=>api.go(place)]:null;}
 function finish(action){
  if(action?.startsWith(duelPrefix)){
   const a=api.state.active,step=D.steps(q())[D.index(q())];
   if(!eligible()||api.state.scene!==place||a?.action!==action||a.index!==a.lines.length-1||action!==duelPrefix+step?.id||!DongHulao.duel(step.id))throw Error('請依序完成關前對陣。');
   api.end();api.render();if(D.done(q()))choices();return true;
  }
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),p=q(),a=api.state.active,at={ordered:camp,briefed:place,challenged:place,duelRetreated:place,checked:office,reported:camp};
  if(!eligible()||!at[flag]||!(api.state.scene===at[flag]||flag==='checked'&&!D.required(p)&&api.state.scene===place)||a?.action!==action||a.index!==a.lines.length-1||!DongHulao.advance(flag,flag==='ordered'?['關羽','張飛'].filter(accompanying):undefined)&&!p[flag])throw Error('請先完成前段虎牢軍情。');
  api.end();api.render();
  if(flag==='ordered')api.notice('聯軍營地出口新增「任務：前往虎牢關前陣」。');
  if(flag==='challenged'&&D.done(q()))choices();
  if(flag==='checked')api.notice('關道已確認。請回聯軍營地向袁紹覆命。');
  if(flag==='reported')api.notice('虎牢鏖戰已覆命。各部暫在聯軍營地整備。');
  return true;
 }
 return {install:c=>{api=c;window.ClassicStoryArt?.install(c.state);window.ClassicStoryArt?.register('hulao',a=>{if(!D.required(q()))return null;const s=a.action===prefix+'duelRetreated'?D.retreat:D.steps(q()).find(s=>duelPrefix+s.id===a.action);return s?.art?{image:s.art,title:a.action===prefix+'duelRetreated'?'呂布退陣':s.id==='zhang'?'張飛迎戰':'三英合戰'}:null;});},ownsScene:name=>name===place||[inner,office].includes(name)&&eligible()&&!!q().wonRun&&D.entered(q()),scene,campOption,yuan,finish};
})();
