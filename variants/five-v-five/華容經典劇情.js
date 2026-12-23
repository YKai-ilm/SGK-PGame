'use strict';
window.HuarongClassic=(()=>{
 const D=HuarongClassicData,pk='sgk-swallow-interface-preview-v1',read=()=>JSON.parse(localStorage.getItem(pk)||'{}');
 const available=()=>window.SWALLOW_CAMPAIGN===true&&window.RedCliffsEscortUI?.completed()===true&&!!read().storyEvents?.huarongRelief;
 // Actual reunion and roll-call, not a collected hero card or a battle formation.
 const companion=()=>window.GuchengDrumsUI?.completed()===true;
 const progress=()=>read().storyEvents?.huarongClassic||null;
 const required=()=>read().storyEvents?.huarongRelief?.classicVersion===1;
 const complete=()=>D.index(progress())===D.steps.length;
 const readyForJiangling=()=>!required()||complete();
 const next=()=>D.steps[D.index(progress())];
 const canRead=step=>available()&&companion()&&step&&(!step.needsCivilians||HuarongReliefUI.completed());
 function advance(scene,id){
  const step=next();if(!canRead(step)||step.id!==id||step.scene!==scene)return false;
  const s=read();s.storyEvents??={};const p=s.storyEvents.huarongClassic??={version:1,receipts:[]};p.receipts.push(id);
  localStorage.setItem(pk,JSON.stringify(s));return true;
 }
 return {available,companion,progress,required,complete,readyForJiangling,next,canRead,advance};
})();
(()=>{
 const D=HuarongClassicData,M=HuarongClassic,U=HuarongReliefUI,old={...U},ck='sgk-swallow-xuzhou-story-v1';let api;
 const saved=()=>JSON.parse(localStorage.getItem(ck)||'{}');
 const here=n=>api?.state.scene===n&&saved().scene===n;
 const owns=n=>M.available()&&Object.hasOwn(D.scenes,n);
 const move=n=>()=>{if(here(api.state.scene))api.go(n);};
 const talk=step=>{if(here(step.scene)&&M.next()?.id===step.id&&M.canRead(step))api.talk(step.lines,'huarong-classic:'+step.id);};
 U.install=c=>{api=c;old.install(c);if(window.ClassicStoryArt&&typeof document==='object')ClassicStoryArt.install(c.state);};
 U.ownsScene=n=>owns(n)||old.ownsScene(n);
 U.scene=n=>{
  let s=owns(n)?{image:D.scenes[n].image,points:D.scenes[n].exits.map(([label,x,y,to])=>[label,x,y,move(to)])}:old.scene(n);
  if(!s)return s;
  if(n===D.road){s.points.push(['軍議帳',29,76,move(D.hall)]);if(M.complete()||D.index(M.progress())>=3)s.points.push(['華容山口',71,76,move(D.pass)]);}
  if(n===D.road||owns(n)){
   const step=M.next();if(step?.scene===n&&M.canRead(step))s.points.push([step.label,...step.at,()=>talk(step)]);
   else if(owns(n))s.points.push(['軍士',50,72,()=>api.talk([['軍士',M.complete()?'華容軍務已回帳覆明，沿原路回訪即可，不再重演。':!M.companion()?'尚無古城相認與點名的軍報，先核實關將軍的行程。':step?.needsCivilians&&!U.completed()?'先查明華容道的民車，讓百姓安全通行，再問探路軍士。':'接著請到'+step.scene+'找'+step.label+'。']])]);
  }
  return s;
 };
 U.finish=action=>{
  if(!action?.startsWith('huarong-classic:'))return old.finish(action);
  const step=M.next(),full=a=>step&&a?.action===action&&a.index===step.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(step.lines);
  if(!step||action!=='huarong-classic:'+step.id||!here(step.scene)||!full(api.state.active)||!full(saved().active)||!M.advance(step.scene,step.id))throw Error('請在對應場所讀完當前的華容交代。');
  api.end();api.render();if(M.complete())api.notice('華容軍務已覆命。可沿原路回華容道，自行赴江陵南渡。');return true;
 };
 if(window.ClassicStoryArt)ClassicStoryArt.register('huarong',a=>{if(!a?.action?.startsWith('huarong-classic:'))return null;const step=D.steps.find(s=>s.id===a.action.slice(16));return step?.art?{image:step.art,title:step.id==='block'?'華容攔道':'關羽義釋曹操'}:null;});
})();
