'use strict';
window.MachaoLetterUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1', origin='雒城軍帳', gate='葭萌北口', prefix='machao-letter:';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=(s=read())=>s.storyEvents?.machaoLetter||{};
 const eligible=(s=read())=>window.SWALLOW_CAMPAIGN===true&&(s.storyFaction||s.faction||'蜀')==='蜀'&&window.LuochengConferenceUI?.completed()===true;
 const ownsScene=name=>name===gate&&eligible()&&progress().arrived===true;
 const agreed=(p=progress())=>['arrived','briefed','heard','signed','horsesLogged','agreed'].every(k=>p[k]===true);
 const completed=()=>eligible()&&agreed()&&progress().northReport===true;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function save(s,flag){s.storyEvents??={};const p=s.storyEvents.machaoLetter??={};
  if(flag==='agreed'){
   const name='馬超',g=window.FiveVFiveGame,saved=JSON.parse(localStorage.getItem(g.key)||'{}');
   const owned=(saved.shop?.heroes||[]).includes(name)||['story','battle'].some(mode=>(s.unlocks?.[mode]?.heroes||[]).includes(name));
   if(!owned&&(saved.party?.some(u=>u.name===name)||Object.hasOwn(saved.reserves||{},name)))p.alreadyRostered=true;
  }
  p[flag]=true;localStorage.setItem(key,JSON.stringify(s));
 }
 function headquartersPoints(){
  if(!eligible())return [];
  const list=[['赴北口',76,31,()=>{
   if(api.state.scene!==origin||!eligible())return;
   api.menu('接北路來書','沿北路步行到葭萌北口，和巴郡東路各管一冊。可暫緩，也可原路往返。',[
    ['確認赴北口',()=>{
     const s=read();if(api.state.scene!==origin||!eligible(s))return;
     if(progress(s).arrived!==true){window.JingShuClassic?.requireIn(s,'nightduel');save(s,'arrived');}
     api.go(gate);
    }],
    ['稍後再去',()=>{}]
   ]);
  }]];
  if(agreed())list.push([completed()?'北報已核':'核北路報',61,56,()=>{
   if(api.state.scene!==origin||!eligible()||!agreed())return;
   if(completed())return say('軍吏','葭萌北路的回報已入另冊，軍馬數與人名分開，不另重報。');
   talk([
    ['軍吏','葭萌北口本人署名，馬冊另列；議定北守，只把約定寫入軍簿。'],
    ['軍吏','北路回報現在入冊。兩路提到西門外會合，那是後續，不是已經到了。']
   ],'northReport');
  }]);
  return list;
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress(),points=[['回軍帳',49,92,()=>api.go(origin)]];
  if(p.briefed!==true)points.push(['守卒',47,29,()=>talk([
   ['守卒','北面來書，不掛成都旗。'],
   ['守卒','馬超一行在關外卸了兵甲，只請一個去處。']
  ],'briefed')]);
  else if(p.heard!==true)points.push(['馬超',69,52,()=>talk([
   ['馬超','我先前多失其所。'],
   ['馬超','今日若入蜀，不能只憑一場比武定下軍籍。']
  ],'heard')]);
  else if(p.signed!==true)points.push(['請署名',69,52,()=>{
   if(!ownsScene(api.state.scene)||progress().heard!==true)return;
   api.menu('請馬超本人署名','是否此時請馬超親自確認？不得替簽。也可稍後再議。',[
    ['請本人署名',()=>{
     if(!ownsScene(api.state.scene)||progress().heard!==true||progress().signed===true)return;
     talk([
      ['使者','先由馬超本人署名。馬冊等簽完再另記。'],
      ['馬超','此信是我自己所請。我本人在此署名。']
     ],'signed');
    }],
    ['稍後再議',()=>{}]
   ]);
  }]);
  else if(p.horsesLogged!==true)points.push(['使者',25,40,()=>talk([
   ['使者','軍馬另冊，別算進百姓的負擔，也不是現在交付戰馬。'],
   ['使者','兩路援兵後續可在西門外會合，這次只把冊子寫清。']
  ],'horsesLogged')]);
  else points.push(['馬超',69,52,()=>p.agreed?say('馬超','我已同意北守；可在編輯所自行安排，不必重簽。'):talk([
   ['馬超','軍馬和人名各有其冊，北口的百姓不受新兵牽累。'],
   ['馬超','我願北守，不拿成都的城民來試新兵。']
  ],'agreed')]);
  return {image:'葭萌北口-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),p=progress(s),flag=action.slice(prefix.length);
  const prior={briefed:'arrived',heard:'briefed',signed:'heard',horsesLogged:'signed',agreed:'horsesLogged'};
  const valid=flag==='northReport'?api.state.scene===origin&&eligible(s)&&agreed(p):ownsScene(api.state.scene)&&Object.hasOwn(prior,flag)&&p[prior[flag]]===true;
  if(!valid||window.JingShuClassic&&!JingShuClassic.ready('nightduel')||a?.action!==action||a.index!==a.lines.length-1||p[flag]===true)throw Error('請先完成北口當前文書。');
  save(s,flag);api.end();api.render();
  if(flag==='agreed')api.notice('馬超本人同意北守，可在編輯所自行安排；請回軍帳核北路回報。');
  if(flag==='northReport')api.notice('葭萌北路的回報已入另冊；東路不因此改變。');
  return true;
 }
 return {install:c=>api=c,ownsScene,headquartersPoints,scene,finish,completed};
})();
