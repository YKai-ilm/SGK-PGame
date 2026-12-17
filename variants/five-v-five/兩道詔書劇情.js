'use strict';
window.SouthernDecreesUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='白帝城・託孤',office='成都尚書臺',prefix='southern-decrees:';
 const receipts=Object.freeze({east:'wu-eastern-crossing',south:'nanzhong-mountain-post'});
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.southernDecrees||{};
 function succession(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(v=>v&&v!=='蜀')||window.BaidiTestamentUI?.completed()!==true)return null;
  const p=window.BaidiTestamentUI.result?.();
  return p?.succession==='劉禪'&&typeof p.caseRun==='string'&&p.caseRun&&typeof p.yilingRun==='string'&&p.yilingRun?{caseRun:p.caseRun,yilingRun:p.yilingRun}:null;
 }
 const same=(a,b)=>a&&b&&a.caseRun===b.caseRun&&a.yilingRun===b.yilingRun;
 const eligible=(s=read())=>{const handoff=succession(s),p=progress(s);return !!handoff&&(p.arrived!==true||!!same(p.handoff,handoff));};

 const here=name=>api.state.scene===name&&city().scene===name;
 const ownsScene=name=>name===office&&eligible()&&progress().arrived===true;
 const briefed=p=>p.arrived===true&&p.heard===true&&p.advised===true;
 const sent=(p,route)=>!!Object.hasOwn(receipts,route)&&p.sent?.[route]===receipts[route];
 const ready=p=>briefed(p)&&sent(p,'east')&&sent(p,'south');
 const completed=()=>ownsScene(office)&&ready(progress())&&progress().closed==='separate-dispatches-read-back-v1';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,action)=>api.talk(lines,prefix+action);
 function save(s,p){s.storyEvents??={};s.storyEvents.southernDecrees=p;localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴尚書臺',73,71,()=>{
   if(!eligible()||!here(origin))return;
   let open=true;
   api.menu('另程赴成都尚書臺','白帝託付已完成。可另循回蜀陸路到成都尚書臺，不開整座成都城；亦可稍後再去。',[
    ['確認赴尚書臺',()=>{
     if(!open)return;open=false;const s=read();if(!eligible(s)||!here(origin))return;
     const p=progress(s);if(p.arrived!==true)save(s,{arrived:true,handoff:succession(s)});api.go(office);
    }],
    ['稍後再去',()=>{open=false;}]
   ]);
  }];
 }
 function draft(route){
  const s=read(),p=progress(s);
  if(!here(office)||!eligible(s)||!briefed(p)||!Object.hasOwn(receipts,route))return;
  const east=route==='east';
  if(sent(p,route))return say('使節',east?'送吳的書已交東渡，仍待回音，不重送。':'問南中的書已交山驛，仍待回音，不重送。');
  if(!east&&!sent(p,'east'))return say('諸葛亮','可先查山驛問路文書，但照議先遣使通吳，再交南中文書；兩份不要混冊。');
  let open=true;
  api.menu(east?'東務案・送吳書':'南中問路案・送山驛',east?
   '從東渡交送通使書；不是吳方已有回信，也不發兵。':
   '從山驛分問路稅與郡吏去向；只送問書，不徵糧、不出兵。',[
   [east?'確認送東渡':'確認送山驛',()=>{
    if(!open)return;open=false;
    const now=progress();if(!eligible()||!here(office)||!briefed(now)||sent(now,route)||(!east&&!sent(now,'east'))||now.closed)return;
    talk(east?[
     ['使節','通使書已交東渡使團；簿上只記送出。'],
     ['尚書','吳方未回書，軍情不因這封書算結案。']
    ]:[
     ['使節','問路書交山驛，分問路稅與郡吏去向。'],
     ['尚書','這紙只問情況，不徵商旅糧，不把南中當成已平。']
    ],route);
   }],
   ['稍後再送',()=>{open=false;}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回白帝',50,90,()=>{if(here(office)&&eligible())api.go(origin);}]];
  if(!p.heard)points.push(['劉禪',51,44,()=>talk([
   ['劉禪','荊州那邊的信不必叫我立刻回兵。'],
   ['劉禪','南中送信說路稅重，另一封又說郡吏棄城，怎會都是真的？']
  ],'heard')]);
  else if(!p.advised)points.push(['諸葛亮',51,44,()=>talk([
   ['諸葛亮','一張紙寫名分，另一張寫誰管路。'],
   ['諸葛亮','先與吳通使，讓南中百姓不必替兩處軍事添糧。']
  ],'advised')]);
  else{
   points.push(['東務案',75,49,()=>draft('east')],['南中問路案',23,49,()=>draft('south')]);
   if(ready(p))points.push(['使節',51,44,()=>completed()?say('使節','東渡與山驛各有一份，兩邊仍分開等回信；不重送，也不動商旅。'):talk([
    ['使節','送吳的書從東渡走，問南中的書從山驛走。'],
    ['使節','兩事分回，不牽連地方商旅。']
   ],'closed')]);
  }
  points.push(...(window.LushuiTriageUI?.officePoints()||[]));
  return {image:'成都尚書臺-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,b=city().active,s=read(),p=progress(s),flag=action.slice(prefix.length);
  const allowed={heard:p.arrived===true&&!p.heard,advised:p.arrived===true&&p.heard===true&&!p.advised,east:briefed(p)&&!sent(p,'east'),south:briefed(p)&&sent(p,'east')&&!sent(p,'south'),closed:ready(p)&&!p.closed};
  if(!here(office)||!eligible(s)||p.closed||!Object.hasOwn(allowed,flag)||!allowed[flag]||a?.action!==action||a.index!==a.lines.length-1||b?.action!==action||b.index!==a.index)throw Error('請在成都尚書臺讀完目前這一筆，兩封詔書各自保存。');
  const next={...p};
  if(Object.hasOwn(receipts,flag))next.sent={...p.sent,[flag]:receipts[flag]};
  else next[flag]=flag==='closed'?'separate-dispatches-read-back-v1':true;
  save(s,next);api.end();api.render();
  if(flag==='closed')api.notice('兩道詔書已分送；東渡和山驛回報各核，不等於都已回覆。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
