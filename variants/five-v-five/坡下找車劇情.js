'use strict';
window.ChangbanRescue=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',gate='樊城南門外',path='長坂坡下',rear='坡下後隊';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.changbanRescue||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.FanchengEvacuationUI?.completed()===true;
 const won=(p=progress())=>!!p.checked&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.changbanRescue??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const visit=()=>edit((_,p)=>{if(locationState().scene!==gate||p.arrived)return false;p.arrived=true;return true;});
 function advance(flag){return edit((_,p)=>{
  const here=locationState().scene,allow={scattered:p.arrived&&here===path,detour:p.scattered&&here===path,fence:p.detour&&here===path,checked:p.fence&&here===path,childDelivered:p.reached&&won(p)&&here===rear};
  if(!allow[flag]||p[flag])return false;p[flag]=true;return true;
 });}
 function reach(){return edit((_,p)=>{if(!won(p)||p.reached||locationState().scene!==rear)return false;p.reached=true;return true;});}
 const matches=id=>{const p=progress();return eligible()&&p.checked===true&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.checked||p.wonRun||locationState().scene!==path)throw Error('先走籬路查看落輪，再接戰。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?path:gate;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {gate,path,rear,eligible,progress,won,visit,advance,reach,matches,begin,cancel,settle,land};
})();
window.ChangbanRescueUI=(()=>{
 let api,busy=false,crossing=false;
 const m=ChangbanRescue,{gate,path,rear,eligible,progress,won}=m,prefix='changban-rescue:';
 const ownsScene=name=>[path,rear].includes(name)&&eligible()&&(name===path&&progress().arrived===true||name===rear&&won()&&(progress().reached===true||crossing));
 const say=(who,line)=>api.talk([[who,line]]),talk=(lines,next)=>api.talk(lines,prefix+next);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴長坂坡下',52,20,()=>{if(api.state.scene!==gate||!eligible())return;
   api.menu('沿坡旗找車','就坡下尋找後隊，或先循原路整備。此路不通橋頭。',[
    ['確認赴長坂坡下',()=>{if(api.state.scene===gate&&eligible()){m.visit();api.go(path);}}],['稍後再去',()=>{}]
   ]);
  }];
 }
 function challenge(){
  const g=FiveVFiveGame,s=g.read();if(s.battle){location.href='index.html?campaign=1';return;}
  const plan=g.changbanPlan(s);
  if(plan.error){api.notice(plan.error);return;}
  const party=plan.displaced?'本戰趙雲將暫代'+plan.displaced+'；此人不參戰，退場後回原格。':plan.active?'本戰沿用趙雲原戰格與狀態。':'趙雲只在本戰加入，結束後回原位。';
  api.menu('接應坡下百姓','曹純、張郃的追兵已至。'+party+'若要另調陣，可取消並循原路回編輯所。',[
   ['開始作戰',()=>start(plan)],['稍作整備',()=>{}]
  ]);
 }
 function start(plan){
  if(!ownsScene(path)||api.state.scene!==path||busy||!progress().checked||won())return;
  let run;
  const g=FiveVFiveGame;
  try{run=m.begin();g.beginChangbanRescue(run,plan);busy=true;api.end();location.href='index.html?campaign=1';}
  catch(e){busy=false;if(run&&!g.read().battle?.changbanRescue)m.cancel(run);api.notice('尚未接戰：'+e.message);}
 }
 function deliver(){
  if(!ownsScene(path)||api.state.scene!==path||!won())return;
  if(progress().reached){api.go(rear);return;}
  api.menu('護送孩子','沿先前找到的籬路送到坡下後隊，不赴橋頭。',[
   ['送孩子到後隊',()=>{if(!ownsScene(path)||api.state.scene!==path||!won())return;crossing=true;try{api.go(rear);if(m.reach())api.render();}finally{crossing=false;}}],
   ['稍候再走',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress();
  if(name===rear)return {image:'坡下後隊接應處-v1.webp',points:[
   ['回坡下',50,91,()=>api.go(path)],
   ...[window.ChangbanRollCallUI?.departurePoint()].filter(Boolean),
   ['查看名冊',42,42,()=>say('軍士','這是後隊暫記之冊。人的下落不能憑這一眼定案。')],
   ['趙雲',24,36,()=>say('趙雲',p.childDelivered?'孩子已在後隊。糜夫人的下落仍待名冊。':'接應的人在右側，請將孩子交給他們。')],
   ['交接孩子',76,33,()=>p.childDelivered?say('軍士','孩子已在後隊，不會重複登記。'):talk([
    ['趙雲','孩子已送到後隊。'],
    ['趙雲','糜夫人的下落，還要等坡下名冊核完，不能拿一場勝負代替。']
   ],'childDelivered')]
  ]};
  const points=[
   ['回樊城南門',50,91,()=>api.go(gate)],
   ['趙雲',39,42,()=>p.scattered?say('趙雲','三處後隊要沿坡找，不要循敵騎的方向。'):talk([
    ['趙雲','後隊散在三處，我先從坡下往回找。'],
    ['趙雲','孩子若隨車，不可沿敵騎的方向直追。']
   ],'scattered')]
  ];
  if(p.scattered)points.push(['鄉民',24,35,()=>p.detour?say('鄉民','籬路可繞開驚馬，再沿土溝查看。'):talk([
   ['鄉民','木輪落在土溝。'],['鄉民','前面有驚馬，還能從那道籬笆繞進去。']
  ],'detour')]);
  if(p.detour)points.push(['查看籬路',11,29,()=>p.fence?say('旁白','籬邊小徑已查過，可沿土溝到落輪處。'):talk([['旁白','從籬邊繞開驚馬，回到土溝的另一側。']],'fence')]);
  if(p.fence)points.push(['查看落輪',86,45,()=>p.checked?say('趙雲','車輪已查過，接應口在前方。'):talk([
   ['旁白','木輪仍陷在土溝，籬路確能繞過。'],['趙雲','先守住接應口，再送孩子到後隊。']
  ],'checked')]);
  if(p.checked)points.push(won(p)?[p.reached?'回坡下後隊':'護送孩子',64,24,deliver]:['迎敵',64,24,challenge]);
  return {image:'長坂坡下-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成坡下當前的交代。');
  api.end();api.render();if(flag==='childDelivered')api.notice('孩子已在坡下後隊。其他未回者仍待確認，可循原路返回。');return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed:()=>eligible()&&won()&&progress().childDelivered===true};
})();
