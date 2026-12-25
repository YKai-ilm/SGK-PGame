'use strict';
window.JiangkouRollCallUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',origin='襄樊外圍',front='江口荒渡',prefix='jiangkou-roll-call:',closure='ferry-liaison-readback-v1';
 const names=['關羽','關平','周倉'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=(s=read())=>s.storyEvents?.jiangkouRollCall||{};
 const eligible=(s=read())=>window.SWALLOW_CAMPAIGN===true&&(s.storyFaction||s.faction||'蜀')==='蜀'&&window.XiangfanLettersUI?.completed()===true;
 const ownsScene=name=>name===front&&eligible()&&progress().arrived===true;
 const ready=p=>p.arrived===true&&p.ferrymanHeard===true&&p.listAsked===true;
 const checked=(p,name)=>{
  const r=p.entries?.[name];
  return !!r&&r.checked===true&&r.state==='待查'&&r.match==='未合';
 };
 const checkedAll=p=>ready(p)&&names.every(n=>checked(p,n));
 const completed=()=>ownsScene(front)&&checkedAll(progress())&&progress().closed===closure;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function save(s,flag){
  s.storyEvents??={};
  const p=s.storyEvents.jiangkouRollCall??={};
  if(names.includes(flag)){
   p.entries={...(p.entries&&typeof p.entries==='object'&&!Array.isArray(p.entries)?p.entries:{}),[flag]:{state:'待查',match:'未合',checked:true}};
  }else p[flag]=flag==='closed'?closure:true;
  localStorage.setItem(key,JSON.stringify(s));
 }
 function departurePoint(){
  if(!eligible())return null;
  return ['赴荒渡',79,72,()=>{
   if(api.state.scene!==origin||!eligible())return;
   api.menu('沿陸路赴江口荒渡','驛報記下南路分流，可沿岸走到荒渡查舊冊。不是登船，亦可暫緩。',[
    ['確認赴荒渡',()=>{
     const s=read();if(api.state.scene!==origin||!eligible(s))return;
     if(progress(s).arrived!==true){window.JingzhouClassic?.requireIn(s,'white');save(s,'arrived');}api.go(front);
    }],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 const sources={
  關羽:'關羽的舊簿記過身邊幾隊，目前沒有核實他所在的回報。',
  關平:'關平另有一本名簿，渡冊與來訊對不上；不能沿用關羽那一欄。',
  周倉:'周倉的名字還在舊冊，沒有本人位置的新紀錄，不能把他附在別人下面。'
 };
 function openBooks(){
  const p=progress();if(!ownsScene(api.state.scene)||!ready(p))return;
  api.menu('舊渡名冊','關羽、關平、周倉三份分查。就算同在一本舊冊，也不代表去向相同。',[
   ...names.map(name=>[name+(checked(p,name)?'・已查':'・查冊'),()=>{
    if(!ownsScene(api.state.scene)||!ready(progress()))return;
    if(checked(progress(),name))return say('聯絡官',name+'目前仍待查，消息未合；已分冊，不重複登記。');
    talk([['舊渡名冊',sources[name]],['聯絡官',name+'單獨登記：待查，消息未合。不得填成被俘、陣亡或已救回。']],name);
   }]),
   ['返回渡邊',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回襄樊',48,91,()=>api.go(origin)],...[window.MaichengRoutesUI?.departurePoint()].filter(Boolean)];
  if(!p.ferrymanHeard)points.push(['守渡人',27,49,()=>talk([
   ['守渡人','昨夜渡船換了人。'],
   ['守渡人','丟的是荊州重鎮，不是一隊斷後兵能換回來的。']
  ],'ferrymanHeard')]);
  else if(!p.listAsked)points.push(['聯絡官',76,46,()=>talk([
   ['聯絡官','關將軍身邊只剩幾隊。關平與周倉的消息未合。'],
   ['聯絡官','先標三份簿，不把三人的去向合填。']
  ],'listAsked')]);
  else {
   points.push(['查舊冊',39,58,openBooks]);
   if(checkedAll(p))points.push(['聯絡官',76,46,()=>completed()?say('聯絡官','三份簿照舊分著：各自待查，消息未合。夜渡只是另聽來訊，這裡不開船。'):talk([
    ['聯絡官','城裡仍是吳軍。三人已各自在舊冊標待查，沒有誰被這份冊子判了死訊。'],
    ['聯絡官','點船之前先查名冊；我要的是他們在哪，不是靠猜寫一紙死訊。夜渡尚待別報。']
   ],'closed')]);
  }
  return {image:'江口荒渡-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),p=progress(s),flag=action.slice(prefix.length);
  const valid=flag==='ferrymanHeard'?p.arrived===true&&p.ferrymanHeard!==true:
   flag==='listAsked'?p.arrived===true&&p.ferrymanHeard===true&&p.listAsked!==true:
   flag==='closed'?checkedAll(p)&&p.closed!==closure:names.includes(flag)&&ready(p)&&!checked(p,flag);
  if(window.JingzhouClassic&&!JingzhouClassic.ready('white')||!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||!valid)throw Error('請完成江口荒渡目前的分冊或覆問。');
  save(s,flag);api.end();api.render();
  if(flag==='closed')api.notice('江口失守完成：三人各列待查，消息未合；可詢麥城外消息，不在此登船。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
