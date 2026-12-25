'use strict';
window.XuduPlumUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='xudu-plum:',outer='下邳城外',road='赴許都驛路',town='許昌城內',office='許都官署門前',court='許都青梅庭';
 const shops=[['武器店',83,30],['防具店',92,38],['道具店',85,66]];
 const ward='許昌市坊',home='許昌市坊民居';
 const services=[['役所',32,28],['驛站',69,37],['客棧',26,54],['編輯所',11,66]];
 const shopScene=id=>'許昌・'+id;
 const serviceIds=new Map(services.map(([id])=>[shopScene(id),id]));
 const shopIds=new Map(shops.map(([id])=>[shopScene(id),id]));
 const phases=['departed','heard','routed'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.xuduPlum?.phase;
 const available=()=>window.SWALLOW_CAMPAIGN===true&&window.XiapiGateUI?.chapterCompleted()===true;
 const ownsScene=n=>([road,town,office,court,ward,home].includes(n)||shopIds.has(n)||serviceIds.has(n))&&available()&&phases.includes(phase());
 const completed=()=>available()&&phase()==='routed';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 const move=n=>()=>api.go(n);
 function departurePoint(){
  if(!available())return null;
  return ['赴許都',29,50,()=>{
   if(!available()||api.state.scene!==outer)return;
   api.menu('青梅聞雷','劉備打算到許都交代徐州後續。可先留在下邳；赴許都後也能照原路返回。',[
    ['確認赴許都',()=>{
     if(!available()||api.state.scene!==outer)return;
     const s=read();
     if(!phases.includes(phase(s))){s.storyEvents.xuduPlum={phase:'departed'};localStorage.setItem(key,JSON.stringify(s));}
     api.go(road);
    }],['稍後再去',()=>{}]
   ]);
  }];
 }
 function scene(name){
  if(!ownsScene(name))return null;
  if(name===road)return {image:'平原驛道-v1.webp',points:[['入許昌',51,38,move(town)],['回下邳',50,90,move(outer)]]};
  if(name===town)return {image:'許昌城內-v1.webp',points:[
   ['去官署',32,29,move(office)],['往市坊',67,20,move(ward)],['市井',69,48,()=>say('城中居民','此地是許昌，也有人稱許都。官署在西側街口；日常役所與客棧要沿街往市坊。')],
   ...shops.map(([id,x,y])=>[id,x,y,move(shopScene(id))]),['回驛路',50,91,move(road)]
  ]};
  if(name===ward)return {image:'許昌市坊-v1.webp',points:[
   ...services.map(([id,x,y])=>[id,x,y,move(shopScene(id))]),['民居',66,69,move(home)],['回內城',50,91,move(town)]
  ]};
  if(name===home)return {image:'許昌市坊民居-v1.webp',points:[
   ['居民',29,34,()=>say('城中居民',phase()==='routed'?'聽說官署議事已散。市坊照常開門，出城還是要循驛路走。':'家中靠織布過活。辦戶籍去市坊役所，官署與青梅庭不管這些日常事。')],['回市坊',50,91,move(ward)]
  ]};
  if(serviceIds.has(name)){
   const id=serviceIds.get(name),base=window.SharedInteriorScenes.find(s=>s.id===id);
   return {image:base.image,points:[
    [base.npc,base.npcX,base.npcY,()=>id==='役所'?say('書吏','此處辦理城內戶籍與旅人登記。主線官署在內城，這裡不重辦軍令。'):id==='驛站'?api.menu('許昌驛丞','城內驛站辦理日常行旅；城外的劇情驛舍另循官署東廊前往。',[['循原路到驛路',move(road)],['留下',()=>{}]]):api.service(id,'xuchang')],
    ['回市坊',base.exitX,base.exitY,move(ward)]
   ]};
  }
  if(shopIds.has(name)){
   const id=shopIds.get(name),base=window.SharedInteriorScenes.find(s=>s.id===id);
   return {image:base.image,points:[
    [base.npc,base.npcX,base.npcY,()=>api.shopTalk(id,'xuchang',base.npc,'許昌市集有尋常貨品，閣下可慢慢挑。')],
    ['回許昌城內',base.exitX,base.exitY,move(town)]
   ]};
  }
  if(name===office)return {image:'許都官署門前-v1.webp',points:[['入青梅庭',60,39,move(court)],['回城內',50,91,move(town)]]};
  const now=phase(),points=[
   ['回官署',50,91,move(office)],
   ['點名廊',22,24,()=>say('旁白','廊下有人在點名，這裡不是出入青梅庭的路。')],
   ['曹操',34,55,()=>phase()==='departed'?talk([
    ['曹操','你走過幾座城，總見過能當英雄的人。何不說一二？'],
    ['劉備','可開城門讓人逃難的，未必坐高位；上了高臺的，也未必記得城下有誰。'],
    ['旁白','庭外雷驟，侍者進來收去杯案。這一問沒有落到名冊上。']
   ],'heard'):say('旁白','杯案已收，不再重問。')]
  ];
  if(now==='heard')points.push(['內侍',80,45,()=>talk([
   ['內侍','出庭往東，別走近侍點名的廊道。有人有話，要在驛舍當面說。'],
   ['劉備','東廊的方向記下了。我們先在庭外等候，不擾了通報。']
  ],'routed')]);
  if(now==='routed')points.push(window.XuduPassageUI?.courtPoint()||['看東廊',89,49,()=>say('旁白','已辨出往東的廊道。')]);
  return {image:'許都青梅庭-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const next=action.slice(prefix.length),s=read(),active=api.state.active;
  const before=next==='heard'?'departed':next==='routed'?'heard':null;
  if(!ownsScene(court)||api.state.scene!==court||!before||phase(s)!==before||active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先完成青梅庭當前的交代。');
  s.storyEvents.xuduPlum={phase:next};localStorage.setItem(key,JSON.stringify(s));api.end();api.render();
  if(next==='routed')api.notice('已辨明東廊方向，青梅聞雷完成。可自行從東廊去許都外驛，也可由原路離庭。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
