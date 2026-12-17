'use strict';
window.OldPostParoleUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='瀘水渡口',post='南中舊驛',prefix='old-post-parole:';
 const proofs={first:'rout-record-and-name',second:'guide-route-and-post-ledger'};
 const receipts={first:'first-release-to-fields',second:'second-release-route-explained'};
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.oldPostParole||{};
 function previous(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(v=>v&&v!=='蜀')||window.LushuiTriageUI?.completed()!==true)return null;
  const r=window.LushuiTriageUI.result?.(),p=s.storyEvents?.lushuiTriage;
  return typeof r?.runId==='string'&&r.runId&&r.runId===p?.wonRun&&p.closed===r.runId&&r.patientBoatDone===true&&r.waterGuidesReturned===2&&r.mengHuoTalkPending===true?r.runId:null;
 }
 function eligible(s=read()){const run=previous(s),p=progress(s);return !!run&&(Object.keys(p).length===0||p.lushuiRun===run);}
 const here=n=>api.state.scene===n&&city().scene===n;
 const ownsScene=n=>n===post&&eligible()&&progress().arrived===true;
 const check=(p,k)=>p?.proofs?.[k]===proofs[k];
 const release=(p,k)=>check(p,k)&&p?.released?.[k]===receipts[k];
 const ready=p=>p.arrived===true&&release(p,'first')&&release(p,'second')&&p.heardMeng===true&&p.heardZhuge===true;
 function result(s=read()){
  const p=progress(s);
  return eligible(s)&&ready(p)&&p.closed==='meng-huo-declined-surrender-record-v1'?{lushuiRun:p.lushuiRun,firstReleased:true,secondReleased:true,mengHuoSurrendered:false}:null;
 }
 const completed=()=>!!result();
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,step)=>api.talk(lines,prefix+step);
 function save(s,p){s.storyEvents??={};s.storyEvents.oldPostParole=p;localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴南中舊驛',72,69,()=>{
   if(!here(origin)||!eligible())return;
   const run=previous();let open=true;
   api.menu('另循陸路赴南中舊驛','瀘水醫工已交代可另處同談。往舊驛是陸路，不搭渡船、不入山寨；可先留在瀘水。',[
    ['確認赴舊驛',()=>{if(!open)return;open=false;const s=read();if(!here(origin)||!eligible(s)||previous(s)!==run)return;
     const p=progress(s);if(!p.arrived)save(s,{...p,arrived:true,lushuiRun:run});api.go(post);} ],
    ['稍後再去',()=>{open=false;}]
   ]);
  }];
 }
 const evidence={
  first:[['管驛人','這是第一回的驛簿：孟獲一行兵敗後入營。此簿另記，與瀘水放回兩名識水道人不是同一件事。'],['軍記吏','押送人與孟獲本人已對過名。先照此簿核人，不把放行當降書。']],
  second:[['嚮導','第二回是我把路交錯，領人誤入營道。這與上次戰敗不同，請對過驛冊。'],['軍記吏','引路記號與進營簿相符，第二回另冊。查清哪裡走錯，不先責打或扣人。']]
 };
 const voices={
  first:[['軍記吏','第一回依驛簿點人，讓隨行兵士回耕地。'],['孟獲','第一次放行，我帶這一隊出門，沒有在名簿上署降。']],
  second:[['管驛人','第二回已核對嚮導和進營冊；不是重複放一次。'],['孟獲','這一回我照第二份簿帶人出營，嚮導的錯路另查，不靠打罰了事。']]
 };
 function confirmRelease(which){
  const p=progress();if(!here(post)||!eligible()||!check(p,which)||release(p,which)||(which==='second'&&!release(p,'first'))||p.closed)return;
  const run=p.lushuiRun,first=which==='first';let open=true;
  api.menu(first?'第一回・確認縱放':'第二回・確認縱放',first?'按第一冊放人回耕，不發降書。':'按第二冊放人，不把嚮導交錯的路併入第一冊。',[
   ['確認放行',()=>{if(!open)return;open=false;const live=progress();if(here(post)&&eligible()&&live.lushuiRun===run&&check(live,which)&&!release(live,which)&&(first||release(live,'first')))talk(voices[which],'release-'+which);}],
   ['稍後放行',()=>{open=false;}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回瀘水',51,90,()=>{if(here(post)&&eligible())api.go(origin);}]];
  if(!check(p,'first'))points.push(['核第一冊',25,47,()=>talk(evidence.first,'proof-first')]);
  else if(!release(p,'first'))points.push(['第一回放行',77,52,()=>confirmRelease('first')]);
  else if(!check(p,'second'))points.push(['核第二冊',25,47,()=>talk(evidence.second,'proof-second')]);
  else if(!release(p,'second'))points.push(['第二回放行',77,52,()=>confirmRelease('second')]);
  else if(!p.heardMeng)points.push(['孟獲',25,47,()=>talk([
   ['孟獲','第一次入你營是兵敗，第二次是我的嚮導把路交錯。兩回你開門放人，是要我欠你兩回？']
  ],'heardMeng')]);
  else if(!p.heardZhuge)points.push(['諸葛亮',77,52,()=>talk([
   ['諸葛亮','你不欠我。第一回把兵放回耕地；第二回請你查清嚮導為何帶錯，莫急著處置他。']
  ],'heardZhuge')]);
  else if(!p.closed)points.push(['孟獲',25,47,()=>talk([
   ['軍記吏','兩次放行另冊，沒有降表。來日去處要另問。'],
   ['孟獲','我帶俘兵回家，不帶你替我擬的降表。下一回過寨，先看看地裡能不能收糧。']
  ],'closed')]);
  else if(completed())points.push(['管驛人',25,47,()=>say('管驛人','兩次放行各有一冊，孟獲未降。此地仍可原路回瀘水，不另開山寨。')]);
  points.push(...[window.NanzhongReunionUI?.departurePoint()].filter(Boolean));
  return {image:'南中舊驛-v1.webp',points};
 }
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const a=api.state.active,b=city().active,s=read(),p=progress(s),step=flag.slice(prefix.length);
  const allow={
   'proof-first':!check(p,'first'),'release-first':check(p,'first')&&!release(p,'first'),
   'proof-second':release(p,'first')&&!check(p,'second'),'release-second':release(p,'first')&&check(p,'second')&&!release(p,'second'),
   heardMeng:release(p,'first')&&release(p,'second')&&!p.heardMeng,
   heardZhuge:p.heardMeng===true&&release(p,'first')&&release(p,'second')&&!p.heardZhuge,closed:ready(p)
  };
  if(!here(post)||!eligible(s)||!p.arrived||p.closed||!Object.hasOwn(allow,step)||!allow[step]||a?.action!==flag||a.index!==a.lines.length-1||b?.action!==flag||b.index!==a.index)throw Error('請在南中舊驛讀完當前查冊或放行。');
  const next={...p};
  if(step.startsWith('proof-')){const k=step.slice(6);next.proofs={...p.proofs,[k]:proofs[k]};}
  else if(step.startsWith('release-')){const k=step.slice(8);next.released={...p.released,[k]:receipts[k]};}
  else next[step]=step==='closed'?'meng-huo-declined-surrender-record-v1':true;
  save(s,next);api.end();api.render();
  if(step==='closed')api.notice('營門兩縱已分冊。孟獲未降，尚未開放山寨，可原路回瀘水。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,result};
})();
