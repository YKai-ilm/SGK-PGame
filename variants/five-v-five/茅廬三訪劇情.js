'use strict';
window.LongzhongVisitsUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',prefix='longzhong-visits:',road='新野鄉路',outside='隆中茅廬外',hall='隆中草堂';
 const phases=['first','firstDone','second','mapReady','secondDone','third','invited','promised'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.longzhongVisits?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.XinyeReliefUI?.completed()===true;
 const ownsScene=name=>[outside,hall].includes(name)&&eligible()&&phases.includes(phase())&&(name===outside||['invited','promised'].includes(phase()));
 const completed=()=>eligible()&&phase()==='promised';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 const move=name=>()=>api.go(name);
 function save(s,next){s.storyEvents.longzhongVisits={phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function leave(){
  if(!ownsScene(outside)||api.state.scene!==outside)return;
  api.go(road);
  if(JSON.parse(localStorage.getItem(cityKey)||'{}').scene!==road)return;
  const s=read(),now=phase(s);
  if(now==='firstDone'||now==='secondDone'){save(s,now==='firstDone'?'second':'third');api.render();}
 }
 function departurePoint(){
  if(!eligible()||window.XinyeClassic?.ready('tanxi')===false)return null;
  return ['赴隆中',74,18,()=>{
   if(!eligible()||api.state.scene!==road||window.XinyeClassic?.ready('tanxi')===false)return;
   const headings={second:'再訪茅廬',third:'第三次拜訪'};
   const caption=headings[phase()]||'前往茅廬';
   api.menu(caption,'從新野鄉路走訪隆中茅廬，也可以暫緩。',[
    ['確認赴隆中',()=>{if(!eligible()||api.state.scene!==road||window.XinyeClassic?.ready('tanxi')===false)return;const s=read();if(!phases.includes(phase(s)))save(s,'first');api.go(outside);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function child(){
  switch(phase()){
   case 'first':return talk([
    ['童子','先生今日不在。若為求教而來，便請另日再訪。'],
    ['劉備','如此不敢久候，先循原路回新野鄉路。']
   ],'firstDone');
   case 'second':return talk([
    ['童子','先生又不在，這回托我留圖，請客人先在門外看。'],
    ['劉備','圖只在此看看，不會帶走。']
   ],'mapReady');
   case 'mapReady':return say('童子','留圖就在門外，請自行上前看。');
   case 'third':return talk([
    ['童子','先生第一次不在，第二次托我留圖，今天才在草堂。'],
    ['童子','請自行到草堂門前拜見，來時的鄉路仍可返回。']
   ],'invited');
   case 'firstDone':case 'secondDone':return say('童子','今日不再重問。請先回新野鄉路，另次再主動來訪。');
   default:return say('童子',completed()?'先生已談過隨軍參謀的事，草堂與回程仍可走。':'先生在草堂，請自門前進去。');
  }
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const now=phase();
  if(name===outside){
   const points=[['回鄉路',50,91,leave],['童子',20,42,child]];
   if(now==='mapReady')points.push(['看留圖',37,36,()=>talk([
    ['旁白','門外案上留了一張圖，這趟只在原處察看。'],
    ['劉備','看過了。圖仍留原處，下次再當面請教先生。']
   ],'secondDone')]);
   if(['invited','promised'].includes(now))points.push(['入草堂',34,36,move(hall)]);
   return {image:'隆中茅廬外-v1.webp',points};
  }
  return {image:'隆中草堂-v1.webp',points:[
   ['回茅廬外',50,91,move(outside)],
   ['諸葛亮',29,48,()=>now==='invited'?talk([
    ['諸葛亮','爭一城只需敢進；要讓一城人願意留，需要先答得出天下從哪裡裂開。'],
    ['劉備','先為百姓留一條可走的路。其餘地圖上的線，請先生教我慢慢畫。'],
    ['諸葛亮','我可隨軍參謀，但田裡未收的糧，不能用一紙計策便算有了。']
   ],'promised'):say('諸葛亮','隨軍參謀之約已說定。從原路回去，先照應百姓。')]
  ]};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const next=action.slice(prefix.length),s=read(),active=api.state.active;
  const transition={firstDone:[outside,'first'],mapReady:[outside,'second'],secondDone:[outside,'mapReady'],invited:[outside,'third'],promised:[hall,'invited']};
  const prior=Object.hasOwn(transition,next)?transition[next]:null;
  if(!prior||!ownsScene(prior[0])||api.state.scene!==prior[0]||phase(s)!==prior[1]||active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先完成此次茅廬拜訪的交代。');
  save(s,next);api.end();api.render();
  if(next==='promised')api.notice('諸葛亮已答應隨軍參謀，茅廬三訪完成。可原路回新野鄉路；此段不更動隊伍。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
