'use strict';
window.FiveVFiveGame=(()=>{
 const demo232=typeof location!=='undefined'&&new URLSearchParams(location.search).get('formation')==='232';
 const campaign=!!window.SWALLOW_CAMPAIGN;
 const key=campaign?'sgk-swallow-party-v1':demo232?'sgk-seven-232-preview-v1':'sgk-five-v-five-preview-v1',story=SharedGrainStory;
 const formations={front3:{name:'前三後二',rows:[0,1,0,1,0],columns:[1,2,3,4,5]},front2:{name:'前二後三',rows:[1,0,1,0,1],columns:[1,2,3,4,5]},wedge:{name:'錐形陣',rows:[0,1,1,2,2],columns:[3,2,4,1,5]}};
 if(demo232){for(const id of Object.keys(formations))delete formations[id];formations.front3={name:'前二中三後二（七人試排）',rows:[2,0,1,0,2,1,1],columns:[2,2,3,4,4,1,5]};}
 // Provisional turn-based effects, independent from tower-defense combat balance.
 const strategies={fire:{name:'火計',cost:3,side:'enemy',intelligence:65,description:'對一名敵人造成較高傷害'},heal:{name:'赤心計',cost:2,side:'ally',intelligence:50,description:'依施放武將輔助力恢復一名存活武將'}};
 // Swallow rules are independent of tower defense; retain fire/heal save IDs.
 if(campaign){
  const rows=[
   ['fire','練火計',3,'enemy',65,1,'damage',1.45,false,'火攻'],
   ['water','水途計',3,'enemy',65,3,'damage',1.55,false,'水攻'],
   ['stone','落石計',4,'enemy',68,5,'damage',1.7,false,'落石'],
   ['blaze','炎熱計',7,'enemy',75,10,'damage',1.15,true,'火攻'],
   ['flood','洪水計',9,'enemy',82,18,'damage',1.5,true,'水攻'],
   ['avalanche','激石計',11,'enemy',88,26,'damage',1.85,true,'落石'],
   ['heal','赤心計',2,'ally',50,1,'heal',1.2,false,'恢復'],
   ['bronze','銅仙計',4,'ally',70,8,'heal',2.5,false,'恢復'],
   ['silver','銀仙計',7,'ally',78,16,'heal',1.5,true,'恢復'],
   ['gold','金仙計',11,'ally',88,28,'heal',2.7,true,'恢復'],
   ['guard','擊柔計',4,'ally',72,6,'guard',.7,true,'輔助'],
   ['ward','策減計',4,'ally',75,9,'ward',.7,true,'輔助'],
   ['boost','倍擊計',4,'ally',78,12,'boost',1.5,false,'輔助'],
   ['doubt','疑心計',4,'enemy',80,14,'doubt',0,false,'妨害'],
   ['dispel','解策計',3,'ally',75,10,'dispel',0,false,'輔助']
  ];
  for(const [id,name,cost,side,intelligence,level,effect,power,all,category]of rows){const detail=effect==='damage'?'謀攻×'+power:effect==='heal'?'輔助力×'+power:effect==='guard'?'物理減傷30%，含本回合共2回合':effect==='ward'?'計策減傷30%，含本回合共2回合':effect==='boost'?'普攻傷害+50%，含本回合共2回合':effect==='doubt'?'50%～85%機率使下次行動失敗；至下回合末失效':'解除疑心';strategies[id]={name,cost,side,intelligence,level,effect,power,all,category,description:category+'・'+(all?'全體':'單體')+'・'+detail+(category==='水攻'?'；水域增傷25%':category==='落石'?'；山地增傷25%':'')};}
 }
 function tacticKey(s,u){const i=s.party.indexOf(u);return i>=0?'ally:'+i:'enemy:'+s.battle.enemies.indexOf(u);}
 function tacticStatus(s,u,key){return campaign&&(s.battle.statuses?.[key]?.[tacticKey(s,u)]||0)>=s.battle.round;}
 function setTacticStatus(s,u,key,round){const st=s.battle.statuses??={};(st[key]??={})[tacticKey(s,u)]=round;}
 const items={redHeartPill:{name:'赤心丹',heal:40},bronzePill:{name:'銅仙丹',heal:75},revivalPill:{name:'復活丹',revive:true}};
 const initial=()=>({version:1,scene:campaign?'桃源村':'糧道谷關',progress:demo232?{routeKnown:true,rescueWon:true,rescueShown:true}: {routeKnown:true},coins:100,items:{},party:(campaign?['劉備']:demo232?['劉備','關羽','張飛','趙雲','黃忠','許褚','徐晃']:['劉備','關羽','張飛','趙雲','黃忠']).map((name,i)=>({name,max:260+i*15,hp:260+i*15,attack:80+i*3,speed:10+i,xp:0})),active:null,battle:null});
 function read(){const raw=localStorage.getItem(key),s=raw?JSON.parse(raw):initial();if(s.version!==1||!Array.isArray(s.party)||(campaign?(s.party.length<1||s.party.length>5):s.party.length!==(demo232?7:5)))throw Error('新版驗證存檔格式不符，未覆寫原資料');
  s.formation=formations[s.formation]?s.formation:'front3';s.formationOrder=validOrder(s.formationOrder,s.party.length)?s.formationOrder:s.party.map((_,i)=>i);s.spMax??=24;s.sp??=24;for(const [i,u]of s.party.entries()){u.speed??=10+i;u.xp??=0;}
  // One-time preview supplies; old saves keep their items, HP and story progress.
  if(!s.combatSuppliesV2){for(const [id,n]of Object.entries({redHeartPill:5,bronzePill:3,revivalPill:3}))s.items[id]=(s.items[id]||0)+n;s.combatSuppliesV2=true;}
  if(!campaign&&!s.previewRevival999){s.items.revivalPill=Math.max(999,s.items.revivalPill||0);s.previewRevival999=true;}
  if(s.battle){const b=s.battle;b.enemyFormation=formations[b.enemyFormation]?b.enemyFormation:(demo232?'front3':'front2');b.formation=formations[b.formation]?b.formation:s.formation;b.formationOrder=validOrder(b.formationOrder,s.party.length)?b.formationOrder:[...s.formationOrder];b.mode??='manual';b.log??=[];for(const [i,u]of b.enemies.entries())u.speed??=9+i;
   if(!b.queue){b.queue=s.party.map((u,index)=>({side:'ally',index})).filter(v=>v.index>=b.turn&&s.party[v.index].hp>0).concat(b.enemies.map((u,index)=>({side:'enemy',index})));b.cursor=0;}
   if(!b.phase){b.orders={};b.planAt=0;b.fallen=[];if(b.outcome)b.phase='ended';else if(b.mode!=='manual')b.phase='executing';else{b.remaining=b.queue.slice(b.cursor);b.planners=b.remaining.filter(v=>v.side==='ally'&&s.party[v.index].hp>0).map(v=>v.index);b.phase=b.planners.length?'planning':'executing';b.turn=b.planners[0]??-1;}}
   b.orders??={};b.planners??=[];b.planAt??=0;b.fallen??=[];
  }if(campaign)window.SwallowGrowth?.sync(s);return s;
 }
 function change(fn){const s=read(),result=fn(s);if(campaign)window.SwallowGrowth?.sync(s);localStorage.setItem(key,JSON.stringify(s));return result;}
 function advance(s,flag){if(!story.canAdvance(flag,s.progress))throw Error('請先完成前段對話');if(flag==='captainGift')s.items.damagedLeatherArmor=(s.items.damagedLeatherArmor||0)+1;if(flag==='reported'){s.coins+=60;s.trainingXP=(s.trainingXP||0)+100;}s.progress[flag]=true;}
 function talk(lines,flag=null){return change(s=>{if(s.battle?.outcome===null)throw Error('請先結束戰鬥');s.active={lines,index:0,flag};});}
 function next(){return change(s=>{if(!s.active)return null;const a=s.active;if(a.index<a.lines.length-1){a.index++;return null;}if(a.flag)advance(s,a.flag);s.active=null;return a.flag;});}
 // Prototype troop values; names follow the requested early-chapter roster, not FC balance data.
 const basicTroops={
  '黃巾賊':{hp:170,attack:18,speed:10,weapons:['刀','槍','弓']},'義賊':{hp:160,attack:17,speed:12,weapons:['劍','弓']},
  '土匪':{hp:180,attack:20,speed:9,weapons:['刀','斧']},'士兵':{hp:180,attack:19,speed:10,weapons:['槍','劍']},
  '官兵':{hp:190,attack:20,speed:10,weapons:['槍','刀']},'山賊':{hp:180,attack:20,speed:10,weapons:['斧','弓']},
  '海盜':{hp:180,attack:21,speed:11,weapons:['刀','槍']},'流民':{hp:150,attack:15,speed:10,weapons:['刀']},
  '馬賊':{hp:170,attack:19,speed:14,weapons:['槍','弓']},'盜賊':{hp:150,attack:18,speed:13,weapons:['刀','劍']}
 };
 const troopPools={road:['黃巾賊','黃巾賊','土匪','義賊','盜賊','流民','馬賊'],mountain:['黃巾賊','山賊','山賊','土匪','盜賊'],military:['士兵','官兵'],coast:['海盜','海盜','盜賊']};
 const sweepAreas={'徐州驗證區':'road','糧道谷關':'road','盜糧匪寨':'mountain'};
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 // Fixed regional levels and troop attributes; never scale enemies to the player's party.
 const troopAbilities={黃巾賊:[52,30,42,58,45,30],義賊:[49,42,45,52,60,45],土匪:[62,24,35,66,36,22],士兵:[54,35,58,60,45,35],官兵:[58,40,65,63,44,38],山賊:[58,25,36,62,50,25],海盜:[61,35,43,61,56,30],流民:[40,28,25,45,42,25],馬賊:[56,28,42,55,70,25],盜賊:[48,40,32,48,65,28]};
 const troopLevels={road:1,mountain:3,military:4,coast:5};
 function troop(name,weapon,level=1){const d=basicTroops[name],held=weapon||pick(d.weapons);if(campaign){const [str,int,lead,body,agi,charm]=troopAbilities[name],stats=HeroCombat.permanent(HeroCombat.calculate({str,int,lead,body,agi,charm},'青',1),level);return {name,troop:name,quality:'青',weapon:held,level,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,combatVersion:2};}const hp=d.hp+Math.floor(Math.random()*3)*10;return {name,troop:name,quality:'白',weapon:held,max:hp,hp,attack:d.attack,speed:d.speed};}
 function troopTeam(pool){return Array.from({length:5},()=>troop(pick(troopPools[pool]),null,troopLevels[pool]));}
 const travelRoutes=[{places:['徐州驗證區','糧道谷關'],name:'徐州糧道',chance:.3,pool:'road'},{places:['糧道谷關','盜糧匪寨'],name:'黑風寨山道',chance:.3,pool:'mountain'}];
 function encounter(s,route,to,kind='encounter'){
  s.battle={id:crypto.randomUUID(),kind,terrain:route.pool==='coast'?'water':route.pool==='mountain'?'mountain':'plain',journey:{from:s.scene,to,route:route.name},round:1,turn:0,outcome:null,mode:'manual',formation:s.formation,formationOrder:[...s.formationOrder],enemyFormation:pick(Object.keys(formations)),log:[kind==='sweep'?'出城掃蕩賊寇！':route.name+'途中遭遇賊寇！'],enemies:troopTeam(route.pool)};prepare(s);s.active=null;
 }
 function sweep(){return change(s=>{if(s.battle||s.active)throw Error('請先結束目前戰鬥或對話');const pool=sweepAreas[s.scene];if(!pool)throw Error('請從城鎮或野外出口掃蕩');if(s.party.every(u=>u.hp<=0))throw Error('隊伍無法作戰，請先使用復活丹');encounter(s,{name:s.scene+'附近',pool},s.scene,'sweep');});}
 function go(scene){return change(s=>{if(s.battle)throw Error('請先離開戰鬥結算');if(s.active)throw Error('請先完成對話');const route=travelRoutes.find(r=>r.places.includes(s.scene)&&r.places.includes(scene)&&s.scene!==scene);if(route){if(s.party.every(u=>u.hp<=0))throw Error('隊伍無法趕路，請先使用復活丹');if(Math.random()<route.chance){encounter(s,route,scene);return;}}if(route)resupply(s);s.scene=scene;s.active=null;});}
 function validOrder(order,n){return Array.isArray(order)&&order.length===n&&new Set(order).size===n&&order.every(i=>Number.isInteger(i)&&i>=0&&i<n);}
 function setFormation(id,order){return change(s=>{if(s.battle&&!s.battle.outcome)throw Error('請在戰前調整陣型');if(!formations[id])throw Error('陣型不存在');if(order&&!validOrder(order,s.party.length))throw Error('請完整安排武將，每人只能放一次');s.formation=id;delete s.formationCells;if(order)s.formationOrder=[...order];});}
 function newRound(s){const b=s.battle;b.queue=['ally','enemy'].flatMap(side=>(side==='ally'?s.party:b.enemies).map((u,index)=>({side,index,score:(campaign?(u.rate??u.speed/10):u.speed)*(.8+Math.random()*.4)})).filter(v=>(v.side==='ally'?s.party:b.enemies)[v.index].hp>0)).sort((a,b)=>b.score-a.score);b.cursor=0;}
 function prepare(s){if(s.formationCells)s.battle.formationCells=[...s.formationCells];const b=s.battle;b.phase='planning';b.orders={};b.planners=s.party.map((u,i)=>i).filter(i=>s.party[i].hp>0);b.planAt=0;b.turn=b.planners[0]??-1;b.fallen=[];b.queue=[];b.cursor=0;delete b.remaining;delete b.savedOrders;}
 function strategyAllowed(s,id){if(!strategies[id])return false;if(!campaign)return true;const name=s.support?.strategist,u=s.reserves?.[name]||s.party.find(x=>x.name===name);return !!u&&u.hp>0&&StrategyPoints.canAppoint(name)&&(HERO_COMBAT_DATA[name]?.abilities.int||0)>=strategies[id].intelligence&&(u.level||1)>=(strategies[id].level||1);}
 function resupply(s){if(!campaign)return;const name=s.support?.quartermaster,u=s.reserves?.[name]||s.party.find(x=>x.name===name);if(!u||u.hp<=0)return;s.supplySteps=(s.supplySteps||0)+1;if(s.supplySteps<3)return;s.supplySteps=0;const hurt=s.party.filter(u=>u.hp>0&&u.hp<u.max),missingSP=s.sp<s.spMax;if((!hurt.length&&!missingSP)||s.coins<2)return;s.coins-=2;for(const u of hurt)u.hp=Math.min(u.max,u.hp+Math.max(1,Math.floor(u.max*.02)));if(missingSP)s.sp=Math.min(s.spMax,s.sp+1);s.supplyNotice={name,cost:2,at:Date.now(),text:name+'採購補給：花費2金幣，存活隊員恢復2%生命、計策值恢復1點。'};}
 function travelSupply(from,to){return change(s=>{if(s.battle)return;const outdoors=['village','east','west'];if(from!==to&&outdoors.includes(from)&&outdoors.includes(to))resupply(s);});}
 function available(s=read(),except=s.battle?.turn){let sp=s.sp,stock={...s.items};for(const [who,o]of Object.entries(s.battle?.orders||{})){if(Number(who)===except)continue;if(o.kind==='strategy')sp-=strategies[o.id].cost;if(o.kind==='item')stock[o.id]=(stock[o.id]||0)-1;}return {sp,items:stock};}
 function validateOrder(s,o,actor){const {kind,id,index}=o,a=available(s,actor);if(kind==='attack'){if(!s.battle.enemies[index]||s.battle.enemies[index].hp<=0)throw Error('請選擇存活的敵人');return;}
  if(kind==='strategy'){const d=strategies[id];if(!strategyAllowed(s,id))throw Error('目前軍師未提供此計策');if(!d||a.sp<d.cost)throw Error('剩餘未預留計策值不足');if(d.effect==='heal'&&d.all&&!s.party.some(u=>u.hp>0&&u.hp<u.max))throw Error('存活武將生命已滿');const target=(d.side==='enemy'?s.battle.enemies:s.party)[index];if(!target||target.hp<=0||(strategies[id].effect==='heal'||id==='heal')&&!strategies[id].all&&target.hp===target.max)throw Error('請選擇可使用計策的目標');return;}
  if(kind==='item'){const d=items[id],u=s.party[index];if(!d||!(a.items[id]>0)||!u)throw Error('道具已預留或不足');if(d.revive?u.hp>0:u.hp<=0||u.hp===u.max)throw Error('此道具不適用於該武將');return;}throw Error('未知指令');
 }
 function ready(s){return s.battle.planners.every(i=>!!s.battle.orders[i]);}
 function advancePlanner(s){const b=s.battle;if(b.planAt<b.planners.length-1){b.planAt++;b.turn=b.planners[b.planAt];b.phase='planning';}else b.phase='review';}
 function previous(){return change(s=>{const b=s.battle;if(!b||b.outcome||!['planning','review'].includes(b.phase))throw Error('執行中的回合不能修改指令');if(b.phase==='review')b.phase='planning';else b.planAt=Math.max(0,b.planAt-1);b.turn=b.planners[b.planAt];});}
 function nextPlanner(){return change(s=>{const b=s.battle;if(b?.phase!=='planning'||!b.orders[b.turn])throw Error('請先設定這位武將的指令');advancePlanner(s);});}
 function launch(s){const b=s.battle;if(b.remaining){b.queue=b.remaining;b.cursor=0;delete b.remaining;}else newRound(s);b.phase='executing';b.turn=-1;}
 function executeRound(){return change(s=>{const b=s.battle;if(!b||b.outcome||!['planning','review'].includes(b.phase)||!ready(s))throw Error('請先為所有存活武將下達指令');launch(s);});}
 function endRound(s){const b=s.battle;b.round++;if(b.stopAfterRound){b.mode='manual';delete b.stopAfterRound;}prepare(s);if(b.mode!=='manual')launch(s);}

 function log(s,line){s.battle.log.push(line);s.battle.log=s.battle.log.slice(-20);}
 function finish(s,outcome){const b=s.battle;if(b.outcome)return;b.outcome=outcome;b.mode='manual';b.turn=-1;b.phase='ended';
  if(b.village){if(outcome==='victory'){s.coins+=12;b.experience=s.party.map(u=>({name:u.name,gained:u.hp>0?10:0}));for(const u of s.party)if(u.hp>0)u.xp+=10;}log(s,outcome==='victory'?'敵人已被擊退。獲得12金幣，存活武將各得10經驗。':outcome==='defeat'?'全隊戰敗，請用復活丹救回武將。':'已撤退，隊伍生命保留。');return;}
  if(['encounter','sweep'].includes(b.kind)){if(outcome==='victory'){b.reward={coins:12,xp:10};s.coins+=b.reward.coins;b.experience=s.party.map(u=>({name:u.name,gained:u.hp>0?b.reward.xp:0}));for(const u of s.party)if(u.hp>0)u.xp+=b.reward.xp;}log(s,outcome==='victory'?'賊寇已被擊退，獲得12金幣；存活武將各得10經驗，可繼續前往'+b.journey.to+'。':outcome==='defeat'?'全隊戰敗，退回'+b.journey.from+'。請使用復活丹救回武將。':'已撤退，返回'+b.journey.from+'。');return;}
  if(outcome==='victory'&&!b.practice){if(s.progress.pending?.runId!==b.id)throw Error('救援場次不符');s.progress.rescueWon=true;s.progress.rescueRun=b.id;b.experience=s.party.map(u=>({name:u.name,gained:u.hp>0?30:0}));for(const u of s.party)if(u.hp>0)u.xp+=30;}
  if(s.progress.pending?.runId===b.id)delete s.progress.pending;log(s,outcome==='victory'?(b.practice?'演練結束，不重複領取經驗與劇情獎勵。':'追兵已被擊退。存活武將各得30經驗；死亡武將不分經驗。'):outcome==='defeat'?'全隊戰敗。請使用復活丹救回死亡武將。':'已撤退，剩餘生命與死亡狀態保留。');
 }
 function checkEnd(s){if(s.battle.enemies.every(u=>u.hp<=0))finish(s,'victory');else if(s.party.every(u=>u.hp<=0))finish(s,'defeat');}
 const randomTarget=list=>{const alive=list.map((u,i)=>i).filter(i=>list[i].hp>0);return alive[Math.floor(Math.random()*alive.length)];};
 function applyItem(s,id,index){const d=items[id],u=s.party[index];if(!d||!(s.items[id]>0)||!u)throw Error('道具不足或目標不存在');if(d.revive){if(u.hp>0)throw Error('復活丹只能用於死亡武將');u.hp=Math.ceil(u.max*.5);}else{if(u.hp<=0)throw Error('死亡武將需要復活丹');if(u.hp===u.max)throw Error('此武將生命已滿');u.hp=Math.min(u.max,u.hp+d.heal);}s.items[id]--;}
 function perform(s,v,kind,id,index){const b=s.battle,actor=(v.side==='ally'?s.party:b.enemies)[v.index];let targetSide,amount,target;
  if(kind==='attack'){targetSide=v.side==='ally'?'enemy':'ally';target=(targetSide==='enemy'?b.enemies:s.party)[index];if(!target||target.hp<=0)throw Error('請選擇存活的敵人');amount=campaign?Math.max(1,Math.round(actor.attack*150/(150+(target.def||0)))):actor.attack;if(campaign)amount=Math.max(1,Math.round(amount*(tacticStatus(s,actor,'boost')?1.5:1)*(tacticStatus(s,target,'guard')?.7:1)));target.hp=Math.max(0,target.hp-amount);log(s,actor.name+' 攻擊 '+target.name+'，造成 '+amount+' 傷害。');}
  else if(kind==='strategy'){const d=strategies[id];if(!strategyAllowed(s,id))throw Error('目前軍師未提供此計策');if(!d||s.sp<d.cost)throw Error('計策值不足');targetSide=d.side;target=(d.side==='enemy'?b.enemies:s.party)[index];if(!target||target.hp<=0)throw Error('請選擇存活的目標');if((strategies[id].effect==='heal'||id==='heal')&&!strategies[id].all&&target.hp===target.max)throw Error('此武將生命已滿');s.sp-=d.cost;
   if(campaign){const targets=d.all?(d.side==='enemy'?b.enemies:s.party).filter(u=>u.hp>0):[target];for(const u of targets){
    if(d.effect==='damage'){const terrain=(d.category==='水攻'&&b.terrain==='water'||d.category==='落石'&&b.terrain==='mountain')?1.25:1;amount=Math.max(1,Math.round((actor.magicAttack||actor.attack)*d.power*150/(150+(u.mdef||0))*terrain*(tacticStatus(s,u,'ward')?.7:1)));u.hp=Math.max(0,u.hp-amount);}
    else if(d.effect==='heal'){amount=Math.min(u.max-u.hp,Math.round((actor.support||80)*d.power));u.hp+=amount;}
    else if(d.effect==='dispel'){if(b.statuses?.doubt)delete b.statuses.doubt[tacticKey(s,u)];amount='解除疑心';}
    else if(d.effect==='doubt'){const chance=Math.max(.5,Math.min(.85,.65+((actor.magicAttack||0)-(u.magicAttack||0))/1000));const success=Math.random()<chance;if(success)setTacticStatus(s,u,'doubt',b.round+1);amount=success?'疑心生效':'未成功';}
    else{setTacticStatus(s,u,d.effect,b.round+1);amount='生效至第'+(b.round+1)+'回合末';}
    log(s,actor.name+' 使用'+d.name+' → '+u.name+'（'+amount+'）');
   }}else{amount=id==='fire'?Math.round(actor.attack*1.45):80;target.hp=id==='fire'?Math.max(0,target.hp-amount):Math.min(target.max,target.hp+amount);log(s,actor.name+' 使用'+d.name+' → '+target.name+'（'+amount+'）');}}
  else if(kind==='item'){targetSide='ally';target=s.party[index];applyItem(s,id,index);log(s,actor.name+' 使用'+items[id].name+' → '+target.name);}
  else throw Error('未知指令');b.event={serial:(b.event?.serial||0)+1,actor:{side:v.side,index:v.index},target:{side:targetSide,index},kind,id:id||null};if(target.hp===0){log(s,target.name+' 倒下了。');if(targetSide==='ally'&&!b.fallen.includes(index))b.fallen.push(index);}b.cursor++;checkEnd(s);
 }

 function beginVillage(kind){return change(s=>{if(!campaign)throw Error('請從三哥吞食劇情入口進入');if(s.battle)throw Error('請先結束目前戰鬥');if(s.party.every(u=>u.hp<=0))throw Error('請先使用復活丹');const profile=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}'),storyState=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'{}'),flags=profile.storyEvents||{};if(!['sweep','defense','rescue'].includes(kind))throw Error('未知戰鬥');if(kind==='defense'&&(!(flags.peachOath||storyState.seen?.includes('oath'))||flags.villageDefense))throw Error('尚未到守村階段');if(kind==='rescue'&&(!flags.villageDefense||!storyState.seen?.includes('villageDefenseAfter')||flags.villageRescue))throw Error('尚未到救援階段');encounter(s,{name:'桃源村外',pool:kind==='rescue'?'mountain':'road'},'桃源村','sweep');s.battle.village=kind;if(kind==='defense')s.battle.enemies=['刀','槍','弓','刀','槍'].map(w=>troop('黃巾賊',w));});}
 function begin(practice=false){return change(s=>{if(s.battle&&!s.battle.outcome||!(practice?s.progress.rescueWon:story.canStart('rescue',s.progress)))throw Error('目前不能開始救援');if(s.party.every(u=>u.hp<=0))throw Error('隊伍無法作戰，請先使用復活丹');const id=crypto.randomUUID();if(!practice)s.progress.pending={kind:'rescue',runId:id};s.battle={id,practice:!!practice,round:1,turn:0,outcome:null,mode:'manual',formation:s.formation,enemyFormation:Object.keys(formations)[Math.floor(Math.random()*Object.keys(formations).length)],log:['交戰開始。'],enemies:['賊兵甲','賊兵乙','賊兵丙','賊兵丁','賊首'].map((name,i)=>({name,max:170+(i===4?80:0),hp:170+(i===4?80:0),attack:15+i*3,speed:9+i}))};if(!practice)s.battle.enemies=['刀','槍','弓','劍','刀'].map(weapon=>troop('黃巾賊',weapon));prepare(s);});}
 function act(kind,id,index){return change(s=>{const b=s.battle;if(!b||b.outcome||b.mode!=='manual'||b.phase!=='planning')throw Error('目前無法下達指令');const order={kind,id,index};validateOrder(s,order,b.turn);b.orders[b.turn]=order;advancePlanner(s);});}
 function useItem(id,index){return change(s=>{if(s.battle&&!s.battle.outcome)throw Error('請由戰鬥道具指令使用');applyItem(s,id,index);});}
 function autoChoice(s,v){if(v.side==='enemy')return ['attack',null,randomTarget(s.party)];if(s.battle.mode==='auto'){
 const dead=s.party.findIndex(u=>u.hp<=0);if(dead>=0&&s.items.revivalPill>0)return ['item','revivalPill',dead];
 const weak=s.party.map((u,i)=>({u,i})).filter(x=>x.u.hp>0&&x.u.hp/x.u.max<.6).sort((a,b)=>a.u.hp/a.u.max-b.u.hp/b.u.max)[0];
 if(campaign){const choices=Object.entries(strategies).filter(([id,d])=>strategyAllowed(s,id)&&s.sp>=d.cost);if(weak){const heals=choices.filter(([,d])=>d.effect==='heal').sort((a,b)=>a[1].cost-b[1].cost);const h=heals.find(([,d])=>(s.party[v.index].support||80)*d.power>=weak.u.max*.6-weak.u.hp)||heals.at(-1);if(h)return ['strategy',h[0],weak.i];}else{const attacks=choices.filter(([,d])=>d.effect==='damage').sort((a,b)=>(b[1].power*(b[1].all?s.battle.enemies.filter(u=>u.hp>0).length:1)/b[1].cost)-(a[1].power*(a[1].all?s.battle.enemies.filter(u=>u.hp>0).length:1)/a[1].cost));if(attacks.length)return ['strategy',attacks[0][0],randomTarget(s.battle.enemies)];}}
 if(weak){if(strategyAllowed(s,'heal')&&s.sp>=strategies.heal.cost)return ['strategy','heal',weak.i];for(const id of ['bronzePill','redHeartPill'])if(s.items[id]>0)return ['item',id,weak.i];}
 if(strategyAllowed(s,'fire')&&s.sp>=strategies.fire.cost)return ['strategy','fire',randomTarget(s.battle.enemies)];
 }return ['attack',null,randomTarget(s.battle.enemies)];}
 function setMode(mode){return change(s=>{const b=s.battle;if(!b||b.outcome||!['manual','charge','auto'].includes(mode))throw Error('目前無法切換作戰方式');if(b.phase==='executing'){if(mode!=='manual')throw Error('請先完成本回合');b.stopAfterRound=true;return;}b.mode=mode;if(mode!=='manual'){b.savedOrders={...b.orders};b.orders={};launch(s);}});}
 function cancelAutomatic(){return change(s=>{const b=s.battle;if(!b||b.outcome||b.mode==='manual')throw Error('目前沒有自動指令');b.remaining=b.queue.slice(b.cursor).filter(v=>(v.side==='ally'?s.party:b.enemies)[v.index].hp>0&&!(v.side==='ally'&&b.fallen.includes(v.index)));b.planners=b.remaining.filter(v=>v.side==='ally').map(v=>v.index).sort((a,b)=>a-b);b.orders={};for(const i of b.planners)if(b.savedOrders?.[i])b.orders[i]=b.savedOrders[i];delete b.savedOrders;b.mode='manual';delete b.stopAfterRound;b.planAt=0;b.turn=b.planners[0]??-1;b.phase=b.planners.length?'planning':'executing';if(!b.planners.length){b.queue=b.remaining;b.cursor=0;delete b.remaining;}});}
 function step(){return change(s=>{const b=s.battle;if(!b||b.outcome||b.phase!=='executing')return;checkEnd(s);if(b.outcome)return;
  while(b.cursor<b.queue.length){const v=b.queue[b.cursor],actor=(v.side==='ally'?s.party:b.enemies)[v.index];if(actor.hp<=0||v.side==='ally'&&b.fallen.includes(v.index)){b.cursor++;continue;}
   if(tacticStatus(s,actor,'doubt')){delete b.statuses.doubt[tacticKey(s,actor)];log(s,actor.name+' 陷入疑心，本次行動失敗。');b.cursor++;if(b.cursor>=b.queue.length)endRound(s);return;}b.turn=v.side==='ally'?v.index:-1;let order=v.side==='ally'&&b.mode==='manual'?b.orders[v.index]:null;
   if(!order){if(v.side==='ally'&&b.mode==='manual'){b.cursor++;continue;}const [kind,id,index]=autoChoice(s,v);order={kind,id,index};}
   else order={...order};
   const offensive=order.kind==='attack'||order.kind==='strategy'&&strategies[order.id]?.side==='enemy';
   if(offensive){const targets=v.side==='ally'?b.enemies:s.party;if(!targets[order.index]||targets[order.index].hp<=0)order.index=randomTarget(targets);}
   // A planned heal/revival may become invalid after faster units act. Skip without payment.
   const target=order.kind==='item'||order.kind==='strategy'&&strategies[order.id]?.side==='ally'?s.party[order.index]:null;
   const unusable=target&&(order.kind==='item'&&items[order.id]?.revive?target.hp>0:target.hp<=0||(order.kind==='item'||strategies[order.id]?.effect==='heal'||order.id==='heal')&&!strategies[order.id]?.all&&target.hp===target.max);
   const groupFull=order.kind==='strategy'&&strategies[order.id]?.effect==='heal'&&strategies[order.id].all&&!s.party.some(u=>u.hp>0&&u.hp<u.max);
   const depleted=order.kind==='strategy'&&s.sp<strategies[order.id].cost||order.kind==='item'&&!(s.items[order.id]>0);
   if(unusable||depleted||groupFull){log(s,actor.name+' 的預定目標或資源已改變，取消本次行動。');b.cursor++;}
   else perform(s,v,order.kind,order.id,order.index);
   if(!b.outcome&&b.cursor>=b.queue.length)endRound(s);return;
  }endRound(s);
 });}

 function returnFromBattle(){return change(s=>{if(!s.battle?.outcome)throw Error('戰鬥尚未結束');const b=s.battle;s.scene=['encounter','sweep'].includes(b.kind)?(b.outcome==='victory'?b.journey.to:b.journey.from):'糧道谷關';if(b.kind==='encounter'&&b.outcome==='victory'&&!b.village)resupply(s);s.battle=null;});}
 function showRescue(){return change(s=>{if(s.progress.rescueWon&&!s.progress.rescueShown)advance(s,'rescueShown');});}
 function retreat(){return change(s=>{if(!s.battle||s.battle.outcome)throw Error('目前沒有進行中的戰鬥');finish(s,'retreat');});}
 function rest(){return change(s=>{if(s.scene!=='客棧'||s.battle&&!s.battle.outcome)throw Error('請先回客棧休息');if(!s.party.some(u=>u.hp>0))throw Error('全隊已死亡，請先使用復活丹');if(s.coins<20)throw Error('住宿需要20金幣');if(s.party.every(u=>u.hp<=0||u.hp===u.max)&&s.sp===s.spMax)throw Error('存活武將已恢復健康');s.coins-=20;for(const u of s.party)if(u.hp>0)u.hp=u.max;s.sp=s.spMax;});}
 return {campaign,strategyAllowed,travelSupply,beginVillage,demo232,key,basicTroops,troopAbilities,troopLevels,sweep,formations,strategies,items,read,talk,next,go,begin,act,available,previous,nextPlanner,executeRound,attack:index=>act('attack',null,index),setMode,cancelAutomatic,step,setFormation,useItem,retreat,returnFromBattle,showRescue,rest};
})();
