'use strict';
window.JianglingCouncilUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',road='華容道',landing='江陵南渡',prefix='jiangling-council:';
 const phases=['arrived','briefed','heard','letters','consulted','filed'];
 const counties=['武陵','長沙','桂陽','零陵'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=(s=read())=>s.storyEvents?.jianglingCouncil||{};
 const allRead=d=>counties.every(n=>d.readReplies?.[n]===true);
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.HuarongReliefUI?.completed()===true&&window.HuarongClassic?.readyForJiangling()!==false;
 const ownsScene=name=>name===landing&&eligible()&&phases.includes(progress().phase);
 const completed=()=>{const p=progress();return ownsScene(landing)&&p.phase==='filed'&&allRead(p);};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,p){s.storyEvents.jianglingCouncil=p;localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴南渡',75,63,()=>{
   if(!eligible()||api.state.scene!==road)return;
   api.menu('赴江陵南渡','由岸路另赴江陵南渡，不走遠處未開的道路，也不上船。可暫留華容道。',[
    ['確認赴江陵南渡',()=>{if(!eligible()||api.state.scene!==road)return;const s=read(),p=progress(s);if(!phases.includes(p.phase))save(s,{phase:'arrived',readReplies:{}});api.go(landing);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function showReplies(){
  if(!ownsScene(landing)||api.state.scene!==landing||!['letters','consulted','filed'].includes(progress().phase))return;
  const p=progress();
  api.menu('四郡回函','各郡回函分開看；回音不等於同意歸附。書吏在此登記，不領走任何文書。',[
   ...counties.map(name=>[name+(p.readReplies?.[name]?'（已查）':''),()=>{
    if(!ownsScene(landing)||api.state.scene!==landing)return;
    const body=name==='長沙'?'長沙有回函，信內另夾一張空白田契；沒有填寫，也未交割。':name+'已有回音，另列一筆；不以這封回函代認同意歸附。';
    if(progress().readReplies?.[name])return say('書吏',body);
    talk([['書吏',body]],'reply:'+name);
   }]),['稍後再看',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[
   ['看石階',29,33,()=>say('旁白','石階只到近岸。使節另走江路，玩家此處不上船、不渡江。')],
   ['回華容',50,91,()=>api.go(road)],
   ...[window.SouthernValleyUI?.departurePoint()].filter(Boolean)
  ];
  switch(p.phase){
   case 'arrived':points.push(['魯肅',21,44,()=>talk([
    ['魯肅','江北退了，江上還有浮屍。'],
    ['魯肅','兩軍若先爭城門，辛苦打來的這口氣就白費了。']
   ],'briefed')]);break;
   case 'briefed':points.push(['劉備',43,50,()=>talk([
    ['劉備','江北是兩家一起守住的。'],
    ['劉備','荊南四郡遭兵久矣，先問百姓願不願歸，再說地界。']
   ],'heard')]);break;
   case 'heard':points.push(['書吏',78,36,()=>talk([
    ['書吏','武陵、長沙、桂陽、零陵各有回音。'],
    ['書吏','四封信一樣重。可再逐封看過，不能合成一封降書。']
   ],'letters')]);break;
   case 'letters':
    points.push(['看回函',89,43,showReplies]);
    if(allRead(p))points.push(['魯肅',21,44,()=>talk([
     ['魯肅','使節仍走江路。'],
     ['魯肅','至於婚盟，兩家若同意，當面議定，不拿百姓作信物。']
    ],'consulted')]);
    break;
   case 'consulted':points.push(['書吏',78,36,()=>talk([
    ['書吏','四郡已各自登記。'],
    ['書吏','先在渡口安營，不動其他郡縣的通行。']
   ],'filed')]);break;
   case 'filed':points.push(['看回函',89,43,showReplies],['書吏',78,36,()=>say('書吏','四份回函已各自記下。渡口不改通行，婚盟也未在此決定。')]);break;
  }
  return {image:'江陵南渡-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),p=progress(s),next=action.slice(prefix.length),i=phases.indexOf(p.phase);
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1)throw Error('請先完成南渡當前的交代。');
  if(next.startsWith('reply:')){
   const name=next.slice(6);
   if(p.phase!=='letters'||!counties.includes(name)||p.readReplies?.[name])throw Error('這份回函已登記或尚未交由查閱。');
   p.readReplies={...p.readReplies,[name]:true};
  }else{
   if(i<0||phases[i+1]!==next||(['consulted','filed'].includes(next)&&!allRead(p)))throw Error('請先與各人談完，並分開查閱四郡回函。');
   p.phase=next;
  }
  save(s,p);api.end();api.render();
  if(next==='filed')api.notice('四郡回函已分開登記，渡口按原路往返。未決定婚盟，也未開新通路。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
