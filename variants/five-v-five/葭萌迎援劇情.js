'use strict';
window.JiamengRelief=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',landing='涪城會館',valley='葭萌關道';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.jiamengRelief||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.FuchengGarrisonUI?.completed()===true&&(!window.JingShuClassic||JingShuClassic.ready('jiejiang'));
 const won=(p=progress())=>p.guardChecked===true&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.jiamengRelief??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(locationState().scene!==landing||p.arrived)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  const loc=locationState();
  const moved=['crossingReported','closed'].includes(flag);
  if(moved?loc.scene!=='葭萌關守備署'&&!(loc.scene===valley&&loc.active?.action==='jiameng-relief:'+flag):loc.scene!==valley)return false;
  const allowed={briefed:p.arrived===true,warned:p.briefed===true,guardChecked:p.warned===true,folkChecked:won(p),crossingReported:won(p)&&p.folkChecked===true,closed:won(p)&&p.crossingReported===true};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&p.guardChecked===true&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.guardChecked||p.wonRun||locationState().scene!==valley)throw Error('先聽關吏與法正交代，再查看援糧車。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?valley:landing;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {landing,valley,eligible,progress,won,arrive,advance,matches,begin,cancel,settle,land};
})();
window.JiamengReliefUI=(()=>{
 let api,busy=false;
 const m=JiamengRelief,{landing,valley,eligible,progress,won}=m,prefix='jiameng-relief:';
 const inner='葭萌關關內',office='葭萌關守備署';
 const ownsScene=name=>[valley,inner,office].includes(name)&&eligible()&&progress().arrived===true&&(name===valley||won());
 const completed=()=>{const p=progress();return eligible()&&won(p)&&p.folkChecked===true&&p.crossingReported===true&&p.closed===true;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴葭萌',60,69,()=>{
   if(!eligible()||api.state.scene!==landing)return;
   api.menu('赴葭萌關道','依戍書另走關道接應援糧，可暫緩、可沿原路回涪城會館，不進其他城。',[
    ['確認赴葭萌關道',()=>{if(!eligible()||api.state.scene!==landing)return;m.arrive();api.go(valley);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('接應葭萌援糧','只擊退堵糧路的守軍，不以旗號斷定追兵來歷。也可原路回涪城整備。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(valley)||api.state.scene!==valley||busy||!progress().guardChecked||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.jiamengRelief?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginJiamengRelief(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.jiamengRelief)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function medicalSupply(){
  if(api.state.scene!==valley||!completed())return;
  const q=window.FiveVFiveGame?.jiamengSupplyQuote();
  if(!q?.ok){
   const text={spent:'前哨這份留藥已經用過。',full:'眼下沒有適合用藥的傷，先把藥留著。',empty:'留藥不能救醒倒下的武將，請先復活一名上陣武將。',busy:'請先結束目前的行動。'};
   return say('關吏',text[q?.reason]||'目前不能領用前哨的留藥。');
  }
  let open=true;
  api.menu('關吏・前哨留藥','這份藥只可領用一次。存活的上陣武將、軍師和糧官各最多補回生命上限的25%，不復活、不補計策值。目前可補 '+q.totalHP+' 點生命。',[
   ['確認用藥',()=>{if(!open||api.state.scene!==valley)return;open=false;try{const r=q.confirm();api.notice('已用前哨留藥，恢復 '+r.totalHP+' 點生命。');}catch(e){api.notice(e.message);}}],
   ['先留著',()=>{open=false;}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  if(name!==valley)return PassInteriorScenes.render('jiameng',name,api,{front:valley,officer:progress().crossingReported?'龐統':'關吏',onOfficer:report});
  const p=progress(),points=[
   ['回涪城',50,91,()=>api.go(landing)],
   ...[window.LuochengSignalUI?.departurePoint()].filter(Boolean),
   ['看山路',57,25,()=>say('旁白','山路遠端只供查看，這裡不通雒城。')]
  ];
  if(completed())points.push(['前哨留藥',80,35,medicalSupply]);
  if(!p.briefed)points.push(['關吏',19,37,()=>talk([
   ['關吏','蜀中有急報，援糧折在關外。'],
   ['關吏','前面旗號還未驗明，有人說是成都的追兵。']
  ],'briefed')]);
  else if(!p.warned)points.push(['法正',62,45,()=>talk([
   ['法正','莫只信旗上所書。'],
   ['法正','打通關道後問清糧民，再決定怎麼到雒城。']
  ],'warned')]);
  else if(!p.guardChecked)points.push(['看糧車',80,35,()=>talk([
   ['旁白','援糧車停在右側，糧袋有缺損。'],
   ['旁白','車上的糧要另問趕車人；旗號不能替任何人證明來歷。']
  ],'guardChecked')]);
  else if(!won(p))points.push(['迎敵',62,45,challenge]);
  else if(!p.folkChecked)points.push(['問糧民',84,46,()=>talk([
   ['糧民','有車已空，餘糧還得分開查清才能過關。'],
   ['糧民','我們只知道哪些車損了糧，不知前頭那些旗究竟是誰的。']
  ],'folkChecked')]);
  else if(!p.crossingReported)points.push(['守備署交接',57,25,()=>api.go(inner)]);
  else if(p.closed&&window.LuochengSignal?.progress().arrived){
   const fate=window.LuochengSignal.fate();
   points.push(fate==='recovering'?['軍醫',19,37,()=>say('軍醫','龐統已活著接回休養。葭萌的糧車先前已分流。')]:
    ['軍吏',19,37,()=>say('軍吏',fate==='deadConfirmed'?'雒城軍籍已核，龐統的陣亡有證；葭萌的糧車已分流。':'前哨消息應在雒城核實；葭萌的糧車早已分流。')]);
  }
  else if(!p.closed)points.push(['守備署議事',57,25,()=>api.go(inner)]);
  if(won(p)&&!points.some(r=>r[0].startsWith('守備署')))points.push(['進入葭萌關',57,25,()=>api.go(inner)]);
  return {image:'葭萌關道-v1.webp',points};
 }
 function report(){
  if(api.state.scene!==office)return;
  const p=progress();
  if(!p.folkChecked)return say('關吏','先在關道問清糧民的空滿車，再入署交接。');
  if(!p.crossingReported)return talk([['關吏','糧車清冊送進守備署了。空車先返城，滿車過關入庫，兩冊分記。'],['關吏','從這裡入蜀已跟來作客時不同，再不宜說是原來的援防。']],'crossingReported');
  if(!p.closed)return talk([['龐統','關內糧務已交清，雒城才是下一關。'],['龐統','我的小隊不用重賞，把軍中多出的藥留給前哨。']],'closed');
  say('關吏','關內交接已記妥，不必重辦。雒城另議，出關仍可循原路回涪城。');
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成葭萌關道目前的交代。');
  api.end();api.render();
  if(flag==='closed')api.notice('援糧與空滿車已分流，葭萌迎援完成。雒城另議，可原路回涪城。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
