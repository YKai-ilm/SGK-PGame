'use strict';
window.XuzhouSealUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='xuzhou-seal:',palace='城主府';
 const phases=['entrusted','recorded','sealed','news'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.xuzhouSeal||{};
 const index=(p=progress())=>phases.indexOf(p.phase);
 const eligible=()=>{
  if(window.SishuiEvac?.eligible()!==true)return false;
  const p=SishuiEvac.progress();
  return p.handed===true&&p.placed===true&&p.checked===true&&typeof p.wonRun==='string'&&!!p.wonRun;
 };
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function augment(name,points){
  if(name!==palace||!eligible())return;
  const phase=index();
  if(phase===-1)points.push(['陶謙',50,20,()=>talk([
   ['陶謙','百姓渡過泗水，我心中才稍安。如今城務紛亂，願將徐州託付玄德。'],
   ['劉備','使君厚意，備不敢輕受。先把尚未返城的百姓登記清楚，安置之事不可遺漏。']
  ],'entrusted')]);
  if(phase===0)points.push(['登公簿',30,48,()=>talk([
   ['劉備','將尚未返城者列入公簿，請書吏接續查訪。船家已確認那兩個孩子與家人團聚，不要再列為失散。'],
   ['糜竺','名冊已核對，後續尋訪另記，不會因交印就算辦完。']
  ],'recorded')]);
  if(phase===1)points.push(['見交印',50,20,()=>talk([
   ['陶謙','這方府印所繫，是一城百姓。願玄德善護徐州。'],
   ['劉備','備當盡力安民，不負所託。'],
   ['府吏','公簿與名冊俱在。我與糜竺在此見證，府印完成交接。']
  ],'sealed')]);
  if(phase===2)points.push(['小沛報',72,48,()=>talk([
   ['糜竺','小沛來報，呂布一行求借館舍歇宿，還請玄德定奪。'],
   ['劉備','先記下來報，待前往問明原委，再議如何接待。今日既未允諾留宿，亦不變更城防。']
  ],'news')]);
  if(phase>=2)points.push(['查公簿',30,62,()=>say('府吏',phase===3?'府印已交接一次，小沛求宿的消息也已記下。未返城者繼續查訪。':'府印已交接，不必再辦。還可向糜竺詢問小沛來報。')]);
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),next=phases.indexOf(flag),active=api.state.active,s=read(),before=index(s.storyEvents?.xuzhouSeal||{});
  if(!eligible()||api.state.scene!==palace||next<0||(before!==next-1&&before!==next)||
   active?.action!==action||active.index!==active.lines.length-1)throw Error('請先完成府內前一項交接。');
  if(before!==next){s.storyEvents.xuzhouSeal={phase:flag};localStorage.setItem(key,JSON.stringify(s));}
  api.end();api.render();
  if(flag==='news')api.notice('徐州交印已完成。小沛來報只作記錄，尚未決定留宿，也未前往小沛。');
  return true;
 }
 return {install:c=>api=c,augment,finish,progress,completed:()=>eligible()&&index()===3};
})();
