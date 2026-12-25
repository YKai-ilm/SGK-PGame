'use strict';
window.XuduPassageUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='xudu-passage:',court='許都青梅庭',post='許都外驛',room='許都外驛驛舍',road='徐州方向驛道';
 const phases=['arrived','heard','checked','passed','warned'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.xuduPassage?.phase;
 const index=(s=read())=>phases.indexOf(phase(s));
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.XuduPlumUI?.completed()===true;
 const ownsScene=name=>[post,room,road].includes(name)&&eligible()&&index()>=(name===road?3:0);
 const completed=()=>eligible()&&phase()==='warned';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 const move=n=>()=>api.go(n);
 function save(s,next){s.storyEvents.xuduPassage={phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function courtPoint(){
  return ['往東廊',89,49,()=>{
   if(!eligible()||api.state.scene!==court)return;
   const s=read();if(index(s)<0)save(s,'arrived');
   api.go(post);
  }];
 }
 function leave(){
  if(!eligible()||api.state.scene!==post||index()<2)return;
  const s=read();if(index(s)===2)save(s,'passed');
  api.go(road);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  if(name===room)return {image:'共用室內場景/驛站-v1.webp',points:[
   ['回外驛',50,91,move(post)],
   ['內侍',26,25,()=>index()===0?talk([
    ['內侍','衣中有信。它不只是一封信；讀給不該聽的人，便再也沒有送信人。'],
    ['劉備','不必將同伴名字寫在紙上。趁赴徐州的文書還有效，我們先離開。'],
    ['內侍','到外驛只出示原有的通行文書，不要把密信交給守吏。']
   ],'heard'):say('內侍','這話只在此間說過。密信並未登入公簿，出關仍只憑原有文書。')]
  ]};
  if(name===road)return {image:'平原驛道-v1.webp',points:[
   ['回許都',50,90,move(post)],
   ...(window.XuzhouSplitUI?.roadPoints()||[]),
   ['問驛卒',69,45,()=>index()===3?talk([
    ['驛卒','車冑已封徐州城門。去城下只為引出受困的同伴，不必滯留。'],
    ['劉備','先記下消息。這文書只許過驛，不能憑它帶兵入城。']
   ],'warned'):say('驛卒','先前已說明：徐州城門仍封著。可自己赴外驛查看，也可從原路回許都。')]
  ]};
  const p=index(),points=[
   ['回庭院',49,91,move(court)],
   ['入驛舍',26,35,move(room)],
   ['驗文書',64,23,()=>{
    if(index()===0){say('驛卒','原有文書須另由我查驗；要見驛舍的人，請先進驛舍。');return;}
    if(index()>1){say('驛卒','原有文書已驗。許你走驛路，不准帶兵入城。');return;}
    talk([
     ['驛卒','請出示原本赴徐州的通行文書。其他私信不必交給我。'],
     ['劉備','只憑原有文書過驛，不帶兵入城。'],
     ['驛卒','文書驗妥。要出關，請自行走前面的驛道。']
    ],'checked');
   }]
  ];
  if(p>=2)points.push(['走驛道',83,16,leave]);
  return {image:'許都外驛-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const next=action.slice(prefix.length),s=read(),active=api.state.active;
  const transitions={heard:[room,'arrived'],checked:[post,'heard'],warned:[road,'passed']};
  const route=Object.hasOwn(transitions,next)?transitions[next]:null;
  if(!route||!ownsScene(route[0])||api.state.scene!==route[0]||phase(s)!==route[1]||active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先完成當前外驛交代。');
  save(s,next);api.end();api.render();
  if(next==='warned')api.notice('已記下徐州封門消息，衣帶出關完成。可自行赴徐州外驛，也可循原路回許都。');
  return true;
 }
 return {install:c=>api=c,ownsScene,courtPoint,scene,finish,completed};
})();
