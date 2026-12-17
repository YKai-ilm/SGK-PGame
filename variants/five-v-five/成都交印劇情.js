'use strict';
window.ChengduSeal=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='雒城軍帳',front='成都城郊';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.chengduSeal||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&(read().storyFaction||read().faction||'蜀')==='蜀'&&window.LuochengConferenceUI?.completed()===true&&window.BajunParleyUI?.completed()===true&&window.MachaoLetterUI?.completed()===true;
 const prepared=(p=progress())=>['arrived','heard','briefed','marketMarked','granaryMarked'].every(k=>p[k]===true);
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.chengduSeal??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(locationState().scene!==origin||p.arrived)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  if(locationState().scene!==front)return false;
  const ready=p.arrived===true&&p.heard===true&&p.briefed===true;
  const allowed={heard:p.arrived===true,briefed:p.arrived===true&&p.heard===true,marketMarked:ready,granaryMarked:ready,witnessed:won(p),sealPlaced:won(p)&&p.witnessed===true,closed:won(p)&&p.witnessed===true&&p.sealPlaced===true};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&prepared(p)&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!prepared(p)||p.wonRun||locationState().scene!==front)throw Error('請先把民市、官倉分開標記。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,eligible,progress,prepared,won,arrive,advance,matches,begin,cancel,settle,land};
})();
window.ChengduSealUI=(()=>{
 let api,busy=false;
 const m=ChengduSeal,{origin,front,eligible,progress,prepared,won}=m,prefix='chengdu-seal:';
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const completed=()=>{const p=progress();return ownsScene(front)&&won(p)&&p.witnessed===true&&p.sealPlaced===true&&p.closed===true;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴城郊',21,72,()=>{
   if(api.state.scene!==origin||!eligible())return;
   api.menu('走西門外路赴成都城郊','巴郡與北口的回報已分冊確認。可沿約定的城外道路赴郊，也可稍後再去，不進成都城。',[
    ['確認赴城郊',()=>{if(api.state.scene!==origin||!eligible())return;m.arrive();api.go(front);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){api.menu('解南倉守軍','只擊退拒停戰的府外守軍。民市不納入交鋒；也可原路回軍帳整備。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!prepared()||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.chengduSeal?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginChengduSeal(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.chengduSeal)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回軍帳',48,92,()=>api.go(origin)],...[window.YangpingFreightUI?.departurePoint()].filter(Boolean)];
  if(p.heard!==true)points.push(['劉璋',53,58,()=>talk([
   ['劉璋','城裡還有兵，也有老弱。'],
   ['劉璋','我若扛起最後一面旗，第一個挨餓的不是我。']
  ],'heard')]);
  else if(p.briefed!==true)points.push(['府吏',73,33,()=>talk([
   ['府吏','南倉守軍拒絕收兵。'],
   ['府吏','官印未交之前，先把官倉和民市隔開。']
  ],'briefed')]);
  else if(!won(p)){
   if(p.marketMarked!==true)points.push(['劃民市',26,43,()=>talk([
    ['市民','買賣的攤棚在左，別把官倉的糧與我們混作一冊。'],
    ['府吏','民市按原線留出，守兵不可由攤棚穿過。']
   ],'marketMarked')]);
   if(p.granaryMarked!==true)points.push(['劃官倉',73,33,()=>talk([
    ['府吏','南倉庫簿只記官糧；右邊另留軍務口。'],
    ['府吏','官倉和民市的記號各自保存，不把官糧混進民市。']
   ],'granaryMarked')]);
   if(prepared(p))points.push(['迎敵',73,33,challenge]);
  }else if(p.witnessed!==true)points.push(['核公簿',53,58,()=>talk([
   ['府吏','守兵退去只是止了眼前交鋒，官印還沒交。'],
   ['府吏','官倉庫簿與民市紀錄已分列，城民在場見證；請劉璋本人到案前。']
  ],'witnessed')]);
  else if(p.sealPlaced!==true)points.push(['劉璋',53,58,()=>talk([
   ['劉璋','庫簿與城民都在場。別讓明日市上只剩新官說話。'],
   ['劉璋','官印由我放在公案上，請在場諸人見證。']
  ],'sealPlaced')]);
  else if(p.closed!==true)points.push(['劉備',53,58,()=>talk([
   ['劉備','照舊開市。巴郡、北關送來的簿子連著看。'],
   ['劉備','補糧北上漢中另議，不在成都先加新賦。']
  ],'closed')]);
  else{
   points.push(['府吏',53,58,()=>say('府吏','劉璋本人已在公案交印，民市照舊，未加新賦；官印只記在公簿，不再交一次。')]);
   points.push(['民市棚',26,43,()=>say('市民','還照原日開市，官倉另外登冊。')]);
  }
  return {image:'成都城郊-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成成都城郊當前的公簿交代。');
  api.end();api.render();
  if(flag==='closed')api.notice('成都交印完成：民市照舊，不加新賦；可留在城郊，或另行前往陽平。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
