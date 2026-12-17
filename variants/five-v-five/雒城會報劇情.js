'use strict';
window.LuochengConferenceUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',from='雒城山徑',tent='雒城軍帳',prefix='luocheng-conference:';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=(s=read())=>s.storyEvents?.luochengConference||{};
 function outcome(){
  if(window.SWALLOW_CAMPAIGN!==true||window.LuochengSignalUI?.completed()!==true)return null;
  const fate=window.LuochengSignal?.fate();
  return fate==='recovering'||fate==='deadConfirmed'?fate:null;
 }
 const ownsScene=name=>name===tent&&!!outcome()&&progress().arrived===true;
 const completed=()=>ownsScene(tent)&&['briefed','ordered','northSent','eastSent','closed'].every(k=>progress()[k]===true);
 function save(s,next){s.storyEvents??={};s.storyEvents.luochengConference={...progress(s),[next]:true};localStorage.setItem(key,JSON.stringify(s));}
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function departurePoint(){
  if(!outcome())return null;
  return ['赴軍帳',50,63,()=>{
   if(api.state.scene!==from||!outcome())return;
   api.menu('赴軍帳','可沿山徑到軍帳會報，也可稍後再去。軍帳只送信，不調動隊伍。',[
    ['確認赴軍帳',()=>{
     if(api.state.scene!==from||!outcome())return;
     const s=read();if(progress(s).arrived!==true)save(s,'arrived');api.go(tent);
    }],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function dispatch(dir){
  const north=dir==='northSent',label=north?'北路':'東路';
  const p=progress();
  if(api.state.scene!==tent||!ownsScene(tent)||p.briefed!==true||p.ordered!==true)return;
  if(p[dir]===true){
   const received=dir==='northSent'?window.MachaoLetterUI?.completed()===true:window.BajunParleyUI?.completed()===true;
   return say('軍吏',received?label+'後續回報已入另冊；原信不重送。':label+'的信已送出，尚待回報，不再重送。');
  }
  api.menu(label+'文書',north?'沿葭萌守北路，各處按原籍分守，照料沿路民戶。':'東往巴郡，先議安民，再由沿路守將自定去留。',[
   ['確認送'+label,()=>{
    const now=progress();
    if(api.state.scene!==tent||!ownsScene(tent)||now.briefed!==true||now.ordered!==true||now[dir]===true)return;
    talk([
     ['傳令兵',north?'這份信走葭萌北路，和東路文書分開。':'這份信往巴郡，和北路文書分開。'],
     ['傳令兵',label+'的信現在送出。回報須另等。']
    ],dir);
   }],
   ['暫不送信',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回山徑',50,91,()=>api.go(from)]];
  if(p.briefed!==true)points.push(['軍吏',47,42,()=>talk([
   ['軍吏','地圖上前後兩條路都可送信。東面從巴郡來，北面經葭萌，不必拿同一批人去守兩處。'],
   ['軍吏',outcome()==='recovering'?'龐統仍在休養，已記入本次會報，不請他帶傷到場。':'軍籍已核龐統陣亡，本次會報沿用原紀錄。']
  ],'briefed')]);
  else if(p.ordered!==true)points.push(['劉備',78,50,()=>talk([
   ['劉備','會合的信各送一份。'],
   ['劉備','沿路若有願降的守將，先議安民，再議他自己的去留。']
  ],'ordered')]);
  else {
   points.push([p.northSent===true?'北路已送':'北路托盤',15,41,()=>dispatch('northSent')]);
   points.push([p.eastSent===true?'東路已送':'東路托盤',23,51,()=>dispatch('eastSent')]);
   if(p.northSent===true&&p.eastSent===true)points.push(['軍吏',47,42,()=>{
    if(completed()){
     const east=window.BajunParleyUI?.completed()===true,north=window.MachaoLetterUI?.completed()===true;
     return say('軍吏',east||north?('後續回報分冊：東路'+(east?'已到':'未到')+'，北路'+(north?'已到':'未到')+'。原信不重送。'):'東、北兩封信已記送出；不是已收到回報。不再重送。');
    }
    talk([
     ['軍吏','兩份文書分開記。現在都是已送出，還沒有任何一路回報。'],
     ['軍吏','東路往巴郡，北路守葭萌。取成都之前，還要等兩路都得回報。']
    ],'closed');
   }]);
  }
  const bajun=window.BajunParleyUI?.departurePoint();if(bajun)points.push(bajun);
  const northern=window.MachaoLetterUI?.headquartersPoints()||[];points.push(...northern);
  const chengdu=window.ChengduSealUI?.departurePoint();if(chengdu)points.push(chengdu);
  return {image:'雒城軍帳-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),p=progress(s),next=action.slice(prefix.length);
  const valid=next==='briefed'||(p.briefed===true&&(next==='ordered'||(p.ordered===true&&
   (next==='northSent'||next==='eastSent'||(next==='closed'&&p.northSent===true&&p.eastSent===true)))));
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||!valid||p[next]===true)throw Error('請先完成雒城會報當前文書。');
  save(s,next);api.end();api.render();
  if(next==='closed')api.notice('雒城會報完成：東、北兩路送信完畢，尚待回報。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
