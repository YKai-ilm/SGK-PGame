'use strict';
window.YilingRetreat=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='閬中東征營',front='夷陵山林';
 const names=['關羽','關平','周倉'];
 const cases={
  rescue:{path:'river',fates:['rescued','captured','rescued'],sources:['river-guan-medical','river-ping-prison-list','river-zhou-medical'],recover:['關平']},
  captives:{path:'prison',fates:['captured','captured','rescued'],sources:['post-guan-witness','post-ping-witness','post-zhou-return'],recover:['關羽','關平']},
  loss:{path:'loss',fates:['dead','dead','dead'],sources:['rear-guan-fall','rear-ping-fall','rear-zhou-fall'],recover:[]}
 };
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.yilingRetreat;
 function previous(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(f=>f&&f!=='蜀'))return null;
  const z=window.LangzhongWatchUI?.result(),m=window.MaichengRoutesUI?.result(),a=s.storyEvents?.chengduAccession,c=s.storyEvents?.maichengRoutes?.closed;
  if(!z||z.subject!=='張飛'||!['rescued','deadConfirmed'].includes(z.status)||typeof z.ticket!=='string'||!z.ticket||
   !m||!Object.hasOwn(cases,m.jingzhou)||!c||typeof c.runId!=='string'||!c.runId||a?.runId!==c.runId||a.jingzhou!==m.jingzhou)return null;
  const b=cases[m.jingzhou],same=(map,expected)=>!!map&&Object.keys(map).length===names.length&&names.every((n,i)=>map[n]===expected[i]);
  if(m.path!==b.path||c.path!==b.path||c.jingzhou!==m.jingzhou||!same(m.fates,b.fates)||!same(c.fates,b.fates)||!same(c.sources,b.sources))return null;
  return {caseRun:c.runId,branch:m.jingzhou,watchTicket:z.ticket,watchStatus:z.status};
 }
 const matchesCase=(p,prior)=>!!p&&!!prior&&Object.entries(prior).every(([k,v])=>p[k]===v);
 const canEnter=()=>{const s=read(),p=progress(s),prior=previous(s);return !!prior&&(!p||matchesCase(p,prior));};
 const bound=(s=read())=>matchesCase(progress(s),previous(s));
 const prepared=(p=progress())=>!!p&&p.heard===true&&p.ordered===true&&p.trailChecked===true;
 const won=(p=progress())=>prepared(p)&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 const rearClear=p=>won(p)&&p.retreatTaken===p.wonRun&&p.rearCount===p.wonRun;
 const need=p=>cases[p.branch]?.recover||[];
 const proved=p=>rearClear(p)&&(need(p).length?need(p).every(n=>p.recovered?.[n]===p.wonRun):p.lossChecked===p.wonRun);
 const completed=()=>{const p=progress();return bound()&&proved(p)&&p.branchReport===p.wonRun&&p.closed===p.wonRun;};
 function result(){
  if(!completed())return null;const p=progress(),b=cases[p.branch];
  return {caseRun:p.caseRun,branch:p.branch,wonRun:p.wonRun,fates:Object.fromEntries(names.map((n,i)=>[n,need(p).includes(n)?'rescued':b.fates[i]])),inCare:[...need(p)]};
 }
 function edit(fn){const s=read(),p=progress(s);if(!bound(s))return false;const changed=fn(s,p);if(changed!==false)localStorage.setItem(key,JSON.stringify(s));return changed;}
 function arrive(){
  const s=read(),p=progress(s),prior=previous(s);
  if(city().scene!==origin||!prior||p&&!matchesCase(p,prior))return false;
  if(!p){s.storyEvents.yilingRetreat={...prior};window.LateClassic?.requireIn(s,'yilingRetreat');localStorage.setItem(key,JSON.stringify(s));}
  return true;
 }
 function advance(flag){return edit((_,p)=>{
  if(window.LateClassic?.required('yilingRetreat')?!LateClassic.allow('yilingRetreat',flag,city().scene):city().scene!==front)return false;
  if(flag.startsWith('recover:')){
   const n=flag.slice(8);if(!rearClear(p)||!need(p).includes(n)||p.recovered?.[n]===p.wonRun)return false;
   p.recovered={...(p.recovered||{}),[n]:p.wonRun};return true;
  }
  const early=['heard','ordered','trailChecked'],allowed={heard:true,ordered:p.heard===true,trailChecked:p.heard===true&&p.ordered===true,retreatTaken:won(p),rearCount:won(p)&&p.retreatTaken===p.wonRun,lossChecked:rearClear(p)&&p.branch==='loss',branchReport:proved(p),closed:proved(p)&&p.branchReport===p.wonRun};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag])return false;
  const next=early.includes(flag)?true:p.wonRun;if(p[flag]===next)return false;p[flag]=next;return true;
 });}
 const matches=id=>{const p=progress();return bound()&&prepared(p)&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(window.LateClassic?.allow('yilingRetreat','battle',city().scene)===false||!prepared(p)||p.wonRun||city().scene!==front)throw Error('請先核實山林的撤離線。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  const p=progress();if(!bound()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  const battle=JSON.parse(localStorage.getItem('sgk-swallow-party-v1')||'null')?.battle;
  if(battle?.yilingRetreat?.runId!==id||battle.kind!=='story'||battle.outcome!==outcome)return false;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!bound()||!id||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=city();s.scene=outcome==='victory'?front:origin;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,front,progress,canEnter,bound,prepared,won,rearClear,need,proved,completed,result,arrive,advance,matches,begin,cancel,settle,land};
})();
window.YilingRetreatUI=(()=>{
 let api,busy=false;
 const m=YilingRetreat,{origin,front,progress,prepared,won,need,proved,completed}=m,prefix='yiling-retreat:';
 const ownsScene=name=>(name===front||window.LateClassic?.member('yilingRetreat',name))&&m.bound();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!m.canEnter())return null;
  return ['赴夷陵',68,25,()=>{
   if(api.state.scene!==origin||!m.canEnter())return;
   api.menu('沿陸路赴夷陵山林','閬中營務已覆報。另走山林，先查出退路；可稍後，亦可原路返回。',[
    ['確認赴夷陵',()=>{if(api.state.scene===origin&&m.arrive())api.go(front);}],
    ['暫緩出發',()=>{}]
   ]);
  }];
 }
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!prepared(progress())||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.yilingRetreat?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginYilingRetreat(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.yilingRetreat)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function walkShelf(){
  if(api.state.scene!==front||!ownsScene(front)||!won())return;
  api.menu('走右坡撤線','先讓押送隊沿已查乾坡退到林後接應點。不是進白帝，也可暫留查點。',[
   ['確認走撤線',()=>{if(api.state.scene===front&&ownsScene(front)&&won()&&progress().retreatTaken!==progress().wonRun)talk([
    ['斥候','按記過的右坡走，我們已過林口，沒有再追回戰場。'],
    ['護送軍士','前後兩列到林後接應處，名簿在，還要逐人清點。']
   ],'retreatTaken');}],
   ['暫留原地',()=>{}]
  ]);
 }
 const recovery=n=>[
  ['護送軍士','已核麥城原俘冊與這次名券，姓名都是'+n+'，不是用舊名冊猜人。'],
  ['醫營書吏',n+'已由使者送到岸邊，再由本營當面接入醫帳；暫不列出戰。']
 ];
 const replies={
  rescue:[['關平','囚簿在我手上，人已同使者下船。先把其餘俘虜在岸上點齊，別忙著擺酒。']],
  captives:[['軍信使','吳方允按名券交還關羽和關平；兩人已進醫營，得出醫營才可列出戰。']],
  loss:[['軍信使','沒有未回的三份囚券。撤回來的是傷員，山上三位故將仍按原訃報登記。']]
 };
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回閬中',46,88,()=>api.go(origin)]];
  if(!p.heard)points.push(['斥候',20,49,()=>talk([
   ['斥候','吳軍不急著應戰，林裡卻有一線亮光；再等一陣，返白帝的路要斷。'],
   ['斥候','先核右坡乾路，不能把林下火光當退路。']
  ],'heard')]);
  else if(!p.ordered)points.push(['劉備',43,54,()=>talk([
   ['劉備','我們不是為一張勝報來的。'],
   ['劉備','能送回的名帖與傷員都先送回，莫把誰的性命換成捷報。']
  ],'ordered')]);
  else if(!p.trailChecked)points.push(['核右坡',79,44,()=>talk([
   ['斥候','右坡石階現可下，林外接應處已指明。'],
   ['斥候','先記這一道乾路，真要撤還得等護送隊一同走，不是已送走。']
  ],'trailChecked')]);
  else if(!won(p))points.push(['迎敵',79,44,()=>api.menu('護住夷陵退線','這一仗只守護送隊退路。可原路回閬中整備。',[
   ['開始作戰',start],['稍作整備',()=>{}]
  ])]);
  else if(p.retreatTaken!==p.wonRun)points.push(['走撤線',79,44,walkShelf]);
  else if(p.rearCount!==p.wonRun)points.push(['點後隊',43,54,()=>talk([
   ['護送軍士','這是在右坡撤後的接應處。前後列和傷員已當面清點。'],
   ['參軍','醫帳及名帖分冊查，退回來的人只認親身交接。']
  ],'rearCount')]);
  else if(!proved(p)){
   if(p.branch==='loss')points.push(['核原簿',36,42,()=>talk([
    ['醫營書吏','到營的是傷員；三份原先相合訃報仍未變。'],
    ['參軍','不製作不存在的囚券，不把原簿的三人改作已回來。']
   ],'lossChecked')]);
   else for(const n of need(p))if(p.recovered?.[n]!==p.wonRun)points.push(['核'+n,n==='關羽'?27:67,39,()=>talk(recovery(n),'recover:'+n)]);
  }else if(p.branchReport!==p.wonRun)points.push([p.branch==='rescue'?'關平':'軍信使',36,42,()=>talk(replies[p.branch],'branchReport')]);
  else if(!completed())points.push(['參軍',36,42,()=>talk([
   ['參軍','護送隊已返營，吳方沒有交回荊州。'],
   ['參軍','白帝養傷留待另行；依麥城三人紀錄與這次實際接應，另立查俘案。']
  ],'closed')]);
  else points.push(['參軍',36,42,()=>say('參軍','退報已記，查俘仍另案。可自行確認前往白帝，或沿原路回閬中；不以這場撤退改寫俘冊。')]);
  const baidi=window.BaidiTestamentUI?.departurePoint();if(baidi)points.push(baidi);
  return {image:'夷陵山林-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成夷陵山林當前撤線與名帖查證。');
  api.end();api.render();
  if(flag==='closed')api.notice('夷陵退路完成：護送隊已核。可自行前往白帝接續，亦可原路返回；荊州與俘冊狀態保留。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,result:m.result};
})();
