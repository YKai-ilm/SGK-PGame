'use strict';
// 章末交接（原討董會盟提案），不是新戰鬥，也不寫入第 5 章軍令。
window.DongFinaleUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='dong-finale:',camp='聯軍營地';
 const phases=['debated','invited','handedOver','departed'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.dongFinale||{};
 const eligible=(s=read())=>window.SWALLOW_CAMPAIGN===true&&!window.SceneTest?.active()&&(!s.storyFaction||s.storyFaction==='蜀')&&
  s.storyEvents?.dongCoalition?.completed===true&&s.storyEvents?.dongRelief?.completed===true&&s.storyEvents?.dongSishui?.reported===true&&
  s.storyEvents?.dongHulao?.reported===true&&s.storyEvents?.dongHulao?.checked===true&&typeof s.storyEvents?.dongHulao?.wonRun==='string'&&!!s.storyEvents?.dongHulao?.wonRun;
 const phaseIndex=p=>phases.indexOf(p.phase);
 const current=()=>phaseIndex(progress());
 const complete=()=>eligible()&&current()===3;
 const say=(name,line)=>api.talk([[name,line]]);
 const talk=(lines,phase)=>api.talk(lines,prefix+phase);
 function offer(title,brief,label,lines,phase){
  api.menu(title,brief,[[label,()=>talk(lines,phase)],['稍後再談',()=>{}]]);
 }
 function officer(id){
  if(!eligible()||api.state.scene!==camp||!['cao','gongsun','supplies','yuan'].includes(id))return false;
  const index=current();
  if(id==='yuan'){
   if(index===3)say('袁紹','各部已依名冊交接，義勇也已離營。日後論進退，不可將虎牢關前捷報當成洛陽已定。');
   else say('袁紹','虎牢關前的回報已收下。後續諸軍進退，曹操在議事處有話要說。');
  }else if(id==='cao'){
   if(index===-1)offer('會盟終有分歧','虎牢回報已畢，總帳外仍有人遲疑軍隊該進該退。','聽曹操說明',[
    ['曹操','前路尚有變數，不能只憑一紙捷報便論大功。'],
    ['曹操','有人主張乘勢進兵，也有人要先保補給。虎牢門仍閉，洛陽的去向，也並非今日就能定。'],
    ['劉備','備不搶這一紙軍功。先問公孫將軍各部如何交接，安排義勇與傷者。']
   ],'debated');
   else say('曹操','諸軍進退各有主張。眼下先照軍令交接，不可擅自越關。');
  }else if(id==='gongsun'){
   if(index===-1)say('公孫瓚','虎牢覆命後，還有各軍的進退要議。請先往左側聽曹操說明。');
   else if(index===0)offer('北地相邀','交接前，公孫瓚請玄德到營中一敘。','聽公孫瓚相邀',[
    ['公孫瓚','玄德，此間軍務交接清楚後，來我營中一敘。往後的路，還長得很。'],
    ['劉備','備先安置部眾，再來拜會。'],
    ['公孫瓚','先去軍需處核對名冊。這是邀你一敘，不是催你即刻動身。']
   ],'invited');
   else if(index<3)say('公孫瓚','相邀一事且待軍務收妥。可先回陳留準備，交接過後，還須親自整隊離營。');
   else say('公孫瓚','軍務已畢，北地的邀約仍在。尚未下達北行軍令；先安置義勇，不必此刻啟程。');
  }else{
   if(index<1)say('軍需吏','交接名冊已備妥。先聽曹操說明，再拜會公孫瓚，把去留說清。');
   else if(index===1)offer('交接聯軍軍務','核對虎牢關前守隊、傷員與義勇名冊。','交接軍務',[
    ['軍需吏','關前守隊由聯軍接手。請逐一核對傷員、義勇和暫借的軍需。'],
    ['劉備','名冊在此。留營傷者已有照料，隨行義勇也都點齊。'],
    ['軍需吏','核對完畢。你可先休息或回城整備；真要散營時，再從營門整隊離開。']
   ],'handedOver');
   else if(index===2)say('軍需吏','軍務已交接，不必再交一次。若已安置妥當，請用營門的「整隊離營」。');
   else say('軍需吏','留營的傷者照舊有人看護，義勇名冊也已歸檔。');
  }
  return true;
 }
 function campOption(){
  if(!eligible()||api.state.scene!==camp||current()!==2)return null;
  return ['整隊離營（返回陳留）',()=>{
   if(!eligible()||api.state.scene!==camp||current()!==2)return;
   talk([['軍需吏','留營名冊入庫。營門已放行，請義勇循原道回陳留。'],['劉備','各隊整隊出營。先回陳留安置部眾，北地的邀約，待軍令再議。']],'departed');
  }];
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const s=read(),phase=action.slice(prefix.length),next=phases.indexOf(phase),active=api.state.active;
  const previous=phaseIndex(s.storyEvents?.dongFinale||{});
  if(!eligible(s)||api.state.scene!==camp||next<0||active?.action!==action||active.index!==active.lines.length-1||
   (previous!==next-1&&previous!==next))throw Error('請先依序完成聯軍章末軍務。');
  if(previous!==next){
   s.storyEvents.dongFinale={phase};
   localStorage.setItem(key,JSON.stringify(s));
  }
  if(phase==='departed'){
   api.go('陳留');
   api.notice('討董會盟已完成。北地邀約已記下，尚未領取北行軍令。');
  }else{
   api.end();api.render();
  }
  return true;
 }
 return {install:c=>api=c,officer,campOption,finish,progress,complete,northernInvitationReady:complete};
})();
