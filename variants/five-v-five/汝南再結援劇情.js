'use strict';
window.RunanSupportUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='runan-support:',court='古城西門前庭',camp='汝南營地';
 const phases=['departed','listed','joined','heard'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=(s=read())=>s.storyEvents?.runanSupport||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.GuchengDrumsUI?.completed()===true;
 const ownsScene=name=>name===camp&&eligible()&&phases.includes(progress().phase);
 const completed=()=>eligible()&&progress().phase==='heard';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 const move=name=>()=>api.go(name);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴汝南',78,57,()=>{
   if(!eligible()||api.state.scene!==court)return;
   api.menu('汝南再結援','古城名簿已記下。可自行前往汝南營地再清點，也可暫留古城。',[
    ['確認赴汝南',()=>{
     if(!eligible()||api.state.scene!==court)return;
     const s=read();
     if(!phases.includes(progress(s).phase)){s.storyEvents.runanSupport={phase:'departed'};localStorage.setItem(key,JSON.stringify(s));}
     api.go(camp);
    }],['稍後再去',()=>{}]
   ]);
  }];
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[
   ['回古城',50,91,move(court)],
   ['傷者',22,35,()=>say('前隊','已抵營的傷者先安頓在此；還沒回來的人不擅自註銷。')],
   ['點名',25,43,()=>p.phase==='departed'?talk([
    ['劉備','此回相聚，先把走散的人一個個點清。沒回來的，也給他在名冊留一行。'],
    ['營中書吏','眼前到場的人照實登記；沒到的留待核對，不把缺席改作死訊。']
   ],'listed'):say('營中書吏','已記下現場與尚未回來的人，不重列、不替人報到。')]
  ];
  if(p.phase!=='departed')points.push(['趙雲',80,46,()=>p.phase==='listed'?talk([
   ['趙雲','白狼坡別後，路走了很久。若你今夜還缺一個護送百姓的人，我願留下。'],
   ['劉備','前些時在平原你還有白馬軍的軍務。如今你既願留下，便一同照料百姓。']
  ],'joined'):say('趙雲','我已答應留下。要同行，可以到編輯所自行安排，不必更動你目前的部署。')]);
  if(['joined','heard'].includes(p.phase))points.push(['驛卒',76,24,()=>p.phase==='joined'?talk([
   ['驛卒','劉荊州遣書來，新野尚有田野可用，但願合作的是人，不是空頭兵額。'],
   ['劉備','新野的邀約先記下。汝南的人手已清點，何時啟程往後再議。']
  ],'heard'):say('驛卒','劉荊州的新野邀約已傳達。可自行確認往新野鄉路，或沿來路回古城。')]);
  const xinye=window.XinyeReliefUI?.departurePoint();if(xinye)points.push(xinye);
  return {image:'汝南營地-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const next=action.slice(prefix.length),s=read(),p=progress(s),active=api.state.active;
  const before={listed:'departed',joined:'listed',heard:'joined'};
  if(!Object.hasOwn(before,next)||!ownsScene(camp)||api.state.scene!==camp||p.phase!==before[next]||active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先完成當前汝南交代。');
  if(next==='joined'){
   // Before claiming story availability, remember a legacy party/reserve entry, not a candidate created by the new flag.
   const saved=JSON.parse(localStorage.getItem(FiveVFiveGame.key)||'{}');
   const owned=(saved.shop?.heroes||[]).includes('趙雲')||['story','battle'].some(mode=>(s.unlocks?.[mode]?.heroes||[]).includes('趙雲'));
   if(!owned&&(saved.party?.some(u=>u.name==='趙雲')||Object.hasOwn(saved.reserves||{},'趙雲')))p.alreadyRostered=true;
  }
  p.phase=next;localStorage.setItem(key,JSON.stringify(s));api.end();api.render();
  if(next==='joined')api.notice('趙雲已答應留下。可到編輯所自行配置；目前上陣人員不變。');
  if(next==='heard')api.notice('已記下新野邀約，汝南再結援完成。可自行確認往新野鄉路，也可原路回古城。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
