'use strict';
window.HanQuestUI=(()=>{
 let api,busy=false;const q=()=>HanQuest.progress(),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const names=[...Object.keys(HanQuest.sceneGate),"宛城外圍","宛城城門"],point=(name,x,y,id)=>[name,x,y,()=>npc(id)];
 function talk(key,flag){if(key==='enemyRetreat'&&flag==='enemySeen'){thunder();return;}api.talk(HanCampaignLines[key],flag?'han:'+flag:null);}
 const say=(name,line)=>api.talk([[name,line]]);
 function travel(name){if(!HanQuest.canEnter(name))return;api.go(name);if(['長社','廣宗','宛城'].includes(name))window.WorldTravel?.arrive(name);}
 function destinations(){const p=q(),options=[['返回徐州城',leave]];if(p.dispatched)options.push(['任務：前往長社',()=>travel('長社')]);if(p.routeKnown)options.push(['任務：前往廣宗',()=>travel(HanQuest.canEnter('廣宗')?'廣宗':'廣宗外圍')]);options.push(['留下',()=>{}]);api.menu('離開盧植軍營','請選擇去向。',options);}
 function outskirtsExit(){
  if(!window.ThreeZhangQuest?.progress().ordered){travel('盧植軍營');return;}
  const options=[['前往廣宗軍前',()=>travel('廣宗軍前')],['返回盧植軍營',()=>travel('盧植軍營')]];
  if(HanQuest.canEnter('廣宗'))options.push(['進入廣宗',()=>travel('廣宗')]);
  options.push(['留下',()=>{}]);api.menu('離開廣宗外圍','軍前與城門分屬不同路口，請選擇去向。',options);
 }
 function nanyangExit(){
  const options=[['返回徐州城',leave],['任務：前往長社',()=>travel('長社')]];
  if(window.ThreeZhangQuest?.progress().ordered)options.push(['任務：前往廣宗軍前',()=>travel('廣宗軍前')]);
  options.push(['留下',()=>{}]);api.menu('離開南陽軍前','請選擇去向。',options);
 }
 function townExit(name){const options=[];if(window.WorldTravel?.unlocked(name))options.push(['前往大地圖',()=>WorldTravel.open(name)]);const sweep=window.RegionalSweep?.option(name);if(sweep)options.push(sweep);if(name==='宛城'){if(window.WanQuest?.progress().ordered)options.push(['任務：前往宛城城門',()=>travel('宛城城門')]);options.push(['留下',()=>{}]);api.menu('離開宛城','請選擇去向。',options);return;}const camp=name==='長社'?'長社營地':window.ThreeZhangQuest?.progress().ordered?'廣宗軍前':'盧植軍營';if(HanQuest.canEnter(camp))options.push(['任務：前往'+(name==='長社'?'長社軍營':camp),()=>travel(camp)]);options.push(['留下',()=>{}]);api.menu('離開'+name,'請選擇去向。',options);}
 function leave(){if(window.SceneTest?.holdNavigation('返回徐州'))return;api.state.scene='內城';api.state.active=null;api.save();window.WorldTravel?.arrive('徐州');location.href='徐州劇情.html';}
 function enter(){if(!q().departed||window.SceneTest?.holdNavigation('盧植軍營'))return;api.state.scene='盧植軍營';api.state.active=null;api.save();location.href='漢軍會師.html';}
 function scene(name){if(window.ThreeZhangUI?.scene(name))return ThreeZhangUI.scene(name);if(!names.includes(name))return null;if((name==='宛城'||name.startsWith('宛城・'))&&!HanQuest.canEnter(name))return {image:'宛城城門-v1.png',points:[['城門守軍',50,48,()=>say('城門守軍','城池已封，閒人不得入內！')],['離開',50,93,()=>window.WanQuest?.progress().ordered?travel('宛城城門'):location.href='三國大地圖.html']]};const p=q();if((name==='廣宗'||name.startsWith('廣宗・'))&&HanQuest.occupied())return {image:'漢軍驛道-v1.png',points:[['守城黃巾',55,33,()=>say('守城黃巾','張梁將軍有令，城門緊閉！閒人不得近前！')],[window.ThreeZhangQuest?.progress().ordered?'廣宗軍前':'盧植軍營',25,75,()=>travel(window.ThreeZhangQuest?.progress().ordered?'廣宗軍前':'盧植軍營')],['離開',50,93,()=>WorldTravel.open('廣宗')]]};const points=[],road='漢軍驛道-v1.png',camp='黃巾前線營地-v1.png';let image=camp;
  if(name.startsWith('宛城・')||name.startsWith('長社・')||name.startsWith('廣宗・')){const [town,label]=name.split('・'),city=town==='宛城'?'wancheng':town==='廣宗'?'guangzong':'changshe',id=({'城主府':'城主府三','武器鋪':'武器店','防具鋪':'防具店','道具鋪':'道具店'})[label]||label,base=SharedInteriorScenes.find(s=>s.id===id);if(!base)return null;if(label==='縣衙'||label==='城主府')return {image:base.image,points:[['離開',base.exitX,base.exitY,()=>travel(town)]]};return {image:base.image,points:[[base.npc,base.npcX,base.npcY,()=>{if(label==='役所')say('書吏',town==='宛城'?'城中店鋪沿街而設，驛站在城門附近。出遠門前，可先到客棧歇腳。':town==='廣宗'?'出門在外，記得照管行囊。城中客棧與各家店鋪都在街旁。':'軍務請往城外漢軍軍營，城內可住宿、整備與補給。');else if(label==='驛站')WorldTravel.open(town,true);else {const greetings={'客棧':'客官一路辛苦，歇上一晚，養足精神再出發吧。','武器鋪':'兵刃要常擦常看，出遠門前可別忘了檢查。','防具鋪':'甲帶鬆了要及時繫好，穿得合身才方便行路。','道具鋪':'行囊收拾妥當，路上才少些手忙腳亂。','編輯所':'把同行的人員安排妥當，行路作戰都方便。'};if(api.shopTalk?.(id,city,base.npc,greetings[label]))return;api.menu(base.npc,greetings[label]||'客官請進。',[[label==='客棧'?'詢問住宿':'查看服務',()=>api.service(id,city)],['離開',()=>{}]]);}}],['離開',base.exitX,base.exitY,()=>travel(town)]]};}
  if(name==='宛城'){const facilities=[['役所',44,30],['城主府',28,21],['驛站',71,63],['客棧',65,44],['道具鋪',27,52],['武器鋪',11,57],['防具鋪',34,48],['編輯所',50,22]];points.push(...facilities.map(([n,x,y])=>[n,x,y,()=>travel('宛城・'+n)]),['離開',50,95,()=>townExit(name)]);window.WorldTravel?.consumeArrival(name);window.WorldTravel?.arrive(name);return {image:'宛城城內-v1.png',points};}
  if(name==='長社'){const facilities=[['役所',80,69],['縣衙',42,23],['驛站',23,50],['客棧',25,37],['道具鋪',76,53],['武器鋪',75,36],['防具鋪',64,44],['編輯所',25,65]];points.push(...facilities.map(([n,x,y])=>[n,x,y,()=>travel('長社・'+n)]),...(HanQuest.canEnter('長社營地')?[['長社軍營',85,18,()=>travel('長社營地')]]:[]),['離開',50,89,()=>townExit('長社')]);window.WorldTravel?.consumeArrival(name);window.WorldTravel?.arrive(name);return {image:'長社縣城-v1.png',points};}
  if(name==='廣宗'){image='廣宗縣城-v2.png';const facilities=[['役所',32,22],['縣衙',75,30],['驛站',29,74],['客棧',21,37],['道具鋪',24,48],['武器鋪',64,39],['防具鋪',84,41],['編輯所',44,40]];points.push(...facilities.map(([n,x,y])=>[n,x,y,()=>travel('廣宗・'+n)]),...(window.ThreeZhangQuest?.progress().ordered?[['廣宗軍前',85,14,()=>travel('廣宗軍前')]]:HanQuest.canEnter('盧植軍營')?[['盧植軍營',85,14,()=>travel('盧植軍營')]]:[]),['農婦',64,65,()=>say('農婦','趁著日頭好，先把衣裳晾乾，再去翻翻曬場上的穀子。穀子曬得透，收進倉裡才不容易發霉。')],['老農',78,73,()=>say('老農','院裡種幾畦菜，門邊存些柴，日子就踏實些。客官走了遠路，也該找個地方歇歇腳。')],['離開',50,93,()=>townExit(name)]);window.WorldTravel?.consumeArrival(name);window.WorldTravel?.arrive(name);return {image,points};}
  if(name==='廣宗敵陣'){return {image:road,points:[point('張角',43,34,'hanEnemyRetreat'),point('張梁',65,43,'hanEnemyRetreat'),['返回軍營',50,93,()=>npc('hanEnemyRetreat')]]};}
  if(name==='盧植軍營'){if(!p.escortHeard)points.push(point('盧植',40,43,'hanLu'));points.push(point('傳令兵',72,53,'hanMessenger'));}
  if(name==='廣宗外圍'){image=road;points.push(point('接應軍士',48,72,'hanRelief'));if(!p.reliefShown)points.push(point('車隊',74,49,'hanCart'));if(p.reliefWon&&!p.reliefShown)points.push(point('截路黃巾',48,28,'hanEnemy'));}
  if(name==='長社營地'){points.push(point('皇甫嵩',39,41,'hanHuang'),point(p.southOrdered?'留守軍吏':'朱儁',70,52,p.southOrdered?'hanRearGuard':'hanZhu'),point('軍需吏',28,73,'hanSupply'));if(p.zhuHeard)points.push(['長社側翼',51,16,()=>travel('長社側翼')]);if(p.fireReported)points.push(['驛道探訊',75,25,()=>travel('驛道探訊')]);if(p.southOrdered)points.push(['前往南陽',76,84,()=>travel('南陽軍前')]);}
  if(name==='長社側翼'){image='漢軍長社側翼-v1.png';points.push(point(p.southOrdered?'留守軍吏':'朱儁',43,65,p.southOrdered?'hanRearGuard':'hanFire'));if(p.fireWon&&!p.fireShown)points.push(point('黃巾前隊',54,31,'hanEnemy'));if(p.fireShown&&!p.fireReported)points.push(point('皇甫嵩',72,53,'hanFireReport'));}
  if(name==='驛道探訊'){image=road;if(!p.escortHeard)points.push(point('盧植',52,43,'hanEscort'),point('押解軍士',70,48,'hanEscortGuard'));else points.push(point('車隊已遠去',52,43,'hanGone'));}
  if(name==='南陽軍前'){points.push(point('朱儁',40,43,'hanNanyang'),point('斥候',71,53,'hanNanyang'),point('軍需吏',28,73,'hanSouthSupply'));if(p.completed)points.push(point(window.WanQuest?.progress().ordered?'前往宛城':'宛城軍情',51,16,'hanWancheng'));}
  points.push(['離開',50,93,()=>name==='廣宗外圍'?outskirtsExit():['長社側翼','驛道探訊'].includes(name)?travel('長社營地'):name==='長社營地'?travel('長社'):name==='南陽軍前'?nanyangExit():destinations()]);return {image,points};
 }
 function escort(){
  if(api.state.active?.action==='han:escortHeard'){if(!showEscortArt())document.getElementById('resume').click();return;}
  if(api.state.flags.luPrisonArtSeen){talk('escort','escortHeard');return;}
  api.state.active={lines:HanCampaignLines.escort,index:0,action:'han:escortHeard',recorded:[],artPending:true};api.save();showEscortArt();
 }
 function showEscortArt(){
  if(api.state.active?.action!=='han:escortHeard'||!api.state.active.artPending)return false;
  if(document.getElementById('luPrisonArt'))return true;
  document.getElementById('dialogue').hidden=true;document.getElementById('resume').hidden=true;api.setBusy(true);
  const d=document.createElement('dialog');d.id='luPrisonArt';d.setAttribute('aria-label','盧植被囚・囚車押送');d.style.cssText='padding:0;border:1px solid #7b6a4c;background:#171812;width:min(94vw,450px);max-width:94vw;max-height:94dvh;overflow:hidden';
  const img=document.createElement('img');img.src='盧植囚車插畫-v1.png';img.alt='盧植坐於木製囚車內，由軍士沿驛道押送';img.style.cssText='display:block;width:100%;height:78dvh;object-fit:contain';
  const b=document.createElement('button');b.textContent='繼續';b.style.cssText='display:block;margin:8px auto;min-height:42px;width:70%';b.onclick=()=>{try{api.state.active.artPending=false;api.state.flags.luPrisonArtSeen=true;api.save();d.close();d.remove();api.setBusy(false);talk('escort','escortHeard');}catch(e){api.notice('進度尚未保存，請重試。');}};
  d.oncancel=e=>e.preventDefault();d.append(img,b);document.body.append(d);d.showModal();b.focus();return true;
 }
 function thunder(){
  if(api.state.active?.action==='han:enemySeen'){if(!showThunderArt())document.getElementById('resume').click();return;}
  if(api.state.flags.zhangThunderArtSeen){api.talk(HanCampaignLines.enemyRetreat,'han:enemySeen');return;}
  api.state.active={lines:HanCampaignLines.enemyRetreat,index:0,action:'han:enemySeen',recorded:[],artPending:true};api.save();showThunderArt();
 }
 function showThunderArt(){
  if(api.state.active?.action!=='han:enemySeen'||!api.state.active.artPending)return false;
  if(document.getElementById('zhangThunderArt'))return true;
  document.getElementById('dialogue').hidden=true;document.getElementById('resume').hidden=true;api.setBusy(true);
  const d=document.createElement('dialog');d.id='zhangThunderArt';d.setAttribute('aria-label','張角呼喚天雷');d.style.cssText='padding:0;border:1px solid #7b6a4c;background:#171812;width:min(94vw,450px);max-width:94vw;max-height:94dvh;overflow:hidden';
  const img=document.createElement('img');img.src='張角天雷插畫-v1.png';img.alt='張角以黑影姿態舉劍召雷，雷光穿過風雨雲層';img.style.cssText='display:block;width:100%;height:78dvh;object-fit:contain';
  const b=document.createElement('button');b.textContent='繼續';b.style.cssText='display:block;margin:8px auto;min-height:42px;width:70%';b.onclick=()=>{try{api.state.active.artPending=false;api.state.flags.zhangThunderArtSeen=true;api.save();d.close();d.remove();api.setBusy(false);api.talk(HanCampaignLines.enemyRetreat,'han:enemySeen');}catch(e){api.notice('進度尚未保存，請重試。');}};
  d.oncancel=e=>e.preventDefault();d.append(img,b);document.body.append(d);d.showModal();b.focus();return true;
 }
 function choices(kind){api.menu(kind==='relief'?'守口接應':'長社解圍',kind==='relief'?'守住接應口，共四波。盧植於第二波前抵達。':'守住側翼，共六波。朱儁先行支援，皇甫嵩於第四波前抵達。',[['開始作戰',()=>start(kind)],['稍作準備',()=>{}]]);}
 async function start(kind){if(busy||window.SceneTest?.holdNavigation('漢軍會師戰鬥：'+kind))return;busy=true;api.setBusy(true);const fade=document.getElementById('fade');try{const run=HanQuest.begin(kind),b=document.createElement('button');b.className='hotspot scene-sign sign-common';b.dataset.name='漢軍戰前敵卡';b.textContent=kind==='relief'?'截路黃巾':'黃巾前隊';b.style.cssText='left:50%;top:30%;width:18%';document.getElementById('hotspots').append(b);await wait(900);fade.classList.add('busy');fade.style.opacity='1';await wait(1400);api.state.active=null;api.save();location.href='戰場直版.html?hanBattle='+kind+'&run='+encodeURIComponent(run)+'&returnTo='+encodeURIComponent('漢軍會師.html');}catch(e){api.notice(e.message);}finally{busy=false;api.setBusy(false);fade.classList.remove('busy');fade.style.opacity='0';}}
 function npc(id){
  // 陶謙由最新章節優先接手，不能被較早會師的常駐台詞攔截。
  if(id==='taoqian'){
   if(window.QuyangUI?.chapterReport())return true;
   const three=window.ThreeZhangQuest?.progress()||{},wan=window.WanQuest?.progress()||{};
   if(three.ordered){say('陶謙',three.quyangRecovered?'兩城已收復，請先回廣宗軍前向皇甫嵩交接軍情，再回徐州覆命。':three.quyangWon?'下曲陽守軍已敗，請先回城外處置張寶、接管城門，再向皇甫嵩覆命。':three.quyangOrdered?'下曲陽的軍務由皇甫將軍統籌。請先照看城外百姓，依軍令進退。':three.guangzongRecovered?'廣宗已收復，請先向皇甫嵩交接軍情，聽取後續安排。':'廣宗軍情緊急，請赴皇甫嵩軍前聽令，切記照看百姓。');return true;}
   if(wan.ordered){say('陶謙',wan.completed?'宛城已定，請再與南陽軍前的朱儁交談，聽取後續軍令。':wan.won?'宛城守軍已敗，請先安置百姓，再向朱儁完整覆命。':'宛城軍務仍待處理，請到南陽軍前與朱儁商議，查明城中情形。');return true;}
  }
  if(window.WanQuestUI?.npc(id))return true;const p=q();if(id==='taoqian'&&window.YellowQuest?.progress().completed){if(!p.departed)talk('departure','departed');else say('陶謙',p.completed?'南陽軍情已明，請再找朱儁聽取宛城委任；出城可循任務路線前往。':'軍前不比鄉里，凡事以軍令與百姓安危為重。徐州出口可前往盧植軍營。');return true;}
  if(!id.startsWith('han'))return false;
  switch(id){
   case 'hanEnemyRetreat':talk('enemyRetreat','enemySeen');break;
   case 'hanLu':if(p.luHeard&&!p.enemySeen&&!p.routeKnown){travel('廣宗敵陣');talk('enemyRetreat','enemySeen');}else if(!p.luHeard)talk('lu','luHeard');else if(p.reliefShown&&!p.dispatched)talk('dispatch','dispatched');else say('盧植',p.dispatched?'到了長社，將此間軍情如實交代。':'先問傳令兵道路，護住接應口，不必去追逃賊。');break;
   case 'hanMessenger':if(p.luHeard&&!p.enemySeen&&!p.routeKnown){travel('廣宗敵陣');talk('enemyRetreat','enemySeen');break;}if(p.escortHeard){say('傳令兵','中郎將已奉令回京，此處由留守軍士照應。');break;}if(p.dispatched){say('傳令兵','軍情書已交予諸位，請依後續軍令行事。');break;}if(!p.luHeard)say('傳令兵','中郎將正在帳前，請先呈上文書。');else if(!p.routeKnown)talk('route','routeKnown');else say('傳令兵',p.reliefShown?'車隊已入營，請向中郎將覆命。':'廣宗外圍的道路已標明，整隊後便可前往。');break;
   case 'hanRelief':if(window.ThreeZhangQuest?.progress().ordered)say('接應軍士',window.ThreeZhangQuest.progress().guangzongRecovered?'廣宗城門已開；離開此處可往城內，或回皇甫將軍軍前交接。':'皇甫將軍的軍前在另一條路上。從「離開」選「前往廣宗軍前」，便可前去聽令。');else if(p.reliefShown)say('接應軍士',p.escortHeard?'車隊早已安頓，中郎將也已離營。後續軍務請依朱將軍的軍令辦理。':'人都接到了，一個也沒落下。請回營向中郎將覆命。');else if(p.reliefBriefed)choices('relief');else talk('relief','reliefBriefed');break;
   case 'hanCart':say('車隊軍士','傷者與鄉民都在這裡，請先與接應軍士商議守備。');break;
   case 'hanHuang':if(p.southOrdered){say('皇甫嵩','朱將軍已領兵南下，我另有軍務。此後相見，盼聽到百姓安定的消息。');break;}if(p.escortHeard){say('皇甫嵩','子幹之事自當有人陳明，先向朱將軍回報，聽取後續軍令。');break;}if(!p.huangHeard)talk('huang','huangHeard');else if(p.fireShown&&!p.fireReported)talk('fireReport','fireReported');else say('皇甫嵩',p.fireReported?'側翼已安，去探問北路軍情，再向朱將軍回報。':'請找朱將軍分派側翼守備。');break;
   case 'hanZhu':if(p.escortHeard&&!p.southOrdered)talk('south','southOrdered');else if(!p.huangHeard)say('朱儁','軍情先呈皇甫將軍，議定進退，我再與你分派守備。');else if(!p.zhuHeard)talk('zhu','zhuHeard');else say('朱儁',p.southOrdered?'軍令已下，整軍後前往南陽軍前。':p.fireReported?'可循驛道探問北路消息，回來再議下一步。':p.fireShown?'側路已通，去向皇甫將軍回報。':'整隊後來側翼會合，未奉號令，不得離開守點。');break;
   case 'hanRearGuard':say('留守軍吏','朱將軍已領兵南下，請到南陽軍前會合。');break;
   case 'hanSupply':if(!p.zhuHeard)say('軍需吏','先聽將軍分派守備，才可領取這次補給。');else if(p.fireReported)say('軍需吏','戰後配發的硬皮甲已放在箱中，尚未領取的可自行取用。');else talk('supply');break;
   case 'hanFire':if(p.fireShown)say('朱儁',p.fireReported?'此處已交留守軍士照應，後續軍令回營再議。':'側路已通，去向皇甫將軍回報。');else if(p.fireBriefed)choices('fire');else talk('fire','fireBriefed');break;
   case 'hanFireReport':if(!p.fireReported)talk('fireReport','fireReported');else say('皇甫嵩','傷者已收治，回營整軍，再探問北路消息。');break;
   case 'hanEscort':case 'hanEscortGuard':if(!p.escortHeard)escort();break;
   case 'hanGone':say('劉備','先生已遠去。回營向朱將軍稟明此事，聽候軍令。');break;
   case 'hanNanyang':if(!p.completed)talk('nanyang','completed');else say('朱儁','宛城城堅，先查清城內外消息，攻城與勸降之策尚待商議。');break;
   case 'hanSouthSupply':say('軍需吏','遠行辛苦，若需住宿與補給，可由行程返回徐州整備。');break;
   case 'hanWancheng':api.notice('已聽取宛城軍情。請再與朱儁交談，領取查訪宛城的委任。');break;
  }return true;
 }
 function finish(action,animated=false){if(!action?.startsWith('han:'))return false;const flag=action.slice(4);if(flag==='escortHeard'&&!animated){api.end();busy=true;api.setBusy(true);Promise.all(['盧植','押解軍士'].map(name=>document.querySelector('[data-name="'+name+'"]')?.animate([{opacity:1},{opacity:0,transform:'translate(0,-90px)'}],{duration:1400,fill:'forwards'}).finished)).then(()=>finish(action,true)).catch(e=>api.notice('演出未完成，可再次交談：'+e.message)).finally(()=>{busy=false;api.setBusy(false);});return true;}if(!HanQuest.advance(flag)&&!q()[flag])throw Error('劇情前置尚未完成');api.end();api.render();if(flag==='luHeard'){travel('廣宗敵陣');talk('enemyRetreat','enemySeen');}else if(flag==='enemySeen'){travel('盧植軍營');say('盧植','賊眾已據廣宗，強攻只會徒增傷亡。先問傳令兵道路，接回城外鄉民與傷兵，再議圍城。');}else if(flag==='reliefBriefed'||flag==='fireBriefed')choices(flag.startsWith('relief')?'relief':'fire');else if(flag==='departed')api.notice('整軍北上：徐州出口已開放「前往盧植軍營」。');else if(flag==='dispatched')api.notice('奉書赴長社：已解鎖長社地點。離開軍營選「任務：前往長社」，抵達後再進軍營。');else if(flag==='escortHeard')api.notice('車隊已遠去。請回長社向朱儁回報。');else if(flag==='southOrdered')api.notice('整軍南下：行程已開放南陽軍前。');else if(flag==='completed')api.notice('漢軍會師完成：副章節成就可領玩家碎片10片。再與朱儁交談可接宛城委任，黃巾主章未結束。');return true;}
 function pending(){const p=q();return p.reliefWon&&!p.reliefShown||p.fireWon&&!p.fireShown;}
 async function arrival(){if(!pending())return;busy=true;api.setBusy(true);const kind=q().reliefWon&&!q().reliefShown?'relief':'fire';try{api.state.scene=kind==='relief'?'廣宗外圍':'長社側翼';api.state.active=null;api.save();api.render();const name=kind==='relief'?'截路黃巾':'黃巾前隊',el=document.querySelector('[data-name="'+name+'"]');await wait(400);if(el)await el.animate([{opacity:1},{opacity:0,transform:'translate(30px,-70px)'}],{duration:1200,fill:'forwards'}).finished;HanQuest.advance(kind+'Shown');api.render();say('劉備',kind==='relief'?'車隊已安全入營，但廣宗城仍在張梁手中。先回營向盧中郎將覆命。':'賊軍已退，先向皇甫將軍回報，再安置傷者。');}finally{busy=false;api.setBusy(false);}}
 function decorate(){if(api.state.scene==='長社側翼'&&q().fireShown){const smoke=document.createElement('div');smoke.setAttribute('aria-hidden','true');smoke.style.cssText='position:absolute;left:58%;top:3%;width:32%;height:12%;pointer-events:none;background:radial-gradient(ellipse at 50% 80%,#9d5b2877,transparent 48%),radial-gradient(ellipse at 50% 40%,#55544466,transparent 65%);filter:blur(5px)';document.getElementById('hotspots').append(smoke);}if(api.state.scene!=='長社營地')return;const p=q();for(const [id,gate,x,y,label,cls]of [['medicine','zhuHeard',32,80,'軍需行囊','travel-bag'],['armor','fireReported',29,61,'配發防具箱','treasure']]){if(!p[gate]||id==='medicine'&&p.loot?.[id])continue;const b=document.createElement('button');b.className='hotspot '+cls+(p.loot?.[id]?' opened':'');b.style.cssText='left:'+x+'%;top:'+y+'%';b.dataset.hanLoot=id;b.setAttribute('aria-label',label+(p.loot?.[id]?'（已領取）':''));b.onclick=()=>{try{const ok=HanQuest.collect(id);api.render();api.notice(ok?(id==='medicine'?'取得解毒散1份。':'取得硬皮甲1件，已放入裝備背包。'):'箱內已經空了。');}catch(e){api.notice('尚未領取：'+e.message);}};document.getElementById('hotspots').append(b);}}
 return {showThunderArt,showEscortArt,install:c=>{api=c;},scene,npc,finish,pending,arrival,decorate,enter};
})();
