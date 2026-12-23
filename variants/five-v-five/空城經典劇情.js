'use strict';
window.EmptyCityEpisode=(()=>{
 const D=EmptyCityData,pk='sgk-swallow-interface-preview-v1',read=()=>JSON.parse(localStorage.getItem(pk)||'{}');
 const prior=()=>window.SWALLOW_CAMPAIGN===true?window.JietingPlansUI?.result():null;
 const identity=p=>p&&[p.qishanRun,p.runId,p.order,p.supplyRecord].every(v=>typeof v==='string'&&v);
 const same=(a,b)=>identity(a)&&identity(b)&&['qishanRun','runId','order','supplyRecord'].every(k=>a[k]===b[k]);
 const progress=()=>{const p=read().storyEvents?.emptyCity;return same(p?.prior,prior())?p:null;};
 const required=()=>window.JietingPlansUI?.progress()?.emptyCityVersion===1;
 const complete=()=>!!progress()&&D.index(progress())===D.steps.length;
 const readyForChencang=()=>!required()||complete();
 function advance(scene,id){
  const r=prior();if(!identity(r))return false;
  const s=read(),old=s.storyEvents?.emptyCity;if(old&&!same(old.prior,r))return false;
  const p=old||{version:1,prior:r,receipts:[]},next=D.steps[D.index(p)];
  if(!next||next.id!==id||next.scene!==scene)return false;
  p.receipts.push(id);s.storyEvents??={};s.storyEvents.emptyCity=p;localStorage.setItem(pk,JSON.stringify(s));return true;
 }
 const available=()=>window.SWALLOW_CAMPAIGN===true&&!!window.JietingPlansUI?.progress();
 const retail=city=>['西城','xicheng'].includes(city)&&available()?{tier:3,weapons:['blade','spear','axe','bow'],goods:[{id:'redHeartPill',name:'赤心丹',price:30}],horse:'驛馬'}:null;
 return {prior,progress,required,complete,readyForChencang,advance,available,retail};
})();
(()=>{
 const D=EmptyCityData,M=EmptyCityEpisode,U=JietingPlansUI,old={...U},ck='sgk-swallow-xuzhou-story-v1';let api;
 const saved=()=>JSON.parse(localStorage.getItem(ck)||'{}');
 const here=n=>api?.state.scene===n&&saved().scene===n;
 const owns=n=>M.available()&&(Object.hasOwn(D.scenes,n)||D.rooms.some(r=>n==='西城・'+r));
 const move=n=>()=>{if(here(api.state.scene)&&owns(api.state.scene))api.go(n);};
 const flag=(p,id)=>'empty-city:'+encodeURIComponent(p.runId)+':'+id;
 const talk=step=>{const p=M.prior();if(!p||!here(step.scene)||D.steps[D.index(M.progress())]?.id!==step.id)return;api.talk(D.lines(step,p),flag(p,step.id));};
 function room(name){
  const id=name.slice(3),base=SharedInteriorScenes.find(b=>b.id===id);
  if(id==='民居')return {image:'許昌市坊民居-v1.webp',points:[['居民',29,34,()=>api.talk([['居民','山城耕地少，糧倉要留好通路。收糧的人走上街，客人可在井邊問路。']])],['離開',50,91,move(D.town)]]};
  if(!base)return null;
  const npc=id==='縣衙'?'府吏':base.npc;
  const act=()=>{
   if(['武器店','防具店','道具店'].includes(id)){api.shopTalk(id,'xicheng',npc,'城中備有尋常裝備與行旅用品，請看貨架。');return;}
   if(['客棧','編輯所'].includes(id)){api.service(id,'xicheng');return;}
   if(id==='驛站'){api.menu('驛丞','城外接街亭山路。護糧軍務須在縣衙交接，此處可以問路休腳。',[['問路',()=>api.talk([['驛丞','出南門循石路回街亭；城樓石階在城內東側。別走到車馬運糧的窄道上。']])],['留下',()=>{}]]);return;}
   if(id==='役所'){api.menu('書吏','戶籍與日常編籍在此受理；軍情到縣衙查問。',[['編輯所',move('西城・編輯所')],['城中近況',()=>api.talk([['書吏',M.complete()?'各戶已核明，糧車有人接應。街坊仍可照常往返。':'城中各戶自有名籍，運糧車不占住戶的門。']])],['留下',()=>{}]]);return;}
   api.talk([[npc,M.complete()?'人糧交接已畢，軍吏留有本次摘要，回訪不重發軍功。':'此處辦理西城軍民交接。普通戶籍請往役所。']]);
  };
  return {image:base.image,points:[[npc,base.npcX||50,base.npcY||29,act],['離開',base.exitX,base.exitY,move(D.town)]]};
 }
 U.install=c=>{api=c;old.install(c);if(window.ClassicStoryArt&&typeof document==='object')ClassicStoryArt.install(c.state);};U.ownsScene=n=>owns(n)||old.ownsScene(n);
 U.scene=n=>{
  if(!owns(n)){const s=old.scene(n);if(s&&n==='街亭石口')s.points.push(['西城',77,76,()=>{if(here(n))api.go(D.outer);}]);return s;}
  let s;
  if(n===D.town)s={image:D.city.image,points:D.city.points.map(([label,x,y,target])=>[label,x,y,move(target==='@tower'?D.tower:target==='@outer'?D.outer:'西城・'+target)])};
  else if(D.scenes[n])s={image:D.scenes[n].image,points:D.scenes[n].exits.map(([label,x,y,to])=>[label,x,y,move(to)])};
  else s=room(n);
  const p=M.prior(),next=p?D.steps[D.index(M.progress())]:null;
  if(next?.scene===n){s.points=s.points.filter(q=>!(n===D.hall&&q[0]==='府吏'));s.points.push([next.label,...next.at,()=>talk(next)]);}
  else if(n===D.outer||n===D.tower||n===D.hall)s.points.push(['問軍情',...(n===D.tower?[30,59]:[38,63]),()=>api.talk([['軍士',!p?'街亭軍務尚未會報，城中可先探路整備。':next?'接著請往'+next.scene+'，找'+next.label+'。':'魏軍已退，人糧已核。回街亭接原後勤線，無須再演一次空城。']])]);
  return s;
 };
 U.finish=action=>{
  if(!action?.startsWith('empty-city:'))return old.finish(action);
  const p=M.prior(),step=D.steps[D.index(M.progress())],expected=step&&p?D.lines(step,p):null;
  const full=a=>a?.action===action&&a.index===expected?.length-1&&JSON.stringify(a.lines)===JSON.stringify(expected);
  if(!step||!p||action!==flag(p,step.id)||!here(step.scene)||!full(api.state.active)||!full(saved().active)||!M.advance(step.scene,step.id))throw Error('請在對應場所讀完這段交代。');
  api.end();api.render();if(M.complete())api.notice('西城人糧已交接。可回街亭，循後勤線改道陳倉。');return true;
 };
 if(window.ClassicStoryArt)ClassicStoryArt.register('empty-city',a=>{
  if(!a?.action?.startsWith('empty-city:'))return null;const step=D.steps.find(s=>s.id===a.action.split(':').at(-1));return step?.art?{image:step.art,title:'孔明空城撫琴'}:null;
 });
})();
