'use strict';
window.HuarongReliefUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',camp='赤壁水寨',road='華容道',prefix='huarong-relief:';
 const phases=['arrived','scouted','helmet','identified','cleared','closed'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.huarongRelief?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.RedCliffsEscortUI?.completed()===true;
 const ownsScene=name=>name===road&&eligible()&&phases.includes(phase());
 const completed=()=>ownsScene(road)&&phase()==='closed';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,next){s.storyEvents.huarongRelief={...s.storyEvents.huarongRelief,phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴華容',42,63,()=>{
   if(!eligible()||api.state.scene!==camp)return;
   api.menu('赴華容道','沿陸路去華容道查問逃難車，可暫留水寨，也能原路往返。',[
    ['確認赴華容道',()=>{if(!eligible()||api.state.scene!==camp)return;const s=read();if(!phases.includes(phase(s)))save(s,'arrived');api.go(road);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function leavePassage(){
  if(!ownsScene(road)||api.state.scene!==road)return;
  if(completed())return say('前哨','這段退路已留給逃難者。遠處道路未開放，可循原路回水寨。');
  if(phase()!=='cleared')return;
  api.menu('確認留出退路','讓已辨認的逃難車通行，不追截、不判誰被放走、被俘或陣亡。',[
   ['確認留路',()=>{if(ownsScene(road)&&api.state.scene===road&&phase()==='cleared')talk([
    ['前哨','已退開路口，請逃難的百姓先過。'],
    ['旁白','華容留有退路。放走、被俘或陣亡，皆不由先前戰鬥中的退場判定。']
   ],'closed');}],
   ['稍後確認',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const now=phase(),points=[['回水寨',50,91,()=>api.go(camp)],...[window.JianglingCouncilUI?.departurePoint()].filter(Boolean)];
  switch(now){
   case 'arrived':points.push(['前哨',20,34,()=>talk([
    ['前哨','淤路上遺了軍盔，前行難辨身分。'],
    ['前哨','你們若要堵截，先辨識車上的逃難者。']
   ],'scouted')]);break;
   case 'scouted':points.push(['看軍盔',70,64,()=>talk([
    ['旁白','軍盔落在泥地，周邊只有混雜的車印。'],
    ['前哨','只看落盔不能認定是誰走過，先向旁邊等候的車問清。']
   ],'helmet')]);break;
   case 'helmet':points.push(['問逃難者',83,31,()=>talk([
    ['逃難者','車上是同行避難的鄉親，只求留出一段路。'],
    ['前哨','這輛車是逃難百姓，不能把泥地的軍盔算在他們身上。']
   ],'identified')]);break;
   case 'identified':points.push(['劉備',32,43,()=>talk([
    ['劉備','主戰已過，戰後還有人要活著出去。'],
    ['劉備','先留條安全的路給他們；荊南諸郡也在等誰先開口。']
   ],'cleared')]);break;
   case 'cleared':case 'closed':points.push([now==='closed'?'看退路':'確認留路',59,23,leavePassage]);break;
  }
  return {image:'華容道-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),next=action.slice(prefix.length),i=phases.indexOf(phase(s));
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||i<0||phases[i+1]!==next)throw Error('請先完成華容道目前的交代。');
  save(s,next);api.end();api.render();
  if(next==='closed')api.notice('已留路讓逃難車通行，華容餘路完成。可循原路返水寨。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
