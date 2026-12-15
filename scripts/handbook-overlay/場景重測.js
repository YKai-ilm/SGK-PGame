'use strict';
// 每個頁面在讀取遊戲進度前載入；測試資料只存在此分頁的 sessionStorage。
(()=>{
 const nativeLocal=window.localStorage,nativeSession=window.sessionStorage;
 const recordKey='scene-test-session-v1'+(window.GUIDE_EDITION?':'+window.GUIDE_EDITION:'');
 const get=nativeSession.getItem.bind(nativeSession),put=nativeSession.setItem.bind(nativeSession),remove=nativeSession.removeItem.bind(nativeSession);
 const read=()=>JSON.parse(get(recordKey)||'null');
 // 等舊頁的 pagehide / unload 結束後，才在返回頁解除隔離。
 const guidePage=decodeURIComponent(location.pathname.split('/').filter(Boolean).at(-1)||'').replace(/\.html$/i,'');
 const sceneDocuments=new Set(Object.values(window.SceneTestScenes||{}).map(route=>route.url.replace(/\.html$/i,'')));
 const catalogPage=['場景重測','行旅手冊','劇情場景圖鑑'].includes(guidePage) || !sceneDocuments.has(guidePage);
 // Returning to the catalog ends only the isolated test session, including old/back-button sessions.
 if(catalogPage&&read())remove(recordKey);
 const entries=store=>Object.fromEntries(Array.from({length:store.length},(_,i)=>store.key(i)).filter(k=>k!==recordKey).map(k=>[k,store.getItem(k)]));
 function storage(native,kind){
  const data=()=>read()?.[kind];
  const keys=()=>Object.keys(data()||entries(native));
  const api={getItem(k){k=String(k);const d=data();return d?(Object.hasOwn(d,k)?d[k]:null):native.getItem(k);},setItem(k,v){const r=read();if(!r)return native.setItem(k,v);r[kind][String(k)]=String(v);put(recordKey,JSON.stringify(r));},removeItem(k){const r=read();if(!r)return native.removeItem(k);delete r[kind][String(k)];put(recordKey,JSON.stringify(r));},clear(){const r=read();if(!r)return native.clear();r[kind]={};put(recordKey,JSON.stringify(r));},key(i){return keys()[Number(i)]??null;}};
  return new Proxy(api,{get(t,k){if(k==='length')return keys().length;if(k in t)return t[k];return typeof k==='string'?t.getItem(k):undefined;},set(t,k,v){t.setItem(k,v);return true;},deleteProperty(t,k){t.removeItem(k);return true;},ownKeys(){return keys();},getOwnPropertyDescriptor(t,k){if(keys().includes(k))return {configurable:true,enumerable:true,writable:true,value:t.getItem(k)};}});
 }
 const testLocal=storage(nativeLocal,'local'),testSession=storage(nativeSession,'session');
 Object.defineProperty(window,'localStorage',{configurable:true,get:()=>read()?testLocal:nativeLocal});
 Object.defineProperty(window,'sessionStorage',{configurable:true,get:()=>read()?testSession:nativeSession});
 const routes=window.SceneTestScenes;
 const mainKey='sgk-swallow-interface-preview-v1',villageKey='sgk-swallow-taoyuan-dialogue-v1',hiddenKey='sgk-swallow-taoyuan-hidden-items-v1',cityKey='sgk-swallow-xuzhou-story-v1';
 function current(){const r=read();return r&&routes[r.id];}
 function storeObject(key){return JSON.parse(localStorage.getItem(key)||'{}');}
 function saveObject(key,value){localStorage.setItem(key,JSON.stringify(value));}
function seedWan(p,stage){p.storyEvents={grainRoute:{armyFormed:true,captainGift:true,completed:true},yellowOpening:{completed:true},hanCampaign:Object.fromEntries(HanSceneStages.map(f=>[f,true])),wancheng:{ordered:true,mineBriefed:true}};const w=p.storyEvents.wancheng,k=stage.slice(4),chain=['ordered','mineFound','mineRequested','mineCollected','letter'];for(const f of chain.slice(0,chain.indexOf(k)+1))w[f]=true;if(['surrendered','settled','completed'].includes(k))Object.assign(w,Object.fromEntries(chain.map(f=>[f,true])));if(k==='hanWonLetter')Object.assign(w,Object.fromEntries(chain.map(f=>[f,true])));if(w.letter)Object.assign(w,{milkDelivered:true,letterAuthor:'陳太爺'});if(['hanWon','hanWonLetter'].includes(k))Object.assign(w,{briefed:true,hanWon:true,hanShown:true,hanRoute:'story'});if(['surrendered','settled','completed'].includes(k))Object.assign(w,{briefed:true,hanWon:true,hanShown:true,surrendered:true,won:true,shown:true,wonRoute:'letter',wonStage:'surrender'});if(k==='directWon')Object.assign(w,{briefed:true,hanWon:true,hanShown:true,won:true,shown:true,wonRoute:'story',wonStage:'zhang'});if(['settled','completed'].includes(k))w.settled=true;if(k==='completed')w.completed=true;p.storyItems={stoneMilk:w.mineCollected&&!w.letter?1:0,surrenderLetter:w.letter&&!w.surrendered?1:0};}
 function seedWater(p,stage){seedWan(p,'wan-ordered');p.rewards??={};p.rewards.wallet={coins:100,diamonds:0};p.storyMorale={value:50};p.storyItems.protectionSmoke=1;delete p.caveWard;if(p.equipment?.story?.items)p.equipment.story.items=p.equipment.story.items.filter(i=>i.id!=='cave-water-god-sword');const q=p.caveWaterGod={stage:stage==='water-first'?0:stage==='water-second'?1:2};if(['water-choice','water-honest','water-reconsider'].includes(stage)){q.offered=true;p.storyItems.protectionSmoke=0;}if(stage==='water-honest')q.honest=true;if(stage==='water-reconsider')q.reconsidered=true;if(stage==='water-missing')p.storyItems.protectionSmoke=0;if(stage.startsWith('water-refused'))Object.assign(q,{stage:3,reward:'declined',declinedStage:stage==='water-refused-first'?1:2,awaitingDreamRebirth:true});if(stage==='water-done'){Object.assign(q,{stage:3,reward:'honest',offered:true,honest:true});p.storyItems.protectionSmoke=5;p.storyItems.strengthPill=1;}}
 function start(id){
  if(!routes[id])throw Error('未知的測試場景');
  // 先建立完整測試初始資料，再替換。正式資料只讀，不備份覆寫或扣回獎勵。
  const local=entries(nativeLocal),route=routes[id];
  for(const k of Object.keys(local))if(k.startsWith('sgk-swallow-')||k.startsWith('tk-save-'))delete local[k];
  const profile={version:1,mode:'story',storyFaction:'蜀',libraryFaction:'蜀',page:'home',tutorial:{status:'skipped',step:0},teams:{},unlocks:{story:{heroes:[],letters:[]},battle:{heroes:[],letters:[]}},storyEvents:{},storyItems:{}};
  if(id.startsWith('town-')){profile.storyEvents={grainRoute:{armyFormed:true}};profile.worldTravel={current:route.group};if(route.group==='宛城')profile.storyEvents.wancheng={ordered:true,won:true,shown:true,wonRoute:'letter'};}
  if(id==='xz-客棧'||id.startsWith('town-')){profile.rewards={wallet:{coins:100,diamonds:0}};profile.storyMorale={value:50};}
  local[villageKey]=JSON.stringify({scene:route.engine==='taoyuan'?route.scene:'home',party:[],seen:[],active:null});
  local[cityKey]=JSON.stringify({scene:route.engine==='xuzhou'?route.scene:'內城',flags:{},history:[],active:null});
  if(id.startsWith('yellow-')){const flags=['launched','briefed','scouted','outpostBriefed','outpostWon','outpostShown','hqKnown'];const last=id==='yellow-camp'?0:id==='yellow-outpost'?2:6;profile.storyEvents={grainRoute:{completed:true,armyFormed:true,captainGift:true},yellowOpening:Object.fromEntries(flags.slice(0,last+1).map(f=>[f,true]))};}
  if(id.startsWith('han-')){const row=HanTestScenes.find(r=>'han-'+r[0]===id);profile.storyEvents={grainRoute:{armyFormed:true,captainGift:true,completed:true},yellowOpening:{completed:true},hanCampaign:Object.fromEntries(HanSceneStages.slice(0,HanSceneStages.indexOf(row[2])+1).map(f=>[f,true]))};}
  if(id.startsWith('wan-'))seedWan(profile,route.stage||'wan-ordered');if(route.stage?.startsWith('water-'))seedWater(profile,route.stage);
  local[mainKey]=JSON.stringify(profile);
  if(window.GuideSimulation)GuideSimulation.seed(profile,local,route);
  put(recordKey,JSON.stringify({id,local,session:{},...(route.stage?{stage:route.stage}:{}),...(id==='town-wancheng'||id.startsWith('town-wancheng-')?{stage:'wanTownOpen'}:{})}));
  window.top.location.href=window.GUIDE_EDITION?new URL(route.url,location.href).href:route.url;
 }
 function exit(){const r=read();if(r){r.exiting=true;put(recordKey,JSON.stringify(r));}window.top.location.href='場景重測.html';}
 function notice(text){const el=document.getElementById('sceneTestNotice');if(el)el.textContent=text;}
 function holdNavigation(label){if(!read())return false;notice('此處原本會前往「'+label+'」。場景測試保留在原圖；請用上方選單切換場景。');return true;}
 function getPath(obj,path){return path.reduce((v,k)=>v?.[k],obj);}
 function setPath(obj,path,value){let x=obj;for(const k of path.slice(0,-1))x=x[k]??={};x[path.at(-1)]=value;}
 const items=[
  ['rabbit','小兔布偶',hiddenKey,['rabbitDoll']],['candy','糖葫蘆',hiddenKey,['tanghulu']],['paste','茯苓草本膏',hiddenKey,['fulingPaste']]
 ];
 const stages={
  taoyuan:[['initial','一般／未觸發'],['revealed','關羽、張飛已現身（尚未加入）'],['companions','關羽、張飛已加入'],['flower','已聽村長介紹、接下小花任務'],['jewelry','已接下樵夫首飾任務'],['banquet','飲宴完成、可以結義'],['homeRest','戰後可回家休息'],['homeRested','已在家休息一晚']],
  xuzhou:[['grainRoute','糧道已問路'],['grainMing','已聽明叔、隊長出現'],['grainSaved','救援演出完成、待贈禮'],['grainGift','已領皮甲、待回城覆命'],['grainReport','已回城覆命、客棧問隊長'],['grainTrail','客棧已取得隊長線索、待管事確認'],['grainCamp','已核對刻記、可進匪寨'],['grainWon','奪糧已勝、待清點'],['grainChecked','糧車已查驗、待管事接運'],['grainVerified','已安排接運、待最後覆命'],['grainDone','護糧覆命完成、待陶謙成軍'],['grainArmy','已領成軍獎勵'],['initial','一般／首次拜訪'],['apprentice','已初訪藥童（測糖葫蘆分支）'],['introduced','書吏已引薦糜竺'],['accepted','已接受護糧委託'],['steward','已見糧隊管事'],['slept','已住宿、次日查問'],['missing','已知護軍失聯、待問糧道路線'],['miElder','已聽糜太公心事'],['miZhen','已觸發待嫁、尚未成軍'],['miMatchReady','已成軍且待嫁、可找糜竺說媒'],['miMatchDone','糜竺說媒完成、尚未成婚'],['rescued','雲龍山救援完成、華陀回家']],
  yunlong:[['initial','一般／盜賊未擊退'],['bandits','盜賊已擊退、大牛可對話'],['daniu','已與大牛交談、華陀出現'],['huatuo','已與華陀交談、可接大牛'],['collected','已接回大牛、準備救小牛'],['rescued','小牛已救醒、救援寶箱出現']]
 };
 // 僅列出此圖人物、事件實際使用的前置條件。
 const sceneConditions={
  taoyuan:{stages:['initial','homeRest','homeRested'],flags:['Party']},
  village:{stages:['initial','revealed','companions','banquet'],flags:['Party','Oath']},
  east:{stages:['initial','jewelry'],flags:['Dream']},
  west:{stages:['initial','jewelry']},
  chiefHome:{stages:['initial','flower'],items:['rabbit']},
  zhangHome:{stages:['initial','companions','banquet'],flags:['Party','Oath']},
  xuzhouWest:{stages:['initial','accepted','steward','slept','missing','grainRoute','grainSaved','grainGift','grainReport','grainTrail','grainCamp','grainWon','grainChecked','grainVerified','grainDone'],flags:['Party']},
  'xz-城主府':{stages:['initial','introduced','accepted','grainSaved','grainGift','grainReport','grainTrail','grainCamp','grainWon','grainChecked','grainVerified','grainDone','grainArmy','miZhen','miMatchReady','miMatchDone'],flags:['Party','Oath']},
  'xz-役所':{stages:['initial','introduced','accepted','steward','slept','missing','grainSaved','grainGift','grainReport','grainTrail','grainCamp','grainWon','grainChecked','grainVerified','grainDone'],flags:['Party']},
  'xz-客棧':{stages:['initial','steward','slept','grainReport','grainTrail','grainCamp','grainWon','grainChecked','grainVerified','grainDone']},
  'xz-糧道谷關':{stages:['grainRoute','grainMing','grainSaved','grainGift','grainReport','grainTrail','grainCamp','grainWon','grainChecked','grainVerified','grainDone']},
  'xz-茶站':{stages:['grainRoute','grainMing']},
  'xz-盜糧匪寨':{stages:['grainCamp','grainWon','grainChecked','grainVerified','grainDone']},
  'xz-防具店':{stages:['initial','grainReport']},
  'xz-糜家':{stages:['initial','miElder','miZhen','miMatchReady','miMatchDone'],flags:['Party']},
  'xz-藥師家':{stages:['initial','apprentice','rescued'],items:['candy']},
  yunlong:{stages:stages.yunlong.map(([id])=>id),items:['paste'],flags:['Dream']}
 };
 const yellowStages=["launched","briefed","scouted","outpostBriefed","outpostWon","outpostShown","hqKnown","hqBriefed","hqWon","hqShown","reported","completed"];
stages.xuzhou.push(...yellowStages.map((flag,i)=>['yellow-'+flag,['已聽出征','軍吏任務已聽','前哨已開放','鄧茂已交談','前哨勝利待演出','鄧茂已撤退','主營已查明','程遠志已交談','主營勝利待演出','程遠志已撤退','軍吏回報完成','陶謙覆命完成'][i]]));
sceneConditions['yellow-camp']={stages:['yellow-launched','yellow-briefed','yellow-scouted','yellow-outpostShown','yellow-hqKnown','yellow-hqShown','yellow-reported','yellow-completed']};
sceneConditions['yellow-outpost']={stages:['yellow-scouted','yellow-outpostBriefed','yellow-outpostWon','yellow-outpostShown']};
sceneConditions['yellow-hq']={stages:['yellow-hqKnown','yellow-hqBriefed','yellow-hqWon','yellow-hqShown','yellow-completed']};
sceneConditions['xz-城主府'].stages.push('yellow-launched','yellow-reported','yellow-completed');
stages.xuzhou.push(['yellow-looted','全段完成／探索物品已領']);for(const id of ['yellow-camp','yellow-outpost','yellow-hq'])sceneConditions[id].stages.push('yellow-looted');
const wanLabels={ordered:'朱儁委任・尋找父子',mineFound:'已找到父子・待接受尋藥請託',mineRequested:'已請託・尚未採取石乳',mineCollected:'持有萬年石乳・待交付',letter:'持有陳太爺親筆勸降書',hanWon:'首戰勝利・無書待攻城',surrendered:'韓忠已投降・勸降書已消耗',settled:'百姓已安置',completed:'朱儁覆命完成'};const wanOptions=WanSceneStages.map(f=>['wan-'+f,wanLabels[f]]);wanOptions.push(['wan-hanWonLetter','首戰勝利・持親筆勸降書待招降'],['wan-directWon','第二戰攻城勝利']);stages.xuzhou.push(...wanOptions);for(const id of Object.keys(routes).filter(id=>id.startsWith('wan-')))sceneConditions[id]={stages:wanOptions.map(x=>x[0])};
const waterOptions=[['water-first','第一次：5金幣許願／拒絕中止'],['water-second','第二次：10金幣免戰／拒絕中止'],['water-third','第三次：持有護身煙・從詢問開始'],['water-missing','第三次：沒有護身煙・測試持有判斷'],['water-choice','已投入：護身煙／銅仙丹／青銅劍'],['water-honest','誠實：接受贈禮／反悔'],['water-reconsider','反悔後：護身煙禁選'],['water-refused-first','第一次已拒絕・等待夢輪迴'],['water-refused-second','第二次已拒絕・等待夢輪迴'],['water-done','誠實接受完成・不能重複領獎']];
stages.xuzhou.push(...waterOptions);sceneConditions['wan-water-god']={stages:waterOptions.map(x=>x[0])};sceneConditions['wan-mine-內洞']={stages:[...waterOptions.map(x=>x[0]),...wanOptions.map(x=>x[0])]};
stages.xuzhou.push(...GuideSimulation.dongStages);for(const id of Object.keys(routes).filter(id=>id.startsWith('dong-')))sceneConditions[id]={stages:GuideSimulation.dongStages.map(x=>x[0])};stages.shu=[['initial','本段起點']];function conditions(){return sceneConditions[read().id]||{stages:['initial']};}
 const hanLabels=['已啟程','已拜會盧植','已問接應道路','接應戰前對話完','接應勝利待演出','車隊入營','已奉書赴長社','已向皇甫嵩遞書','朱儁軍令已聽','長社戰前對話完','長社勝利待演出','賊軍已退','長社回報完成','已送別盧植','朱儁下令南下','南陽軍情已聽'];
 stages.xuzhou.push(...HanSceneStages.map((f,i)=>['han-'+f,hanLabels[i]]));
 for(const [id,name,first]of HanTestScenes){const end={lu:'dispatched',relief:'reliefShown',camp:'completed',fire:'fireReported',road:'escortHeard',south:'completed'}[id];sceneConditions['han-'+id]={stages:HanSceneStages.slice(HanSceneStages.indexOf(first),HanSceneStages.indexOf(end)+1).map(f=>'han-'+f)};}
 sceneConditions['xz-城主府'].stages.push('han-departed','han-completed');sceneConditions['han-south'].stages.push(...wanOptions.map(x=>x[0]));
 const wanTownStages=[['wanTownOccupied','黃巾佔領中・禁止進城'],['wanTownHanOnly','首戰勝利・尚未攻城或招降・禁止進城'],['wanTownOpen','賊軍撤退・已開城・尚未安民'],['wanTownReported','安民與覆命完成・已開城']];
 stages.xuzhou.push(...wanTownStages);
 for(const id of Object.keys(routes).filter(id=>id==='town-wancheng'||id.startsWith('town-wancheng-')))sceneConditions[id]={stages:wanTownStages.map(x=>x[0])};
 function availableItems(){return items.filter(([id])=>conditions().items?.includes(id));}
 function availableStages(){return stages[current().engine].filter(([id])=>conditions().stages.includes(id));}
 function flagChecked(id){return conditions().flags?.includes(id)&&document.getElementById('sceneTest'+id)?.checked;}
 function applyConditions(){
  const route=current(),stage=availableStages().some(([id])=>id===document.getElementById('sceneTestStage').value)?document.getElementById('sceneTestStage').value:'initial';
  let p=storeObject(mainKey),v=storeObject(villageKey),h=storeObject(hiddenKey),c=storeObject(cityKey);
  p.storyEvents={};delete p.storyItems?.damagedLeatherArmor;if(p.equipment?.story?.items)p.equipment.story.items=p.equipment.story.items.filter(i=>i.id!=='grain-route-repaired-armor');v.seen=[];v.party=[];v.guanRevealed=false;v.zhangRevealed=false;v.active=null;c.flags={};c.active=null;c.sleepPending=false;
  delete h.flowerQuest;delete h.flowerVisits;delete h.huatuoCompleted;
  if(flagChecked('Party')){v.party=['關羽','張飛'];}
  if(route.engine==='taoyuan'){
   p.storyMorale={value:100,homeRestCount:0,settled:{}};
   saveObject('sgk-swallow-village-journey-v1',{wins:[],visited:false});
   if(stage==='homeRest'||stage==='homeRested'){v.seen=['mother'];p.storyMorale={value:stage==='homeRest'?97:100,homeRestCount:stage==='homeRest'?0:1,settled:{'guide-home-rest':{outcome:'win',cost:3,coins:1,at:0}}};}
   if(stage==='revealed'){v.guanRevealed=true;v.zhangRevealed=true;}
   if(stage==='companions'||stage==='banquet')v.party=['關羽','張飛'];
   if(stage==='flower'){v.seen=['villageChief'];h.flowerQuest='searching';h.flowerVisits=2;}
   if(stage==='jewelry')p.storyEvents.woodcutterJewelry='searching';
   if(stage==='banquet')v.seen=['banquet'];
  }
  if(route.engine==='xuzhou'){
   delete p.townLodging;
   if(stage.startsWith('wan-'))seedWan(p,stage);if(stage.startsWith('water-'))seedWater(p,stage);
   if(stage.startsWith('han-')){p.storyEvents={grainRoute:{armyFormed:true,captainGift:true,completed:true},yellowOpening:{completed:true},hanCampaign:Object.fromEntries(HanSceneStages.slice(0,HanSceneStages.indexOf(stage.slice(4))+1).map(f=>[f,true]))};delete p.storyItems?.antidotePowder;if(p.equipment?.story?.items)p.equipment.story.items=p.equipment.story.items.filter(i=>i.id!=='han-campaign-armor');}
   if(stage==='yellow-looted'){p.storyEvents.grainRoute={completed:true,armyFormed:true,captainGift:true};p.storyEvents.yellowOpening={...Object.fromEntries(yellowStages.map(f=>[f,true])),hqPillGranted:true,loot:{campBag:true,outpostChest:true,hqChest:true}};}
   if(stage.startsWith('yellow-')&&stage!=='yellow-looted'){p.storyEvents.grainRoute={completed:true,armyFormed:true,captainGift:true};p.storyEvents.yellowOpening=Object.fromEntries(yellowStages.slice(0,yellowStages.indexOf(stage.slice(7))+1).map(f=>[f,true]));c.flags.volunteerArmyFormed=true;}
   if(current()===routes['xz-客棧']){p.rewards??={};p.rewards.wallet={coins:100,diamonds:0};p.storyMorale={...(p.storyMorale||{}),value:50};}
   const grainStages=['grainRoute','grainMing','grainSaved','grainGift','grainReport','grainTrail','grainCamp','grainWon','grainChecked','grainVerified','grainDone','grainArmy'];
   const gn=grainStages.indexOf(stage);
   if(gn>=0){
    c.flags={introduced:true,accepted:true,steward:true,slept:true,missing:true};
    const g=p.storyEvents.grainRoute={};
    const milestones=[['routeKnown'],['heardMing'],['captainBriefed','rescueWon','rescueShown'],['captainGift'],['reported'],['trailKnown'],['marksKnown'],['campBriefed','campWon','campShown'],['cargoChecked'],['cargoVerified'],['completed'],['armyFormed']];
    for(const flags of milestones.slice(0,gn+1))for(const flag of flags)g[flag]=true;
    if(g.captainGift){p.storyItems??={};p.storyItems.damagedLeatherArmor=1;}
    p.rewards??={};p.rewards.wallet={coins:100,diamonds:0};
   }
   if(stage==='miMatchReady'||stage==='miMatchDone'){
    c.flags={introduced:true,accepted:true,steward:true,slept:true,missing:true,volunteerArmyFormed:true,miElderHeard:true,miZhenAwaitingMarriage:true,miZhenVisitors:v.party.slice()};
    if(stage==='miMatchDone')c.flags.miMatchmakingDiscussed=true;
    p.storyEvents.grainRoute={routeKnown:true,heardMing:true,captainBriefed:true,rescueWon:true,rescueShown:true,captainGift:true,reported:true,trailKnown:true,marksKnown:true,campBriefed:true,campWon:true,campShown:true,cargoChecked:true,cargoVerified:true,completed:true,armyFormed:true};
   }
   if(stage==='apprentice')c.flags.apprenticeFirst=true;
   const chain=['introduced','accepted','steward','slept','missing'];const n=chain.indexOf(stage);chain.forEach((k,i)=>{if(i<=n)c.flags[k]=true;});
   if(stage==='miElder'||stage==='miZhen')c.flags.miElderHeard=true;
   if(stage==='miZhen'){c.flags.miZhenAwaitingMarriage=true;c.flags.miZhenVisitors=v.party.slice();}
   if(stage==='rescued')p.storyEvents.yunlongRescue={daniuCollected:true,medicineUsed:true,rescued:true,chestOpened:true,completed:true};
  }
  if(route.engine==='yunlong'){
   const n=['initial','bandits','daniu','huatuo','collected','rescued'].indexOf(stage);
   if(n>=1)p.storyEvents.yunlongBanditsDefeated={runId:'guide-test',at:Date.now()};
   if(n>=2)p.storyEvents.yunlongDaniuTalkCompleted=true;
   if(n>=3)p.storyEvents.yunlongHuatuoTalkCompleted=true;
   if(n>=4)p.storyEvents.yunlongRescue={daniuCollected:true};
   if(n>=5)Object.assign(p.storyEvents.yunlongRescue,{medicineUsed:true,rescued:true});
  }
  if(stage.startsWith('wanTown')){p.storyEvents={grainRoute:{armyFormed:true},hanCampaign:Object.fromEntries(HanSceneStages.map(f=>[f,true])),wancheng:{ordered:true}};const w=p.storyEvents.wancheng;if(stage==='wanTownHanOnly')Object.assign(w,{briefed:true,hanWon:true,hanShown:true,hanRoute:'direct'});if(['wanTownOpen','wanTownReported'].includes(stage))Object.assign(w,{won:true,shown:true,wonRoute:'letter'});if(stage==='wanTownReported')Object.assign(w,{settled:true,completed:true});p.worldTravel={current:'宛城'};}
  if(flagChecked('Oath'))p.storyEvents.peachOath=true;
  if(flagChecked('Dream'))p.storyEvents.dreamReincarnationTriggered=true;
  if(stage.startsWith('dong-'))GuideSimulation.seedDong(p,stage);const objects={[mainKey]:p,[villageKey]:v,[hiddenKey]:h,[cityKey]:c};
  for(const [id,,key,path,amount=1] of availableItems())setPath(objects[key],path,document.getElementById('scene-item-'+id).checked?amount:0);
  // 道具持有與領取地點的已領取標記分開，方便測提前取得／交付分支。
  v.scene=route.engine==='taoyuan'?route.scene:v.scene;c.scene=route.engine==='xuzhou'?route.scene:c.scene;
  for(const [key,obj] of Object.entries(objects))saveObject(key,obj);
  localStorage.setItem('sgk-guide-seed',JSON.stringify({profile:p,scene:route.scene}));const r=read();r.stage=stage;put(recordKey,JSON.stringify(r));location.reload();
 }
 window.SceneTest={start,exit,active:()=>!!read(),routes,current,holdNavigation};
 // 先攔截舊頁的連結；測試用切換僅經控制列進行。
 document.addEventListener('click',e=>{if(catalogPage||!read()||e.target.closest('#sceneTestBar,#guideProductNav'))return;const a=e.target.closest('a[href]');if(a){e.preventDefault();e.stopImmediatePropagation();holdNavigation(a.textContent.trim()||a.getAttribute('href'));}},true);
 document.addEventListener('DOMContentLoaded',()=>{
  const r=read();
  if(!r&&['共用室內場景預覽.html','徐州城內城預覽.html'].some(p=>decodeURIComponent(location.pathname).endsWith('/'+p))){const link=document.createElement('a');link.href='場景重測.html';link.textContent='場景劇情測試／電子攻略';link.style.cssText='display:inline-block;margin:8px;padding:6px 12px;background:#724b3a;color:#fff8e8;border-radius:6px';(document.querySelector('header')||document.body).append(link);}
  if(catalogPage||!r||window.GameAudioShell||decodeURIComponent(location.pathname).endsWith('/index.html'))return;
  const style=document.createElement('style');style.textContent='.scene-guide-test>header a,.scene-guide-test>.story>header a{display:none}#sceneTestBar{flex-shrink:0;position:relative;z-index:100;background:#f4ecd7;color:#294236;border-bottom:2px solid #897456;padding:8px;font:14px sans-serif;max-height:40dvh;overflow:auto}#sceneTestBar .test-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#sceneTestBar button,#sceneTestBar select{font:inherit;max-width:100%;padding:6px;border:1px solid #a69a7b;border-radius:5px;background:#fffaf0;color:#294236}#sceneTestBar [hidden]{display:none!important}#sceneTestBar details{margin-top:6px}#sceneTestBar summary{cursor:pointer}#sceneTestBar label{display:inline-flex;gap:4px;align-items:center;margin:6px}#sceneTestNotice{margin:5px 0 0;font-size:12px;line-height:1.5}';document.head.append(style);
  const bar=document.createElement('aside');bar.id='sceneTestBar';
  bar.innerHTML='<div class="test-row"><strong>場景劇情測試</strong><select id="sceneTestSelect" aria-label="選擇測試場景"></select><button id="sceneTestReset">恢復初始值</button><button id="sceneTestExit">返回圖鑑</button></div><details><summary>劇情觸發道具／事件條件</summary><div id="sceneTestItems"></div><label>事件階段 <select id="sceneTestStage"></select></label><label><input type="checkbox" id="sceneTestParty">關羽、張飛同行</label><label><input type="checkbox" id="sceneTestOath">已桃園結義</label><label><input type="checkbox" id="sceneTestDream">已觸發夢輪迴</label><button id="sceneTestApply">套用條件</button><p>套用後結束當前對話，點人物卡測試分支；不會修改正式遊戲。</p></details><p id="sceneTestNotice" role="status">點人物／事件卡展開劇情；出口只提示去向，不離開此圖。所有獎勵僅供測試。</p>';
  document.body.classList.add('scene-guide-test');document.body.prepend(bar);
  if(r.id==='town-wancheng'||r.id.startsWith('town-wancheng-'))notice('宛城預設為戰後開城。展開事件條件可切換佔領中、韓忠敗退或已覆命；未開城時會停在城門，套用開城狀態後回到所選城內設施。正式存檔不受影響。');
  if(['wan-water-god','wan-mine-內洞'].includes(r.id)){bar.querySelector('details').open=true;notice('水神模擬：初始金幣100、護身煙1個。選擇事件階段後按套用條件，再點池面？；拒絕中止、三選一、接受及反悔皆沿用正式對話。可恢復初始值重玩，不影響正式存檔。');const summary=document.createElement('p');summary.id='waterTestState';summary.style.cssText='margin:4px 0;font-size:12px';bar.append(summary);const update=()=>{const p=storeObject(mainKey),q=window.FiveVFiveGame?.read().caveWaterGod||p.caveWaterGod||{};summary.textContent='測試金幣 '+(p.rewards?.wallet?.coins||0)+' · 護身煙 '+(p.storyItems?.protectionSmoke||0)+' · 赤心丹 '+(p.storyItems?.redHeartPill||0)+' · 力量屬性丹 '+(p.storyItems?.strengthPill||0)+(q.awaitingDreamRebirth?' · 第'+q.declinedStage+'次拒絕，等待夢輪迴':q.stage===3?' · 事件完成':q.reconsidered?' · 已反悔，護身煙禁選':'');};document.addEventListener('click',()=>queueMicrotask(update));update();}
  // This grants only the isolated preview companion; real saves are never read or changed.
  if(window.SceneTreasure){
   const mouse=document.createElement('button');mouse.id='sceneTestMouse';mouse.textContent='噬金鼠尋寶（模擬）';
   mouse.onclick=()=>{const p=storeObject(mainKey);p.storyCompanions??={};p.storyCompanions.goldEatingMouse={name:'噬金鼠',following:true};saveObject(mainKey,p);window.SceneTreasure.search();};
   bar.querySelector('.test-row').append(mouse);
   const reward={不知名炎洞:['flameReward','flameCaveVictory'],水火融洞:['serpentReward','serpentCaveVictory'],石乳深窟:['zhaoReward','zhaoCaveVictory']}[current()?.scene];
   if(reward&&window.EncounterRules){const win=document.createElement('button');win.id='sceneTestTreasureVictory';win.textContent='模擬本場戰鬥勝利';win.disabled=!!FiveVFiveGame.read()[reward[1]];win.onclick=()=>{const g=FiveVFiveGame,p=g.read();if(window.EncounterRules[reward[0]](p,'guide-treasure-'+r.id,'items')){localStorage.setItem(g.key,JSON.stringify(p));if(reward[1]==='zhaoCaveVictory'){const profile=storeObject(mainKey);profile.storyEvents.wancheng.zhaoCaveWon=true;saveObject(mainKey,profile);}location.reload();}};bar.querySelector('.test-row').append(win);}

   const help=document.createElement('p');help.style.cssText='margin:5px 0;font-size:12px;line-height:1.5';help.textContent='尋寶模擬：先查看清單，返回場景自行點擊拾取，再次尋寶便會移除已取得物品。不標位置；「恢復初始值」可重玩，切換場景會建立該場景的新測試資料。';bar.append(help);
  }
  if(r.id==='xz-客棧')notice('住宿重測：初始／套用條件設為測試金幣 100、士氣 50。可重測付費與劇情免費住宿；不影響正式存檔。');
  const select=document.getElementById('sceneTestSelect');for(const [id,route] of Object.entries(routes)){const o=new Option(route.group+'・'+route.name,id);select.add(o);}select.value=r.id;select.onchange=()=>start(select.value);
  document.getElementById('sceneTestReset').onclick=()=>{if(confirm('恢復此場景初始狀態？測試道具與事件進度將清除，正式遊戲不受影響。'))start(r.id);};
  document.getElementById('sceneTestExit').onclick=()=>{const record=read();record.exiting=true;put(recordKey,JSON.stringify(record));window.top.location.href='場景重測.html?back=guide';};
  for(const [id,label,key,path] of availableItems()){const wrap=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.id='scene-item-'+id;check.checked=!!getPath(storeObject(key),path);wrap.append(check,document.createTextNode(label));document.getElementById('sceneTestItems').append(wrap);}
  const stageSelect=document.getElementById('sceneTestStage');for(const [id,label] of availableStages())stageSelect.add(new Option(label,id));stageSelect.value=availableStages().some(([id])=>id===r.stage)?r.stage:availableStages()[0]?.[0]||'initial';
  stageSelect.closest('label').hidden=availableStages().length<2;
  for(const name of ['Party','Oath','Dream']){const check=document.getElementById('sceneTest'+name);check.disabled=!conditions().flags?.includes(name);check.closest('label').hidden=check.disabled;}
  if(availableStages().length<2&&!availableItems().length&&!conditions().flags?.length)bar.querySelector('details').hidden=true;
  document.getElementById('sceneTestParty').checked=storeObject(villageKey).party?.length===2;
  document.getElementById('sceneTestOath').checked=!!storeObject(mainKey).storyEvents?.peachOath;
  document.getElementById('sceneTestDream').checked=!!storeObject(mainKey).storyEvents?.dreamReincarnationTriggered;
  document.getElementById('sceneTestApply').onclick=applyConditions;
 });
})();
