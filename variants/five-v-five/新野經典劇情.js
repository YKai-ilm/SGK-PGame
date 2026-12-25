'use strict';
window.XinyeClassic=(()=>{
 const D=XinyeClassicData,key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(city)||'{}');
 const progress=id=>read().storyEvents?.xinyeClassic?.[id]||{},definition=id=>D.episodes.find(e=>e.id===id),index=id=>definition(id)?D.index(definition(id),progress(id)):0;
 const complete=id=>!!definition(id)&&index(id)===definition(id).steps.length;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.XinyeReliefUI?.completed()===true;
 function available(id){if(!eligible()||!definition(id))return false;const events=read().storyEvents||{};if(index(id)>0)return true;if(events.xinyeRetreat?.arrived)return false;if(id==='tanxi')return !events.longzhongVisits?.phase;if(id==='bowang')return window.LongzhongVisitsUI?.completed()===true;return complete('bowang');}
 const ready=id=>!read().storyEvents?.xinyeClassicRequired||complete(id);
 const next=id=>definition(id)?.steps[index(id)];
 function edit(id,fn){if(!available(id))return false;const s=read();s.storyEvents??={};s.storyEvents.xinyeClassic??={};const p=s.storyEvents.xinyeClassic[id]??={receipts:[]};const r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 function advance(id,step,scene){const d=next(id);if(!d||d.id!==step||d.scene!==scene||locationState().scene!==scene||(d.requires==='battle'&&!won()))return false;return edit(id,(_,p)=>{p.receipts.push(step);return true;});}
 const won=()=>{const p=progress('bowang');return !!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';};
 const matches=id=>available('bowang')&&index('bowang')===3&&!won()&&!!id&&progress('bowang').pending?.runId===id;
 function begin(){if(locationState().scene!==D.slope||index('bowang')!==3||won())throw Error('請先完成軍師部署與博望伏火。');return edit('bowang',(_,p)=>{p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit('bowang',(_,p)=>{if(p.pending?.runId!==id)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){if(!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;const p=progress('bowang');if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;const b=JSON.parse(localStorage.getItem(party)||'{}').battle;if(!matches(id)||b?.bowangClassic?.runId!==id||b.kind!=='story'||b.outcome!==outcome)return false;return edit('bowang',(s,q)=>{if(outcome==='victory')q.wonRun=id;q.last={runId:id,outcome};delete q.pending;s.rewards??={};s.rewards.wallet??={coins:0,diamonds:0};s.rewards.wallet.coins=coins;return true;});}
 function land(id,outcome){const p=progress('bowang');if(!id||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?D.slope:D.road;s.active=null;localStorage.setItem(city,JSON.stringify(s));return true;}
 return {key,city,party,read,progress,index,definition,eligible,available,ready,complete,next,advance,won,matches,begin,cancel,settle,land};
})();
window.XinyeClassicUI=(()=>{
 const D=XinyeClassicData,M=XinyeClassic;let api;
 const has=(id,step)=>M.progress(id).receipts?.slice(0,M.index(id)).includes(step);
 const ownsScene=n=>{const d=D.scenes.find(s=>s.name===n);return !!d&&M.available(d.episode)&&(d.episode!=='tanxi'||has('tanxi','invite'))&&(!d.requires||has(d.episode,d.requires));};
 const say=(who,text)=>api.talk([[who,text]]);
 function go(n){if(!D.scenes.some(s=>s.name===n)||ownsScene(n))api.go(n);}
 function readStep(id,d){if(api.state.scene!==d.scene||M.next(id)?.id!==d.id||!M.available(id)||d.requires==='battle'&&!M.won())return;api.talk(d.lines,'xinye-classic:'+id+':'+d.id);}
 function augment(n,points){
  if(!M.eligible()||points.xinyeClassicAugmented)return;points.xinyeClassicAugmented=true;
  for(const e of D.episodes){if(!M.available(e.id))continue;const d=M.next(e.id);if(d?.scene===n&&(d.requires!=='battle'||M.won())){const old=points.findIndex(p=>p[0]===d.label);if(old>=0)points.splice(old,1);points.push([d.label,...d.at,()=>readStep(e.id,d)]);}}
  if(n===D.road){
   if(ownsScene(D.xiang))points.push(['襄陽',22,73,()=>go(D.xiang)]);
   if(ownsScene(D.slope))points.push(['博望坡',70,48,()=>go(D.slope)]);
   if(ownsScene(D.watch))points.push(['南門望城',69,74,()=>go(D.watch)]);
   if(has('xinyeFire','ignite')){const i=points.findIndex(p=>p[0]==='往'+D.town);if(i>=0)points[i]=['望城',points[i][1],points[i][2],()=>say('守路軍士','新野火勢未歇，店家與住戶都已撤離。請往南道接應百姓，暫不可入城。')];}
  }
  if(n===D.town&&ownsScene(D.watch))points.push(['南門望城',70,84,()=>go(D.watch)]);
  if(n===D.slope&&M.index('bowang')===3&&!M.won())points.push(['迎敵',51,47,challenge]);
 }
 function challenge(){api.menu('博望坡接應戰','伏火已起，迎住夏侯惇、李典與曹軍前隊。撤退或戰敗回新野鄉路，保留部署，可再次迎戰。',[['開始作戰',()=>api.simulateBattle?api.simulateBattle():start()],['稍作整備',()=>{}]]);}
 function start(){let run;try{const g=FiveVFiveGame,s=g.read();if(s.battle){if(s.battle.bowangClassic?.runId===M.progress('bowang').pending?.runId){location.href='index.html?campaign=1';return;}throw Error('請先結束目前戰鬥。');}if(s.journey)throw Error('請先結束目前行程。');run=M.begin();SwallowCampaign.syncParty();g.beginBowangClassic(run);api.end();api.save();location.href='index.html?campaign=1';}catch(e){if(run&&!FiveVFiveGame.read().battle?.bowangClassic)M.cancel(run);api.notice(e.message);}}
 function scene(n){if(!ownsScene(n))return null;const d=D.scenes.find(s=>s.name===n),points=d.links.filter(l=>!l[4]||has(d.episode,l[4])).map(([to,label,x,y])=>[label,x,y,()=>go(to)]);
  if(d.service){const b=window.SharedInteriorScenes?.find(s=>s.id===d.service),npc=b?.npc||'居民';points.push([npc,b?.npcX||29,b?.npcY||34,()=>{
   if(['武器店','防具店','道具店'].includes(d.service))return api.shopTalk(d.service,d.city,npc,'府宴之外，城中仍按當期貨物供應。');
   if(['客棧','編輯所'].includes(d.service))return api.service(d.service,d.city);
   say(npc,d.service==='驛站'?'往新野循官道原路行走。城內驛站辦理日常行旅，不代傳府宴密訊。':'街坊與旅人各循日常生活，府中賓客由府吏接待。');
  }]);}
  augment(n,points);if(M.complete(d.episode)&&!d.service)points.push(['看近況',43,77,()=>say('旁白',d.episode==='tanxi'?'宴席已散，追騎亦已離去。檀溪與來時道路仍可走訪。':'軍情已報明，這裡不重開原先的部署與戰鬥。')]);return {image:d.image,points};
 }
 function finish(action){if(!action?.startsWith('xinye-classic:'))return false;const [,id,step]=action.split(':'),d=M.next(id),saved=JSON.parse(localStorage.getItem(M.city)||'{}');const full=a=>a?.action===action&&a.index===d?.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(d?.lines);if(!d||d.id!==step||!full(api.state.active)||!full(saved.active)||saved.scene!==api.state.scene||!M.advance(id,step,api.state.scene))throw Error('請在當前場所讀完這段交代。');api.end();api.render();if(M.complete(id))api.notice(id==='tanxi'?'已平安返回新野，可自行前往隆中。':id==='bowang'?'博望戰後已回城覆命。再與軍師商議新野撤民。':'住戶與車隊已撤出，接下來由鄉路「赴南道」保住退路。');return true;}
 function install(c){api=c;const priorGo=c.go;c.go=n=>{if(has('xinyeFire','ignite')&&(n===D.town||n.startsWith(D.town+'・')))return c.notice('新野火勢未歇，店家與住戶都已撤離。請循南道接應百姓。');return priorGo(n);};if(window.ClassicStoryArt){ClassicStoryArt.install(c.state);ClassicStoryArt.register('xinye-classic',a=>{const [,id,step]=(a?.action||'').split(':');if(!a?.action?.startsWith('xinye-classic:'))return null;const e=M.definition(id),d=e?.steps.find(s=>s.id===step);return d?.art?{image:d.art,title:e.title}:null;});}
  for(const owner of ['XinyeReliefUI','CityInteriorUI','XuzhouReliefUI']){const o=window[owner];if(!o||o.xinyeClassicWrapped)continue;const old=o.scene;o.scene=n=>{const s=old(n);if(s)augment(n,s.points);return s;};o.xinyeClassicWrapped=true;}
 }
 return {install,ownsScene,scene,augment,finish};
})();
