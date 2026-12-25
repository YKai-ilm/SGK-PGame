'use strict';
window.FiveVFiveGame=(()=>{
 const demo232=typeof location!=='undefined'&&new URLSearchParams(location.search).get('formation')==='232';
 const campaign=!!window.SWALLOW_CAMPAIGN;
 const martial=()=>campaign?window.SwallowMartial:null;
 const key=campaign?'sgk-swallow-party-v1':demo232?'sgk-seven-232-preview-v1':'sgk-five-v-five-preview-v1',story=SharedGrainStory;
 const formations={front3:{name:'前三後二',rows:[0,1,0,1,0],columns:[1,2,3,4,5]},front2:{name:'前二後三',rows:[1,0,1,0,1],columns:[1,2,3,4,5]},wedge:{name:'錐形陣',rows:[0,1,1,2,2],columns:[3,2,4,1,5]}};
 if(campaign)formations.free={name:'自由擺設',rows:[0,1,0,1,0],columns:[1,2,3,4,5]};
 if(campaign)formations.line={name:'無陣型',rows:[1,1,1,1,1],columns:[1,2,3,4,5]};
 if(demo232){for(const id of Object.keys(formations))delete formations[id];formations.front3={name:'前二中三後二（七人試排）',rows:[2,0,1,0,2,1,1],columns:[2,2,3,4,4,1,5]};}
 // Provisional turn-based effects, independent from tower-defense combat balance.
 const strategies={fire:{name:'火計',cost:3,side:'enemy',intelligence:65,description:'對一名敵人造成較高傷害'},heal:{name:'赤心計',cost:2,side:'ally',intelligence:50,description:'依施放武將輔助力恢復一名存活武將'}};
 const equipmentStrategies=campaign?Object.freeze({qingnang:{name:'復體術',source:'青囊書（殘）',cost:4,side:'ally',category:'特殊',effect:'qingnang',autoTarget:true,description:'治療生命比例最低的存活上陣武將，後續兩回合續療。施放後冷卻兩回合。'}}):Object.freeze({});
 const strategyData=id=>equipmentStrategies[id]||strategies[id];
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
  rows.push(
   ['hellfire','業火計',4,'enemy',70,6,'damage',2,false,'火攻'],
   ['inferno','大熱計',8,'enemy',85,22,'damage',3.5,false,'火攻'],
   ['firegod','火神計',14,'enemy',94,38,'damage',2.8,true,'火攻'],
   ['waterstar','水星計',5,'enemy',72,8,'damage',2.2,false,'水攻'],
   ['thunderwater','水雷計',7,'enemy',78,14,'damage',3,false,'水攻'],
   ['dragonwater','水龍計',15,'enemy',94,40,'damage',3,true,'水攻'],
   ['wood','落木計',2,'enemy',65,2,'damage',1.1,false,'落石'],
   ['timber','流木計',3,'enemy',67,4,'damage',1.4,false,'落石'],
   ['boulder','投石計',8,'enemy',82,20,'damage',2.4,true,'落石'],
   ['complete','完復計',9,'ally',85,24,'fullHeal',0,false,'恢復'],
   ['fireguard','火減計',3,'ally',67,3,'fireguard',0,true,'輔助'],
   ['waterguard','水減計',3,'ally',70,7,'waterguard',0,true,'輔助'],
   ['haste','奇襲計',4,'ally',72,7,'haste',0,false,'輔助'],
   ['ambush','伏兵計',5,'enemy',78,13,'ambush',1.7,false,'妨害'],
   ['confuse','離間計',6,'enemy',82,20,'confuse',0,false,'妨害'],
   ['assassinate','暗殺計',14,'enemy',94,40,'assassinate',0,false,'妨害'],
   ['immune','擊免計',10,'ally',90,32,'immune',0,true,'輔助'],
   ['spellimmune','策免計',14,'ally',95,42,'spellimmune',0,true,'輔助'],
   ['retreat','退路計',5,'ally',75,15,'escape',0,false,'特殊'],
   ['taunt','嘲罵計',3,'enemy',68,5,'expose',0,false,'妨害'],
   ['feint','偽退計',7,'enemy',80,19,'expose',0,true,'妨害'],
   ['bloodroad','血路計',5,'ally',70,9,'escape',0,false,'特殊'],
   ['reflect','策返計',7,'ally',85,23,'reflect',0,false,'輔助'],
   ['mind','心亂計',4,'enemy',82,25,'mind',0,false,'妨害'],
   ['bind','縛殺計',8,'enemy',87,29,'bind',0,false,'妨害'],
   ['trap','陷阱計',8,'enemy',88,33,'trap',0,false,'妨害'],
   ['revive','招魂計',10,'ally',90,36,'revive',0,false,'恢復'],
   ['rebirth','重生計',15,'ally',0,50,'revive',0,false,'恢復'],
   ['rebel','離反計',11,'enemy',92,39,'confuse',0,true,'妨害']
  );
  const specialText={fullHeal:'單體存活武將恢復全滿',fireguard:'火攻減傷50%，含本回合共2回合',waterguard:'水攻減傷50%，含本回合共2回合',haste:'下回合行動速度×1.5；不重排本回合',ambush:'物理攻擊合計×1.7，經物防減免',confuse:'基本65%成功率，下次普攻同隊；至下回合末失效；成功額外扣生命＝施放者輔助力×30%（不計雙防，可致死）',assassinate:'基本35%成功率擊倒一般兵；敵將與首領無效',immune:'免疫本回合剩餘物理傷害',spellimmune:'免疫本回合剩餘敵方計策',escape:'撤出可撤退戰鬥；劇情禁止撤退時不可用',expose:'物防降低30%，含本回合共2回合',reflect:'反彈一次火、水、石傷害；至下回合末失效',mind:'消減敵軍4點計策值（有值時才可選）',bind:'50%～85%機率，本回合及下回合無法行動',trap:'造成目標生命上限15%傷害，上限為施放者謀攻×3',revive:'復活一名死亡武將，恢復25%生命；本回合不補行動'};
  for(const [id,name,cost,side,intelligence,level,effect,power,all,category]of rows){const detail=specialText[effect]||(effect==='damage'?'謀攻×'+power:effect==='heal'?'謀攻×'+power+'＋輔助力×30%':effect==='guard'?'物理減傷30%，含本回合共2回合':effect==='ward'?'計策減傷30%，含本回合共2回合':effect==='boost'?'普攻傷害+50%，含本回合共2回合':effect==='doubt'?'50%～85%機率使下次行動失敗；至下回合末失效':'解除我方妨害與敵方增益');strategies[id]={name,cost,side,intelligence,level,effect,power,all,category,description:category+'・'+(all?'全體':'單體')+'・'+detail+(category==='水攻'?'；水域增傷25%':category==='落石'?'；山地增傷25%':'')};}
  strategies.rebirth.description='華佗擔任軍師且達50級時可用：復活一名武將至75%生命，下一回合免疫所有傷害；本回合不補行動。';
  for(const id of ['bloodroad','retreat']){strategies[id].immediate=true;strategies[id].description=id==='bloodroad'?'特殊・我方上陣武將各扣最大生命10%後撤出可撤退戰鬥，扣至零或以下則死亡；劇情禁止撤退時不可用':'特殊・無損傷撤出可撤退戰鬥；劇情禁止撤退時不可用';}
  strategies.dispel.all=true;strategies.dispel.description='雙方全體・解除我方妨害與敵方增益';
  Object.assign(strategies,{
   city:{name:'城內計',category:'妨害',side:'enemy',effect:'city',cost:5,intelligence:70,level:6,description:'城池守軍：成功扣最大生命5%，雙防降低15%至本回合末；失敗率30%，施放武將每低1點智力增加3個百分點，最高90%'},
   return:{name:'歸還計',category:'行旅',side:'ally',effect:'return',fieldOnly:true,cost:8,intelligence:65,level:1,description:'非戰鬥：免費記錄目前地點，三格可替換；傳送至記錄地點消耗8點'},
   poison:{name:'殺毒計',category:'輔助',side:'ally',effect:'poisonWard',field:true,cost:4,intelligence:70,level:7,description:'戰鬥單體：本回合及下回合免疫毒傷；非戰鬥：全隊免疫毒氣至下一場戰鬥'},
   shrink:{name:'縮地計',category:'行旅',side:'ally',effect:'shrink',fieldOnly:true,cost:6,intelligence:75,level:14,description:'非戰鬥：接下來3次大地圖移動等待時間減少50%'},
   smoke:{name:'煙遁計',category:'行旅',side:'ally',effect:'smoke',fieldOnly:true,cost:8,intelligence:78,level:18,description:'非戰鬥：接下來3次大地圖移動或洞窟切換免遇敵（共用次數）'},
   breakformation:{name:'解陣計',category:'妨害',side:'enemy',effect:'breakformation',cost:8,intelligence:85,level:30,description:'基本70%成功率解除敵陣，敵軍強制改為無陣型，持續至戰鬥結束'}
  });
  for(const d of Object.values(strategies))if(d.category==='妨害'&&d.effect!=='city')d.description+='；施放者每低於'+(d.all?'出場存活敵人最高智力':'目標')+'1點智力，失敗率增加3個百分點，最高90%'+(d.all?'（共用失敗率，逐人判定）':'');
 }

 if(campaign){Object.assign(formations,{
 crane:{name:'鶴翼陣',rows:[1,1,0,1,1],columns:[1,2,3,4,5],description:'前鋒普攻＋25%，其餘＋10%；全隊受到物理傷害＋10%。'},
 charge:{name:'衝方陣',rows:[0,2,0,2,0],columns:[1,2,3,4,5],description:'前三人普攻＋15%；全隊受到物理傷害－15%，出手速度－25%。'},
 horse:{name:'白馬陣',rows:[0,1,1,2,2],columns:[1,2,3,4,5],description:'全隊出手速度＋25%，不增加出手次數。'},
 fish:{name:'魚鱗陣',rows:[1,0,0,0,1],columns:[1,2,3,4,5],description:'中央三人普攻＋10%，兩翼普攻－30%；全隊受到謀攻傷害－15%。'},
 wedge:{name:'鋒矢陣',rows:[0,1,1,2,2],columns:[3,2,4,1,5],description:'前鋒普攻＋30%、受到物理傷害＋15%；後兩人普攻－30%、受到物理傷害－20%。'},
 horizontal:{name:'一文字陣',rows:[0,0,0,0,0],columns:[1,2,3,4,5],description:'全隊普攻＋15%、出手速度＋10%，受到物理傷害＋15%。'},
 backwater:{name:'背水陣',rows:[2,2,2,2,2],columns:[1,2,3,4,5],description:'限水域成陣；普攻＋30%、暴擊率＋10個百分點（暴擊1.5倍），受到物理傷害＋25%；不能撤退。'},
 quiet:{name:'靜寂陣',rows:[0,2,1,0,2],columns:[2,2,3,4,4],description:'前三回合全隊受到物理傷害－20%、普攻迴避率＋15個百分點；期間不能用恢復類計策。'},
 circle:{name:'方圓陣',rows:[0,1,1,1,2],columns:[3,2,3,4,3],description:'全隊受到物理與謀攻傷害－10%；出手速度－10%。'},
 moon:{name:'偃月陣',rows:[0,1,2,1,0],columns:[2,3,4,5,5],description:'全隊火攻、水攻與落石計策傷害＋15%；受到物理傷害＋10%。不影響恢復或固定扣血計策。'},
 goose:{name:'雁行陣',rows:[0,0,1,2,2],columns:[1,2,3,4,5],description:'全隊受到謀攻傷害－20%、出手速度＋10%；普攻傷害－10%。'},
 bagua:{name:'八卦陣',rows:[1,0,2,0,1],columns:[1,2,3,4,5],description:'生門承受正常普攻；其餘陣位受到普攻傷害－70%，死門反彈實際所受普攻傷害的30%。'}
 });formations.front3.legacy=true;formations.front2.legacy=true;}
 const terrains={plain:{name:'平原',glyph:'平',hint:'一般地形，無額外地形倍率。'},mountain:{name:'山地',glyph:'山',rock:true,hint:'落石類傷害＋25%。'},rock:{name:'岩地',glyph:'岩',rock:true,hint:'落石類傷害＋25%。'},water:{name:'水域',glyph:'水',water:true,hint:'水攻類傷害＋25%，可啟用背水陣。'},river:{name:'河岸',glyph:'河',water:true,hint:'水攻類傷害＋25%，可啟用背水陣。'},sea:{name:'海濱',glyph:'海',water:true,hint:'水攻類傷害＋25%，可啟用背水陣。'},lake:{name:'湖畔',glyph:'湖',water:true,hint:'水攻類傷害＋25%，可啟用背水陣。'},forest:{name:'林地',glyph:'林',hint:'火攻類傷害＋25%。'}};
 function terrainFor(route){if(terrains[route.terrain])return route.terrain;const name=route.name||'';if(/湖畔|湖岸/.test(name))return 'lake';if(/河岸|河畔|江岸|渡口/.test(name))return 'river';if(/岩地|岩壁|石谷/.test(name))return 'rock';if(/林地|樹林|密林/.test(name))return 'forest';return route.pool==='coast'?'sea':route.pool==='mountain'?'mountain':'plain';}
 function terrainBonus(s,category){const t=terrains[s.battle?.terrain]||terrains.plain;return category==='水攻'&&t.water||category==='落石'&&t.rock||category==='火攻'&&s.battle?.terrain==='forest'?1.25:1;}
 // Positions follow the five visible enemy seats, left to right, then front to back.
 // Keep combat identities and indices intact: queued targets, status effects and rewards refer to them.
 function enemyPlacement(s){
  const b=s.battle,units=b?.enemies||[],identity=units.map((_,i)=>i);
  if(!campaign||!units.length||units.length>5)return identity;
  const commander=b.commander||(b.lords?.stage==='lords'?'張角':null);
  const named=u=>!u.beast&&!!window.HERO_COMBAT_DATA?.[u.name];
  const officer=u=>!u.beast&&(named(u)||u.boss||u.name===commander||/(將領|頭目|守將|賊首)$/.test(u.name));
  const leaders=identity.filter(i=>officer(units[i]));if(!leaders.length)return identity;
  leaders.sort((a,c)=>Number(units[c].name===commander)-Number(units[a].name===commander)||Number(named(units[c]))-Number(named(units[a]))||a-c);
  const f=formations[b.enemyFormation]||formations.line,visible=[0,1,2,3,4].sort((a,c)=>(f.columns[c]-f.columns[a])||(f.rows[c]-f.rows[a])||a-c);
  // Special formations may omit a column or share it across ranks; keep their shape.
  const available=new Set(visible),seats=[3,2,4,1,5].map(column=>{const slot=[...available].sort((a,c)=>Math.abs(6-f.columns[a]-column)-Math.abs(6-f.columns[c]-column)||f.rows[a]-f.rows[c]||a-c)[0];available.delete(slot);return slot;}),result=Array(units.length),used=new Set();
  leaders.forEach((i,n)=>{result[i]=seats[n];used.add(seats[n]);});
  const remaining=visible.filter(slot=>!used.has(slot));
  identity.filter(i=>!leaders.includes(i)).forEach((i,n)=>{result[i]=remaining[n];});
  return result;
 }
 function enemySlot(s,index){return enemyPlacement(s)[index]??index;}
 // Named mission rosters retain the original level curve. Training still grants an advantage.
 const yellowMissionTeams={
  guang:{commander:'張梁',level:9,formation:'charge',officers:['程遠志','鄧茂','張梁'],troops:['刀','弓']},
  quyang:{commander:'張寶',level:10,formation:'circle',officers:['馬元義','孫夏','張寶'],troops:['槍','弓']},
  brothers:{commander:'張寶',level:11,formation:'crane',officers:['張梁','張寶','馬元義'],troops:['刀','弓']},
  lords:{commander:'張角',level:11,formation:'moon',officers:['張梁','張寶','張角','張曼成','趙弘'],troops:[]}
 };
 function yellowMissionSquad(stage){const cfg=yellowMissionTeams[stage];return [...cfg.troops.map(w=>troop('黃巾賊',w,cfg.level)),...cfg.officers.map(name=>{
  const abilities=OFFICER_PROPOSAL.entries.find(p=>p.name===name);if(!abilities)throw Error('缺少黃巾武將資料：'+name);
  const a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),cfg.level),type=window.EquipmentSystem?.weaponType(name),weapon=({blade:'刀',sword:'劍',spear:'槍',lance:'槍',halberd:'戟',shortHalberd:'戟',bow:'弓',fan:'扇',staff:'杖',axe:'斧',hammer:'錘'})[type]||(['張角','張寶','馬元義'].includes(name)?'杖':'刀');
  return {name,boss:true,quality:'青',stars:1,level:cfg.level,weapon,abilities:{...abilities},combatVersion:2,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,int:abilities.int};
 })];}
 const storyFormationRules={
  dong:'horizontal',dongSishui:'crane',dongHulao:'horse',fivePasses:'circle',bowangClassic:'charge',beihaiRescue:'charge',whiteWolf:'horse',sishuiEvac:'charge',xiapiGate:'circle',xuzhouSplit:'horse',guchengDrums:'horse',changbanRescue:'horse',changshaNegotiation:'crane',southernValley:'crane',jiamengRelief:'charge',luochengSignal:'circle',bajunParley:'circle',chengduSeal:'circle',yangpingFreight:'circle',qishanExpedition:'fish',jietingPlans:'charge',chencangReturn:'circle',wuduRegisters:'crane',wuzhangHandover:'fish',dingjunOrders:'circle',hanshuiCamp:'charge',lushuiTriage:'crane',nanzhongReunion:'crane',southernAccord:'circle',yilingRetreat:'moon',maichengRoutes:'horse',xiangfanLetters:'horizontal',redCliffsEscort:'backwater',xinyeRetreat:'charge',wan:'circle',han:'horizontal'
 };
 function applyStoryEnemyFormation(s){
  const b=s.battle;if(!campaign||!b||b.serpentCave)return;
  let form=b.lords?yellowMissionTeams[b.lords.stage]?.formation:b.guang?yellowMissionTeams.guang.formation:b.quyang?yellowMissionTeams.quyang.formation:b.unification?(terrains[b.terrain]?.water?'goose':'circle'):b.flameCave?'crane':b.zhaoCave?'moon':null;
  if(!form)for(const [flag,id]of Object.entries(storyFormationRules))if(b[flag]){form=id;break;}
  if(!form)return;
  b.enemyFormationPlan=form;b.enemyFormationVersion=1;
  const valid=b.enemies.length===5&&b.enemies.every(u=>u.hp>0)&&(form!=='backwater'||terrains[b.terrain]?.water);
  b.enemyFormation=valid?form:'line';b.enemyFormationActive=!!valid;
 }
 function enforceEnemyFormation(s){
  const b=s.battle;if(!campaign||!b)return;
  if(b.enemies.length!==5||b.enemies.some(u=>u.hp<=0)||b.enemyFormationDisabled||b.enemyFormation==='line'||b.enemyFormation==='backwater'&&!terrains[b.terrain]?.water){b.enemyFormation='line';b.enemyFormationActive=false;}
 }
 function formationSide(s,u){return s.party.includes(u)?'ally':'enemy';}
 function formationId(s,side){const b=s.battle;if(!campaign||!b||!(side==='ally'?b.formationActive:b.enemyFormationActive))return null;return side==='ally'?b.formation:b.enemyFormation;}
 function formationModifiers(s,u){const side=formationSide(s,u),id=formationId(s,side),b=s.battle,index=(side==='ally'?s.party:b.enemies).indexOf(u),slot=side==='ally'?(b.formationOrder||s.party.map((_,i)=>i)).indexOf(index):enemySlot(s,index),f=formations[id],row=side==='ally'&&b.formationCells?Math.floor(b.formationCells[index]/5):f?.rows[slot],m={attack:1,physical:1,magic:1,spell:1,speed:1,evasion:0,critical:0,reflect:0};
 if(id==='crane'){m.attack=row===0?1.25:1.1;m.physical=1.1;}if(id==='charge'){m.attack=row===0?1.15:1;m.physical=.85;m.speed=.75;}if(id==='horse')m.speed=1.25;if(id==='fish'){m.attack=row===0?1.1:.7;m.magic=.85;}if(id==='wedge'){m.attack=row===0?1.3:row===2?.7:1;m.physical=row===0?1.15:row===2?.8:1;}if(id==='horizontal'){m.attack=1.15;m.speed=1.1;m.physical=1.15;}if(id==='backwater'){m.attack=1.3;m.critical=.1;m.physical=1.25;}if(id==='quiet'){m.physical=.8;m.evasion=.15;}if(id==='circle'){m.physical=.9;m.magic=.9;m.speed=.9;}if(id==='moon'){m.spell=1.15;m.physical=1.1;}if(id==='goose'){m.magic=.8;m.speed=1.1;m.attack=.9;}if(id==='bagua'){const gate=side==='enemy'?{life:enemyPlacement(s).indexOf(0),death:enemyPlacement(s).indexOf(4)}:b.formationGates?.[side]||{life:0,death:4};if(index!==gate.life)m.physical=.3;if(index===gate.death)m.reflect=.3;}return m;}
 function retreatBlocked(s){return s.battle?.noRetreat||formationId(s,'ally')==='backwater';}
 function expireFormations(s){if(s.battle.round<=3)return;for(const side of ['ally','enemy'])if(formationId(s,side)==='quiet'){const b=s.battle;b[side==='ally'?'formationActive':'enemyFormationActive']=false;b[side==='ally'?'formation':'enemyFormation']='line';if(side==='ally')delete b.formationCells;log(s,'靜寂陣結束，改為無陣型。');}}
 const strategyReference={
 first:['練火計','業火計','炎熱計','大熱計','火神計','水途計','水星計','水雷計','洪水計','水龍計','赤心計','銅仙計','銀仙計','完復計','金仙計','火減計','水減計','擊柔計','擊免計','策免計','城內計','解策計','疑心計','退路計','歸還計','奇襲計','伏兵計','倍擊計','離間計','暗殺計'],
 second:['練火計','業火計','炎熱計','大熱計','火神計','水途計','水星計','水雷計','洪水計','水龍計','落木計','流木計','落石計','投石計','激石計','赤心計','銅仙計','銀仙計','完復計','金仙計','嘲罵計','殺毒計','策減計','血路計','縮地計','疑心計','煙遁計','偽退計','策返計','心亂計','離間計','縛殺計','解陣計','解策計','陷阱計','招魂計','離反計','擊免計','策免計','暗殺計'],
 formations:['鶴翼陣','衝方陣','白馬陣','魚鱗陣','鋒矢陣','一文字陣','背水陣','靜寂陣','八卦陣']};
 function tacticKey(s,u){const i=s.party.indexOf(u);return i>=0?'ally:'+i:'enemy:'+s.battle.enemies.indexOf(u);}
 function tacticStatus(s,u,key){return campaign&&(s.battle.statuses?.[key]?.[tacticKey(s,u)]||0)>=s.battle.round;}
 function setTacticStatus(s,u,key,round){const st=s.battle.statuses??={};(st[key]??={})[tacticKey(s,u)]=round;}

 const harmfulStatuses=['doubt','bind','confuse','expose','cityRiot'];
 function strategyUsable(s,id,actor=s.battle?.turn){if(s.battle&&actor>=0&&martial()?.silenced(s,s.party[actor]))return false;const d=strategyData(id);if(d?.effect==='qingnang')return qingnangStatus(s,actor).canCast;return strategyAllowed(s,id)&&!d.fieldOnly&&!(d.effect==='escape'&&retreatBlocked(s))&&!(d.category==='恢復'&&formationId(s,'ally')==='quiet')&&!(d.effect==='mind'&&!(s.battle?.enemySP>0));}
 function canTargetStrategy(s,id,u){const d=strategyData(id);if(d?.autoTarget)return !!u&&u.hp>0&&u.hp<u.max;if(!u||!d||d.planned)return false;if(d.effect==='city'&&!(s.battle?.cityDefense||u.cityDefender))return false;if(d.fieldOnly)return false;if(d.effect==='revive')return u.hp<=0;if(u.hp<=0)return false;if((d.effect==='heal'||d.effect==='fullHeal'||id==='heal')&&!d.all)return u.hp<u.max;if(d.effect==='assassinate')return !!(u.troop||basicTroops[u.name])&&!u.boss&&!u.noInstantDeath&&!s.battle?.noInstantDeath;return true;}
 function intelligence(u){return u?.abilities?.int??u?.intelligence??window.HERO_COMBAT_DATA?.[u?.name]?.abilities?.int??troopAbilities[u?.troop||u?.name]?.[1]??50;}
 function criticalChance(s,u){const agility=u?.abilities?.agi??u?.agility??window.HERO_COMBAT_DATA?.[u?.name]?.abilities?.agi??troopAbilities[u?.troop||u?.name]?.[4]??50;return .0625+Math.max(0,agility)*.0015+(u?.equipmentEffects?.equipmentAccessory?.critChance||0)+(campaign?formationModifiers(s,u).critical:0);}
 function interferenceFailureChance(actor,target,id){const effect=strategies[id]?.effect,base=['city','breakformation'].includes(effect)?.3:effect==='assassinate'?.65:['doubt','bind','confuse'].includes(effect)?.35:0;return Math.min(.9,base+Math.max(0,intelligence(target)-intelligence(actor))*.03);}
 function cityFailureChance(actor,target){return interferenceFailureChance(actor,target,'city');}
 function physicalDamage(s,actor,target,multiplier=1){if(tacticStatus(s,target,'immune'))return 0;const def=(martial()?martial().stat(s,target,'def'):(target.def||0))*(1+(s.party.includes(target)?window.SwallowRoster?.strategistRate(s)||0:0))*(tacticStatus(s,target,'expose')?.7:1)*(tacticStatus(s,target,'cityRiot')?.85:1);return Math.max(1,Math.round((martial()?martial().stat(s,actor,'attack'):actor.attack)*multiplier*150/(150+def)*(tacticStatus(s,actor,'boost')?1.5:1)*(tacticStatus(s,target,'guard')?.7:1)));}
 function recoveryAmount(actor,d){return Math.max(0,Math.round((actor.magicAttack??actor.attack??0)*d.power+(actor.support??0)*.3));}
 function applyStrategy(s,v,id,index){const b=s.battle,d=strategyData(id),actor=(v.side==='ally'?s.party:b.enemies)[v.index],own=v.side==='ally'?s.party:b.enemies,opponents=v.side==='ally'?b.enemies:s.party,targets=d.all?(d.side==='enemy'?opponents:own).filter(u=>u.hp>0):[(d.side==='enemy'?opponents:own)[index]];
  if(d.effect==='qingnang'){applyQingnangEffect(s,actor,own[index]);return;}
  if(d.effect==='escape'){if(retreatBlocked(s))throw Error('本場劇情或背水陣禁止撤退');if(id==='bloodroad')for(const u of own){if(u.hp<=0)continue;const loss=Math.ceil(u.max*.1);u.hp=Math.max(0,u.hp-loss);log(s,u.name+' 突圍損失'+loss+'生命'+(u.hp===0?'，死亡':'')+'。');}finish(s,'retreat');log(s,actor.name+' 使用'+d.name+'，全隊撤退。');return;}
  const interferenceTarget=d.category==='妨害'&&d.all?opponents.filter(u=>u.hp>0).reduce((best,u)=>!best||intelligence(u)>intelligence(best)?u:best,null):null;
  for(const u of targets){let amount;
   if(d.side==='enemy'&&tacticStatus(s,u,'spellimmune')){log(s,u.name+' 的策免擋下'+d.name+'。');continue;}
   if(d.category==='妨害'&&Math.random()<interferenceFailureChance(actor,interferenceTarget||u,id)){log(s,actor.name+' 使用'+d.name+' → '+u.name+'（失敗）');continue;}
   if(d.effect==='damage'){const terrain=terrainBonus(s,d.category);amount=Math.max(1,Math.round((martial()?martial().stat(s,actor,'magicAttack'):(actor.magicAttack||actor.attack))*d.power*150/(150+(martial()?martial().stat(s,u,'mdef'):(u.mdef||0))*(1+(s.party.includes(u)?window.SwallowRoster?.strategistRate(s)||0:0))*(tacticStatus(s,u,'cityRiot')?.85:1))*terrain*formationModifiers(s,actor).spell*formationModifiers(s,u).magic*(tacticStatus(s,u,'ward')?.7:1)*(d.category==='火攻'&&tacticStatus(s,u,'fireguard')?.5:1)*(d.category==='水攻'&&tacticStatus(s,u,'waterguard')?.5:1)));if(tacticStatus(s,u,'reflect')){delete b.statuses.reflect[tacticKey(s,u)];if(martial())martial().hurt(s,actor,amount);else actor.hp=Math.max(0,actor.hp-amount);log(s,u.name+' 反彈'+d.name+'，'+actor.name+'受到'+amount+'傷害。');}else if(martial())martial().hurt(s,u,martial().reduction(s,u,amount,'magic'),{direct:true});else u.hp=Math.max(0,u.hp-amount);}
   else if(d.effect==='city'){const damage=Math.ceil(u.max*.05);if(martial())martial().hurt(s,u,damage,{direct:true});else u.hp=Math.max(0,u.hp-damage);setTacticStatus(s,u,'cityRiot',b.round);amount='守軍叛變，生命減少'+damage+'，雙防降低15%至本回合末';}
   else if(d.effect==='breakformation'){b.enemyFormation='line';b.enemyFormationActive=false;b.enemyFormationDisabled=true;b.enemyFormationBonus={};amount='敵軍陣型解除，改為無陣型';}
   else if(d.effect==='heal'||d.effect==='fullHeal'){amount=d.effect==='fullHeal'?u.max-u.hp:Math.min(u.max-u.hp,recoveryAmount(actor,d));u.hp+=amount;}
   else if(d.effect==='revive'){u.hp=Math.max(1,Math.ceil(u.max*(id==='rebirth'?.75:.25)));if(id==='rebirth')martial()?.protectNext(s,u);amount='復活，恢復'+u.hp+'生命'+(id==='rebirth'?'，下一回合免傷':'');}
   else if(d.effect==='dispel'){const key=tacticKey(s,u);for(const type of harmfulStatuses)if(b.statuses?.[type])delete b.statuses[type][key];amount='解除妨害';}
   else if(['doubt','bind','confuse','assassinate'].includes(d.effect)){if(d.effect==='assassinate'){if(martial())martial().hurt(s,u,u.hp+(martial().state(s,u).shield?.amount||0),{direct:true});else u.hp=0;}else setTacticStatus(s,u,d.effect,b.round+1);amount='成功';if(d.effect==='confuse'){const loss=Math.max(0,Math.round((actor.support??0)*.3));if(martial())martial().hurt(s,u,loss,{direct:true});else u.hp=Math.max(0,u.hp-loss);amount+='，額外損失'+loss+'生命';}}
   else if(d.effect==='ambush'){amount=physicalDamage(s,actor,u,1.7);if(martial())martial().hurt(s,u,martial().reduction(s,u,amount,'physical'),{direct:true});else u.hp=Math.max(0,u.hp-amount);}
   else if(d.effect==='trap'){amount=Math.max(1,Math.floor(Math.min(u.max*.15,(actor.magicAttack||actor.attack)*3)));if(martial())martial().hurt(s,u,amount,{direct:true});else u.hp=Math.max(0,u.hp-amount);}
   else if(d.effect==='mind'){const key=v.side==='ally'?'enemySP':'sp',pool=v.side==='ally'?b:s;amount=Math.min(4,pool[key]||0);pool[key]=Math.max(0,(pool[key]||0)-amount);amount='計策值減少'+amount;}
   else if(d.effect==='escape'){finish(s,'retreat');amount='成功撤退';}
   else{const until=b.round+(['immune','spellimmune'].includes(d.effect)?0:1);setTacticStatus(s,u,d.effect,until);amount='生效至第'+until+'回合末';}
   log(s,actor.name+' 使用'+d.name+' → '+u.name+'（'+amount+'）');checkFormationBreak(s);
  }
  if(d.effect==='dispel')for(const u of opponents)for(const type of Object.keys(b.statuses||{}))if(!harmfulStatuses.includes(type))delete b.statuses[type][tacticKey(s,u)];
 }
 const items={spiritPill:{name:'回神丹',team:true,spRestore:8,description:'恢復隊伍8點計策值；戰鬥中占用一次行動。'},focusPill:{name:'凝神丹',team:true,spRestore:20,description:'恢復隊伍20點計策值；戰鬥中占用一次行動。'},greaterSpiritPill:{name:'還神丹',team:true,spRestore:50,description:'恢復隊伍50點計策值；戰鬥中占用一次行動。'},clearSpring:{name:'清泉',team:true,spRate:.3,description:'恢復隊伍計策值上限的30%，無條件捨去、至少1點；戰鬥中占用一次行動。'},spiritSpring:{name:'靈泉',team:true,spRate:.7,description:'恢復隊伍計策值上限的70%，無條件捨去、至少1點；戰鬥中占用一次行動。'},fieldTent:{name:'野外帳篷',team:true,fieldOnly:true,tent:true,description:'非戰鬥時恢復上陣與軍師、糧官中存活武將的全部生命，並補滿隊伍計策值；不復活。'},protectionSmoke:{name:'護身煙',escape:true,battleOnly:true,description:'戰鬥中使用，100%撤退，不扣生命；劇情或背水陣禁止撤退時不可用。'},antidotePowder:{name:'解毒散',cure:true},redHeartPill:{name:'赤心丹',heal:campaign?100:40,healRate:campaign?.15:0,description:campaign?'恢復單名存活武將生命：100點與生命上限15%取較高值（比例向下取整）；戰鬥中占用一次行動。':'恢復40點生命。'},bronzePill:{name:'銅仙丹',heal:campaign?180:75,healRate:campaign?.28:0,description:campaign?'恢復單名存活武將生命：180點與生命上限28%取較高值（比例向下取整）；戰鬥中占用一次行動。':'恢復75點生命。'},revivalPill:{name:'復活丹',revive:true}};
 const initial=()=>({version:1,scene:campaign?'桃源村':'糧道谷關',progress:demo232?{routeKnown:true,rescueWon:true,rescueShown:true}: {routeKnown:true},coins:100,items:{},party:(campaign?['劉備']:demo232?['劉備','關羽','張飛','趙雲','黃忠','許褚','徐晃']:['劉備','關羽','張飛','趙雲','黃忠']).map((name,i)=>({name,max:260+i*15,hp:260+i*15,attack:80+i*3,speed:10+i,xp:0})),active:null,battle:null});
 function read(){const raw=localStorage.getItem(key),s=raw?JSON.parse(raw):initial();if(s.version!==1||!Array.isArray(s.party)||(campaign?(s.party.length<1||s.party.length>5):s.party.length!==(demo232?7:5)))throw Error('新版驗證存檔格式不符，未覆寫原資料');
  s.formation=formations[s.formation]?s.formation:'front3';if(campaign&&formations[s.formation]?.legacy)s.formation='free';if(campaign&&s.formation==='line'&&s.formationCells)s.formationCells=s.formationCells.map(cell=>5+cell%5);if(campaign&&s.formationCells&&s.formation!=='free'){const f=formations[s.formation],expected=f.rows.slice(0,s.party.length).map((r,i)=>r*5+f.columns[i]-1).sort((a,b)=>a-b);if([...s.formationCells].sort((a,b)=>a-b).some((v,i)=>v!==expected[i]))s.formation='free';}s.formationOrder=validOrder(s.formationOrder,s.party.length)?s.formationOrder:s.party.map((_,i)=>i);s.spMax??=24;s.sp??=24;for(const [i,u]of s.party.entries()){u.speed??=10+i;u.xp??=0;}
  // One-time preview supplies; old saves keep their items, HP and story progress.
  if(!s.combatSuppliesV2){for(const [id,n]of Object.entries({redHeartPill:5,bronzePill:3,revivalPill:3}))s.items[id]=(s.items[id]||0)+n;s.combatSuppliesV2=true;}
  if(!campaign&&!s.previewRevival999){s.items.revivalPill=Math.max(999,s.items.revivalPill||0);s.previewRevival999=true;}
  if(s.battle){const b=s.battle;if(campaign)b.armyInitialized??=true;b.enemyFormation=formations[b.enemyFormation]?b.enemyFormation:(demo232?'front3':'front2');b.formation=formations[b.formation]?b.formation:s.formation;b.formationOrder=validOrder(b.formationOrder,s.party.length)?b.formationOrder:[...s.formationOrder];b.mode??='manual';b.log??=[];for(const [i,u]of b.enemies.entries())u.speed??=9+i;
   if(!b.queue){b.queue=s.party.map((u,index)=>({side:'ally',index})).filter(v=>v.index>=b.turn&&s.party[v.index].hp>0).concat(b.enemies.map((u,index)=>({side:'enemy',index})));b.cursor=0;}
   if(!b.phase){b.orders={};b.planAt=0;b.fallen=[];if(b.outcome)b.phase='ended';else if(b.mode!=='manual')b.phase='executing';else{b.remaining=b.queue.slice(b.cursor);b.planners=b.remaining.filter(v=>v.side==='ally'&&s.party[v.index].hp>0).map(v=>v.index);b.phase=b.planners.length?'planning':'executing';b.turn=b.planners[0]??-1;}}
   b.orders??={};b.planners??=[];b.planAt??=0;b.fallen??=[];
  }enforceEnemyFormation(s);if(campaign)window.SwallowGrowth?.sync(s);martial()?.ensure(s);return s;
 }
 function change(fn){const s=read(),previousBattle=s.battle?.id,result=fn(s);if(s.battle&&s.battle.id!==previousBattle)applyStoryEnemyFormation(s);enforceEnemyFormation(s);if(campaign)window.SwallowGrowth?.sync(s);martial()?.ensure(s);localStorage.setItem(key,JSON.stringify(s));return result;}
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
 const sweepAreas={'徐州':'road','長社':'road','下曲陽':'road','廣宗':'road','宛城':'road','徐州驗證區':'road','糧道谷關':'road','盜糧匪寨':'mountain'};
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 // Fixed regional levels and troop attributes; never scale enemies to the player's party.
 const troopAbilities={黃巾賊:[52,30,42,58,45,30],義賊:[49,42,45,52,60,45],土匪:[62,24,35,66,36,22],士兵:[54,35,58,60,45,35],官兵:[58,40,65,63,44,38],山賊:[58,25,36,62,50,25],海盜:[61,35,43,61,56,30],流民:[40,28,25,45,42,25],馬賊:[56,28,42,55,70,25],盜賊:[48,40,32,48,65,28]};
 const troopLevels={road:1,mountain:3,military:4,coast:5};
 function troop(name,weapon,level=1){const d=basicTroops[name],held=weapon||pick(d.weapons);if(campaign){const [str,int,lead,body,agi,charm]=troopAbilities[name],stats=HeroCombat.permanent(HeroCombat.calculate({str,int,lead,body,agi,charm},'青',1),level);return {name,troop:name,quality:'青',weapon:held,level,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,combatVersion:2};}const hp=d.hp+Math.floor(Math.random()*3)*10;return {name,troop:name,quality:'白',weapon:held,max:hp,hp,attack:d.attack,speed:d.speed};}
 function troopTeam(pool,count=campaign?1+Math.floor(Math.random()*5):5,level=troopLevels[pool],terrain=terrainFor({pool})){const allowed=window.EncounterRules?.troops(terrain,pool)||(['sea','river','lake'].includes(terrain)?['海盜']:['mountain','rock'].includes(terrain)?troopPools.mountain:troopPools[pool]);const name=pick(allowed);return Array.from({length:count},()=>troop(name,null,level));}
 const travelRoutes=[{places:['徐州驗證區','糧道谷關'],name:'徐州糧道',chance:.3,pool:'road'},{places:['糧道谷關','盜糧匪寨'],name:'黑風寨山道',chance:.3,pool:'mountain'}];
 function enemyFormationFor(enemies){return campaign&&(enemies.length!==5||enemies.some(u=>u.hp<=0)||!enemies.some(u=>!u.troop&&!basicTroops[u.name]))?'line':pick(Object.keys(formations).filter(id=>id!=='free'&&!formations[id].legacy));}
 // Campaign regions share one resolver for fresh battles and destination previews.
 const regionBlocks=[{"id":"桃源起兵","places":["桃源村"],"levels":{"蜀":1,"魏":1,"吳":1}},{"id":"幽州邊地","places":["幽州","北平"],"levels":{"蜀":2,"魏":8,"吳":10}},{"id":"黃巾河北","places":["廣宗","下曲陽"],"levels":{"蜀":3,"魏":5,"吳":8}},{"id":"徐州腹地","places":["徐州","下邳","小沛","東海","雲龍山","黑風寨"],"levels":{"蜀":4,"魏":6,"吳":10}},{"id":"徐州糧道","places":["糧道谷關","盜糧匪寨"],"levels":{"蜀":3,"魏":5,"吳":9}},{"id":"長社潁川","places":["長社"],"levels":{"蜀":5,"魏":3,"吳":6}},{"id":"宛城南陽","places":["宛城"],"levels":{"蜀":7,"魏":8,"吳":12}},{"id":"中原起兵","places":["陳留","許昌","汝南","官渡","古城"],"levels":{"蜀":9,"魏":4,"吳":24}},{"id":"關東關隘","places":["虎牢關","宜陽"],"levels":{"蜀":8,"魏":6,"吳":25}},{"id":"河北青州","places":["冀州","鄴","平原","北海"],"levels":{"蜀":10,"魏":10,"吳":22}},{"id":"并州邊塞","places":["太原","上黨","雁門","朔方"],"levels":{"蜀":11,"魏":12,"吳":23}},{"id":"荊北","places":["新野","襄陽","樊城","長坂坡"],"levels":{"蜀":12,"魏":15,"吳":13}},{"id":"荊州江漢","places":["江夏","赤壁","華容道","江陵","麥城"],"levels":{"蜀":14,"魏":17,"吳":12}},{"id":"荊南","places":["長沙","武陵","桂陽","零陵"],"levels":{"蜀":15,"魏":18,"吳":14}},{"id":"江淮","places":["合肥","壽春","廬江"],"levels":{"蜀":16,"魏":20,"吳":16}},{"id":"江東","places":["建業","會稽","豫章","柴桑","建安","夷洲"],"levels":{"蜀":16,"魏":28,"吳":4}},{"id":"入蜀","places":["江州","葭萌","涪城","雒城","成都","江陽","綿虒"],"levels":{"蜀":18,"魏":28,"吳":22}},{"id":"夷陵白帝","places":["夷陵","白帝城"],"levels":{"蜀":20,"魏":24,"吳":18}},{"id":"漢中","places":["漢中","定軍山","漢水"],"levels":{"蜀":21,"魏":22,"吳":23}},{"id":"南中","places":["建寧","雲南","朱提"],"levels":{"蜀":22,"魏":26,"吳":21}},{"id":"交州","places":["南海","交趾"],"levels":{"蜀":19,"魏":24,"吳":15}},{"id":"北伐隴右","places":["武都","祁山","天水","街亭","陰平"],"levels":{"蜀":24,"魏":18,"吳":25}},{"id":"西涼","places":["武威","安定","金城"],"levels":{"蜀":25,"魏":16,"吳":24}},{"id":"北伐關中","places":["長安","陳倉","五丈原","弘農"],"levels":{"蜀":28,"魏":14,"吳":26}},{"id":"洛陽決戰","places":["洛陽"],"levels":{"蜀":28,"魏":7,"吳":28}}];
 const regionAliases={'幽州城':'幽州','宛成':'宛城','桃園村':'桃源村'};
 const regionLevels=Object.fromEntries(regionBlocks.flatMap(b=>b.places.map(p=>[p,b.levels.蜀])));regionLevels.幽州城=regionLevels.幽州;
 const regionProfile=()=>JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}');
 function regionEnemyLabel(place){const r=regionEncounter(place);return '敵人等級：'+r.level+'（'+(r.configured?r.phase:'暫定')+'）';}
 function regionEncounter(place,events=regionProfile().storyEvents||{},pool='road',faction=regionProfile().storyFaction||regionProfile().faction||'蜀'){
  const normalized=regionAliases[place]||place,block=regionBlocks.find(b=>b.places.includes(normalized)),supported=['蜀','魏','吳'].includes(faction);
  const normal=block?.levels[supported?faction:'蜀']??troopLevels[pool]??1;let level=normal,phase='常態';
  place=normalized;
  if(faction==='蜀'){
  const grain=events.grainRoute||{},yellow=events.yellowOpening||{},han=events.hanCampaign||{},wan=events.wancheng||{},zhang=events.threeZhang||{};
  if(['徐州','糧道谷關','盜糧匪寨'].includes(place)&&!yellow.completed){level=place==='盜糧匪寨'?3:yellow.launched?3:grain.armyFormed?2:1;phase=yellow.launched?'初戰黃巾':grain.armyFormed?'成軍待命':'徐州成軍';}
  if(place==='長社'&&han.departed&&!han.completed){level=4;phase='長社會師';}
  if(place==='宛城'&&wan.ordered&&!wan.completed){level=6;phase='宛城討伐';}
  if(place==='廣宗'){if(zhang.ordered&&!zhang.reported){level=7;phase='收復廣宗';}else if(han.departed&&!han.reliefShown&&!han.completed&&!zhang.reported){level=2;phase='廣宗接應';}}
  if(place==='下曲陽'&&zhang.quyangOrdered&&!zhang.chapterCompleted){level=8;phase='收復下曲陽';}
  }
  return {place,normal,level,phase,faction,block:block?.id||null,configured:!!block&&supported,mission:phase!=='常態'};
 }
 const sweepGoldRates={'桃源村':1,'徐州':1.5,'長社':2,'宛城':2.5,'廣宗':3,'下曲陽':3.5};
 function encounter(s,route,to,kind='encounter'){restoreSubstitutes(s);if(s.fieldEffects)s.fieldEffects.poison=false;
  let region=null;if(campaign&&kind!=='story'&&!route.story){region=regionEncounter(to,undefined,route.pool);if(kind==='encounter'){const from=regionEncounter(s.scene,undefined,route.pool);region={...region,from:s.scene,level:Math.round((from.level+region.level)/2)};}}

  s.battle={id:crypto.randomUUID(),kind,sweepGoldRate:1,economyVersion:campaign&&region?3:1,experienceVersion:3,region,enemyPool:route.pool,terrain:terrainFor(route),journey:{from:s.scene,to,route:route.name},round:1,turn:0,outcome:null,mode:'manual',formation:s.formation,formationOrder:[...s.formationOrder],enemyFormation:null,log:[kind==='sweep'?'出城掃蕩賊寇！':route.name+'途中遭遇賊寇！'],enemies:troopTeam(route.pool,route.count,region?.level??troopLevels[route.pool],terrainFor(route))};if(campaign&&region&&window.TownItemShop){const home=place=>({糧道谷關:'徐州',盜糧匪寨:'徐州',徐州驗證區:'徐州'}[place]||place);s.battle.lootStock=TownItemShop.dropStock(home(kind==='encounter'?region.place:s.scene),region.level);}if(campaign&&region&&kind!=='story'&&window.EncounterRules){const b=s.battle,p=regionProfile(),pack=EncounterRules.lineup(p,b.id,EncounterRules.regionalPool(p,region.place),b.terrain,route.pool),level=region.level;b.encounterRoster=pack;b.eligibleOfficers=pack.eligible;b.enemies=Array.from({length:pack.count-pack.officers.length},()=>troop(pack.troop,null,level));for(const name of pack.officers){const person=OFFICER_PROPOSAL.entries.find(p=>p.name===name),v=HeroCombat.permanent(HeroCombat.calculate(person,'青',1),level);b.enemies.push({name,boss:true,quality:'青',level,max:v.hp,hp:v.hp,attack:v.physical,magicAttack:v.magic,def:v.def,mdef:v.mdef,support:v.support,rate:v.rate,speed:v.rate,int:person.int,weapon:['張角','張梁','張寶'].includes(name)?'杖':'刀'});}}s.battle.enemyFormation=enemyFormationFor(s.battle.enemies);if(s.battle.enemyFormation==='backwater'&&!terrains[s.battle.terrain]?.water)s.battle.enemyFormation='line';prepare(s);s.active=null;
 }
 function sweep(){return change(s=>{if(s.battle||s.active)throw Error('請先結束目前戰鬥或對話');const pool=sweepAreas[s.scene];if(!pool)throw Error('請從城鎮或野外出口掃蕩');if(!canField(s))throw Error('隊伍無法作戰，請先使用復活丹');encounter(s,{name:s.scene+'附近',pool},s.scene,'sweep');});}
 function go(scene){return change(s=>{if(s.battle)throw Error('請先離開戰鬥結算');if(s.active)throw Error('請先完成對話');const route=travelRoutes.find(r=>r.places.includes(s.scene)&&r.places.includes(scene)&&s.scene!==scene);if(route){if(!canField(s))throw Error('隊伍無法趕路，請先使用復活丹');if(Math.random()<route.chance){encounter(s,route,scene);return;}}if(route)resupply(s);s.scene=scene;s.active=null;});}
 function validOrder(order,n){return Array.isArray(order)&&order.length===n&&new Set(order).size===n&&order.every(i=>Number.isInteger(i)&&i>=0&&i<n);}
 function setFormation(id,order){if(campaign&&window.SwallowRoster&&!SwallowRoster.canEdit())throw Error('請前往編輯所調整軍陣');return change(s=>{if(s.battle&&!s.battle.outcome)throw Error('請在戰前調整陣型');if(!formations[id])throw Error('陣型不存在');if(order&&!validOrder(order,s.party.length))throw Error('請完整安排武將，每人只能放一次');s.formation=id;delete s.formationCells;if(order)s.formationOrder=[...order];});}
 function actionSpeed(u){return Math.max(1,Math.round((u.rate??(u.speed??10)/10)*100));}
 function newRound(s){const b=s.battle;b.queue=['ally','enemy'].flatMap(side=>(side==='ally'?s.party:b.enemies).map((u,index)=>{const automatic=side==='enemy'||b.mode==='auto',choice=automatic?martial()?.auto(s,u):null,autoSkill=choice?{kind:'martial',id:choice.id,index:choice.index}:null,order=side==='ally'&&b.mode==='manual'?b.orders[index]:autoSkill;return {side,index,autoSkill,priority:martial()?.priority(s,u,order)||0,score:(campaign?actionSpeed(u)*formationModifiers(s,u).speed*(tacticStatus(s,u,'haste')?1.5:1)*(martial()?.speed(s,u)||1):u.speed)*(.8+Math.random()*.4)};}).filter(v=>(side==='ally'?s.party:b.enemies)[v.index].hp>0)).sort((a,b)=>b.priority-a.priority||b.score-a.score);b.cursor=0;}

 function supportAvailable(s,role){return !s.battle?.substitutions?.some(r=>r.role===role);}
 function canField(s){return s.party.some(u=>u.hp>0)||['quartermaster','strategist'].some(role=>s.reserves?.[s.support?.[role]]?.hp>0);}
 function restoreSubstitutes(s){const b=s.battle;if(!b?.substitutions)return;for(const r of b.substitutions){const unit=s.party[r.index],original=s.reserves[r.original];if(unit?.name===r.name&&original){s.reserves[r.name]=unit;s.party[r.index]=original;delete s.reserves[r.original];}}if(b.suspendedStrategy){s.sp=b.suspendedStrategy.sp;s.spMax=b.suspendedStrategy.max;delete b.suspendedStrategy;}delete b.substitutions;}
 function setupBattleArmy(s){const b=s.battle;if(!campaign||b.armyInitialized)return;b.armyInitialized=true;b.substitutions=[];s.reserves??={};for(const role of ['quartermaster','strategist']){const index=s.party.findIndex(u=>u.hp<=0),name=s.support?.[role],unit=s.reserves[name];if(index<0)break;if(!unit||unit.hp<=0||s.party.some(u=>u.name===name))continue;const original=s.party[index];s.reserves[original.name]=original;delete s.reserves[name];s.party[index]=unit;b.substitutions.push({role,index,name,original:original.name});log(s,name+' 替補'+original.name+'上場，本場暫停'+(role==='strategist'?'軍師':'糧官')+'職位效果。');}if(!supportAvailable(s,'strategist')){b.suspendedStrategy={sp:s.sp,max:s.spMax};s.sp=0;s.spMax=0;}if(s.formationCells)b.formationCells=[...s.formationCells];const f=formations[b.formation],actual=b.formationCells||s.party.map((_,i)=>f.rows[i]*5+f.columns[i]-1),expected=f.rows.slice(0,5).map((r,i)=>r*5+f.columns[i]-1).sort((a,b)=>a-b);b.formationActive=b.formation!=='free'&&b.formation!=='line'&&s.party.length===5&&s.party.every(u=>u.hp>0)&&[...actual].sort((a,b)=>a-b).every((v,i)=>v===expected[i]);if(b.formation==='backwater'&&!terrains[b.terrain]?.water){b.formationActive=false;log(s,'此地並非水域，背水陣未生效。');}b.formationGates={ally:{life:Math.max(0,actual.indexOf(s.formationGates?.life??actual[0])),death:Math.max(0,actual.indexOf(s.formationGates?.death??actual.at(-1)))},enemy:{life:0,death:4}};b.enemyFormationActive=b.enemyFormation!=='free'&&b.enemyFormation!=='line'&&b.enemies.length===5&&b.enemies.every(u=>u.hp>0)&&(b.enemyFormation!=='backwater'||!!terrains[b.terrain]?.water);}
 function checkFormationBreak(s){const b=s.battle;if(!campaign||!b)return;for(const enemy of [false,true]){const active=enemy?'enemyFormationActive':'formationActive',key=enemy?'enemyFormation':'formation',units=enemy?b.enemies:s.party;if(b[active]&&units.some(u=>u.hp<=0)){b[active]=false;b[key]='line';if(!enemy){delete b.formationCells;b.formationOrder=s.party.map((_,i)=>i);}log(s,(enemy?'敵軍':'我軍')+'武將死亡，陣型解除，改為無陣型。');}}}

 const qingnangDescription='戰鬥中每回合末自療最大生命3%（不復活）。上陣武將裝備後可在「計策 → 特殊」使用復體術；由場外軍師裝備時可在同一分類使用支援：消耗4計策值，治療生命比例最低的存活上陣武將，立即恢復施放者謀攻×1.8＋輔助力×30%；後續兩回合末各恢復謀攻×0.35＋輔助力×10%。施放後兩回合不可再用。';
 function setupQingnang(s){const b=s.battle;if(!campaign||!b||b.qingnang)return;const eq=s.equipment?.story;b.qingnang={holders:Object.entries(eq?.loadouts||{}).filter(([n,l])=>eq.items?.some(i=>i.id===l.accessory&&i.slot==='accessory'&&(i.effect==='qingnangRemnant'||i.name==='青囊書（殘）'))).map(([n])=>n),readyRound:1,hot:[]};}
 function qingnangTarget(s){return s.party.reduce((best,u,i)=>u.hp>0&&u.hp<u.max&&(best<0||u.hp/u.max<s.party[best].hp/s.party[best].max)?i:best,-1);}
 function qingnangStatus(s,actor=-1){const b=s.battle,q=b?.qingnang,field=Number.isInteger(actor)&&actor>=0,name=s.support?.strategist,u=field?s.party[actor]:(s.reserves?.[name]||s.party.find(x=>x.name===name)),equipped=!!(q?.holders?.includes(u?.name)&&u?.hp>0&&(field||window.StrategyPoints?.canAppoint(name)&&supportAvailable(s,'strategist'))),cooldown=Math.min(2,Math.max(0,(q?.readyRound||1)-(b?.round||1)));const funds=b?.phase==='executing'&&field?s.sp:available(s,field?actor:-1).sp;return {equipped,cooldown,canCast:!!(equipped&&b&&!b.outcome&&!cooldown&&formationId(s,'ally')!=='quiet'&&funds>=4&&qingnangTarget(s)>=0)};}
 function applyQingnangEffect(s,caster,target){const b=s.battle,q=b.qingnang,magic=caster.magicAttack||0,support=caster.support||0,amount=Math.min(target.max-target.hp,Math.max(1,Math.round(magic*1.8+support*.3)));target.hp+=amount;q.readyRound=b.round+3;q.hot.push({name:target.name,nextRound:b.round+1,left:2,amount:Math.max(1,Math.round(magic*.35+support*.1))});log(s,caster.name+' 施放復體術，'+target.name+'恢復'+amount+'生命。');}
 function applyQingnang(s){if(!qingnangStatus(s).canCast)throw Error('復體術尚未就緒、計策值已預留或沒有受傷隊員');const name=s.support.strategist,caster=s.reserves?.[name]||s.party.find(u=>u.name===name);s.sp-=4;applyQingnangEffect(s,caster,s.party[qingnangTarget(s)]);}
 function castQingnang(){return change(s=>{if(!s.battle||s.battle.mode!=='manual'||!['planning','review'].includes(s.battle.phase))throw Error('請在下達指令時使用軍師支援');applyQingnang(s);});}
 function qingnangRound(s){const b=s.battle,q=b.qingnang;if(!q)return;const heal=(u,amount,label)=>{if(!u||u.hp<=0)return;const n=Math.min(u.max-u.hp,amount);u.hp+=n;if(n)log(s,label+'：'+u.name+'恢復'+n+'生命。');};const active=[...s.party,...['strategist','quartermaster'].filter(role=>supportAvailable(s,role)).map(role=>s.reserves?.[s.support?.[role]]).filter(Boolean)];for(const u of active)if(q.holders.includes(u.name))heal(u,Math.max(1,Math.floor(u.max*.03)),'青囊書自療');for(const h of q.hot){const u=s.party.find(u=>u.name===h.name);if(!u||u.hp<=0){h.left=0;continue;}if(b.round>=h.nextRound){heal(u,h.amount,'復體術續療');h.left--;h.nextRound++;}}q.hot=q.hot.filter(h=>h.left>0);}
 function prepare(s){setupBattleArmy(s);setupQingnang(s);martial()?.roundStart(s);const b=s.battle;if(martial()){checkEnd(s);if(b.outcome)return;}b.phase='planning';b.orders={};b.planners=s.party.map((u,i)=>i).filter(i=>s.party[i].hp>0);b.planAt=0;b.turn=b.planners[0]??-1;b.fallen=[];b.queue=[];b.cursor=0;delete b.remaining;delete b.savedOrders;}
 function strategyAllowed(s,id){if(!strategies[id]||strategies[id].planned)return false;if(!campaign)return true;if(!supportAvailable(s,'strategist'))return false;const name=s.support?.strategist,u=s.reserves?.[name]||s.party.find(x=>x.name===name);if(id==='rebirth')return name==='華佗'&&!!u&&u.hp>0&&(u.level||1)>=50;return !!u&&u.hp>0&&StrategyPoints.canAppoint(name)&&(HERO_COMBAT_DATA[name]?.abilities.int||0)>=strategies[id].intelligence&&(u.level||1)>=(strategies[id].level||1);}
 function resupply(s){if(!campaign||!supportAvailable(s,'quartermaster'))return;const name=s.support?.quartermaster,u=s.reserves?.[name]||s.party.find(x=>x.name===name);if(!u||u.hp<=0)return;s.supplySteps=(s.supplySteps||0)+1;if(s.supplySteps<3)return;s.supplySteps=0;const hurt=s.party.filter(u=>u.hp>0&&u.hp<u.max),missingSP=s.sp<s.spMax;if((!hurt.length&&!missingSP)||s.coins<2)return;s.coins-=2;for(const u of hurt)u.hp=Math.min(u.max,u.hp+Math.max(1,Math.floor(u.max*.02)));if(missingSP)s.sp=Math.min(s.spMax,s.sp+1);s.supplyNotice={name,cost:2,at:Date.now(),text:name+'採購補給：花費2金幣，存活隊員恢復2%生命、計策值恢復1點。'};}

 function worldNetwork(){return window.SwallowWorldNetwork||{towns:[{name:'桃源村'}],roads:[]};}
 function worldCurrent(s=read()){return s.world?.current||'桃源村';}
 function assertField(s){if(!campaign||s.battle||s.active||s.journey)throw Error('請先結束戰鬥、對話或行旅');const story=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'null');if(story?.active)throw Error('請先結束劇情對話');}
 function checkFieldSpell(s,id){assertField(s);if(!strategyAllowed(s,id)||!(strategies[id].field||strategies[id].fieldOnly))throw Error('目前軍師無法使用此行旅計策');}
 function useFieldRecovery(id,casterIndex,targetIndex){return change(s=>{
  assertField(s);const d=strategies[id],actor=s.party[casterIndex];
  if(!d||d.category!=='恢復'||!strategyAllowed(s,id))throw Error('目前軍師尚未開放此恢復計策');
  if(!actor||actor.hp<=0)throw Error('請選擇存活的施放武將');
  if(s.sp<d.cost)throw Error('計策值不足');
  const eligible=u=>!!u&&(d.effect==='revive'?u.hp<=0:u.hp>0&&u.hp<u.max);
  const targets=d.all?s.party.filter(eligible):[s.party[targetIndex]];
  if(!targets.length||!targets.every(eligible))throw Error('目前沒有適用的恢復目標');
  for(const u of targets){if(d.effect==='revive')u.hp=Math.max(1,Math.ceil(u.max*.25));else if(d.effect==='fullHeal')u.hp=u.max;else u.hp=Math.min(u.max,u.hp+recoveryAmount(actor,d));}
  s.sp-=d.cost;
 });}
 function markReturn(slot){return change(s=>{checkFieldSpell(s,'return');if(!Number.isInteger(slot)||slot<0||slot>2)throw Error('請選擇三個記錄格之一');const name=worldCurrent(s);if(!worldNetwork().towns.some(t=>t.name===name))throw Error('此地點無法記錄');s.returnPlaces??=[null,null,null];s.returnPlaces[slot]=name;});}
 function useFieldStrategy(id,slot){return change(s=>{checkFieldSpell(s,id);const d=strategies[id];if(s.sp<d.cost)throw Error('計策值不足');if(id==='return'){if(!Number.isInteger(slot)||slot<0||slot>2)throw Error('請選擇記錄格');const to=s.returnPlaces?.[slot];if(!to||!worldNetwork().towns.some(t=>t.name===to))throw Error('尚未記錄可用地點');if(to===worldCurrent(s))throw Error('已在該地點');s.world={...s.world,current:to};s.scene=to;}else{s.fieldEffects??={};if(id==='poison')s.fieldEffects.poison=true;else if(id==='shrink'||id==='smoke')s.fieldEffects[id]=3;else throw Error('未知行旅計策');}s.sp-=d.cost;});}
 function beginWorldMove(to){return change(s=>{assertField(s);const from=worldCurrent(s);if(!worldNetwork().roads.some(([a,b])=>a===from&&b===to||a===to&&b===from))throw Error('只能前往相鄰地點');if(!s.party.some(u=>u.hp>0))throw Error('隊伍無法行動，請先復活武將');const effects=s.fieldEffects??={},shrink=(effects.shrink||0)>0,smoke=(effects.smoke||0)>0;if(shrink)effects.shrink--;if(smoke)effects.smoke--;const startedAt=Date.now();s.journey={id:crypto.randomUUID(),from,to,startedAt,endsAt:startedAt+(shrink?15000:30000),shrink,smoke,encounterRoll:Math.random()};});}
 function cancelWorldMove(){return change(s=>{const j=s.journey;if(!j)return;if(j.endsAt<=Date.now())throw Error('行程已完成，請先抵達');s.fieldEffects??={};for(const id of ['shrink','smoke'])if(j[id])s.fieldEffects[id]=Math.min(3,(s.fieldEffects[id]||0)+1);delete s.journey;});}
 function finishWorldMove(){return change(s=>{const j=s.journey;if(!j||j.endsAt>Date.now())return;delete s.journey;if(!j.smoke&&j.encounterRoll<.3){encounter(s,{name:j.from+'往'+j.to+'途中',pool:'road'},j.to);s.battle.worldTrip={from:j.from,to:j.to};}else{s.world={...s.world,current:j.to};s.scene=j.to;resupply(s);}});}
 function beginMineMove(from,to,flameCave=false,serpentCave=false,zhaoCave=false){return change(s=>{assertField(s);if(!(zhaoCave?from==='石乳深窟'&&to===from&&!s.zhaoCaveVictory&&(window.WanQuest?.canChallengeZhao?.()??(!regionProfile().storyEvents?.wancheng?.mineCollected&&!regionProfile().storyEvents?.wancheng?.letter&&!regionProfile().storyEvents?.wancheng?.won)):serpentCave?from==='水火融洞'&&to===from&&!s.serpentCaveVictory:flameCave?from==='不知名炎洞'&&to===from&&!s.flameCaveVictory:window.MineTravel?.valid(from,to))||!window.WanQuest?.canEnter('礦洞入口'))throw Error('此礦洞路口尚未開放');if(s.mineArrival)throw Error('請先完成上次移動');if(!canField(s))throw Error('隊伍無法行動，請先復活武將');if(!flameCave&&!serpentCave&&!zhaoCave&&((s.caveWard||0)>0||(s.fieldEffects?.smoke||0)>0)){if((s.caveWard||0)>0)s.caveWard--;else s.fieldEffects.smoke--;s.mineArrival={id:crypto.randomUUID(),from,to};s.scene=to;return;}s.scene='宛城';encounter(s,{name:from+'往'+to+'的礦道',pool:'mountain',terrain:'rock'},'宛城');s.scene=from;s.battle.journey={from,to,route:'礦洞通路'};s.battle.mineTrip={from,to};const b=s.battle,pack=zhaoCave?EncounterRules.zhaoRoster(regionProfile()):serpentCave?EncounterRules.serpentRoster():flameCave?EncounterRules.flameRoster(regionProfile()):EncounterRules.mine(regionProfile(),b.id),level=b.region.level;b.flameCave=flameCave;b.serpentCave=serpentCave;b.zhaoCave=zhaoCave;b.commander=zhaoCave?'趙弘':flameCave?'張曼成':undefined;if(zhaoCave)b.log=['石乳深窟・趙弘率黃巾將領攔路！'];if(flameCave)b.log=['不知名炎洞・張曼成率軍攔路！'];b.mineRoster=pack;b.eligibleOfficers=pack.eligible;b.enemies=Array.from({length:pack.count-pack.officers.length},()=>troop(pack.troop,null,level));for(const name of pack.officers){const p=OFFICER_PROPOSAL.entries.find(p=>p.name===name),v=HeroCombat.permanent(HeroCombat.calculate(p,'青',1),level);b.enemies.push({name,quality:'青',boss:true,level,max:v.hp,hp:v.hp,attack:v.physical,magicAttack:v.magic,def:v.def,mdef:v.mdef,support:v.support,rate:v.rate,speed:v.rate,weapon:['張角','張梁'].includes(name)?'杖':'刀',int:p.int});}if(serpentCave){const person=OFFICER_PROPOSAL.entries.find(p=>p.name==='張曼成'),base=HeroCombat.permanent(HeroCombat.calculate(person,'青',1),level);b.enemies=pack.beasts.map(name=>{if(name==='蛇')return {...troop('山賊',null,level),name,beast:true,weapon:null};const v=EncounterRules.serpentStats(base,name);return {name,beast:true,troop:false,boss:true,quality:name==='炎蛇'?'紫':'青',level,max:v.hp,hp:v.hp,attack:v.physical,magicAttack:v.magic,def:v.def,mdef:v.mdef,support:v.support,rate:v.rate,speed:v.rate,int:30,weapon:null};});b.log=['寶箱開啟，炎蛇與群蛇竄出！'];b.lootStock=null;}b.enemyFormation=serpentCave?'line':enemyFormationFor(b.enemies);b.enemyFormationActive=b.enemyFormation!=='line';b.returnPage='漢軍會師.html';});}
 function ackMineArrival(id){return change(s=>{if(s.mineArrival?.id===id)delete s.mineArrival;});}
 function fieldPoisonDamage(amount){return change(s=>{assertField(s);if(!Number.isFinite(amount)||amount<0)throw Error('毒氣傷害數值錯誤');if(s.fieldEffects?.poison)return;for(const u of s.party)if(u.hp>0)u.hp=Math.max(0,u.hp-Math.floor(amount));});}
 function travelSupply(from,to){return change(s=>{if(s.battle)return;const outdoors=['village','east','west'];if(from!==to&&outdoors.includes(from)&&outdoors.includes(to))resupply(s);});}
 function available(s=read(),except=s.battle?.turn){let sp=s.sp,stock={...s.items};for(const [who,o]of Object.entries(s.battle?.orders||{})){if(Number(who)===except)continue;if(o.kind==='strategy')sp-=(strategyData(o.id)?.cost||0);if(o.kind==='item')stock[o.id]=(stock[o.id]||0)-1;}return {sp,items:stock};}
 function validateOrder(s,o,actor){const {kind,id,index}=o,a=available(s,actor);if(kind==='martial'){if(!martial())throw Error('武技尚未載入');martial().validate(s,s.party[actor],id,index);return;}if(kind==='attack'){if(!s.battle.enemies[index]||s.battle.enemies[index].hp<=0)throw Error('請選擇存活的敵人');return;}
  if(kind==='strategy'){const d=strategyData(id);if(!strategyUsable(s,id,actor))throw Error('目前無法使用此計策');if(!d||a.sp<d.cost)throw Error('剩餘未預留計策值不足');if(d.effect==='heal'&&d.all&&!s.party.some(u=>u.hp>0&&u.hp<u.max))throw Error('存活武將生命已滿');const target=(d.side==='enemy'?s.battle.enemies:s.party)[index];if(!canTargetStrategy(s,id,target))throw Error('請選擇可使用計策的目標');return;}
  if(kind==='item'){const d=items[id],u=s.party[index];if(!d||!(a.items[id]>0))throw Error('道具已預留或不足');if(!canUseItem(s,id,index,true))throw Error('此道具不適用於該武將');return;}throw Error('未知指令');
 }
 function ready(s){return s.battle.planners.every(i=>!!s.battle.orders[i]);}
 function advancePlanner(s){const b=s.battle;if(b.planAt<b.planners.length-1){b.planAt++;b.turn=b.planners[b.planAt];b.phase='planning';}else b.phase='review';}
 function previous(){return change(s=>{const b=s.battle;if(!b||b.outcome||!['planning','review'].includes(b.phase))throw Error('執行中的回合不能修改指令');if(b.phase==='review')b.phase='planning';else b.planAt=Math.max(0,b.planAt-1);b.turn=b.planners[b.planAt];});}
 function nextPlanner(){return change(s=>{const b=s.battle;if(b?.phase!=='planning'||!b.orders[b.turn])throw Error('請先設定這位武將的指令');advancePlanner(s);});}
 function launch(s){const b=s.battle;if(b.mode==='auto'&&s.party.some(u=>u.hp>0&&u.hp<u.max*.6)&&qingnangStatus(s).canCast)applyQingnang(s);if(b.remaining){b.queue=b.remaining;b.cursor=0;delete b.remaining;}else newRound(s);b.phase='executing';b.turn=-1;}
 function executeRound(){return change(s=>{const b=s.battle;if(!b||b.outcome||!['planning','review'].includes(b.phase)||!ready(s))throw Error('請先為所有存活武將下達指令');launch(s);});}
 function endRound(s){const b=s.battle;martial()?.roundEnd(s);for(const side of ['ally','enemy'])for(const [i,u]of (side==='ally'?s.party:b.enemies).entries()){const damage=b.poisonDamage?.[side+':'+i]||0;if(u.hp>0&&damage>0&&!tacticStatus(s,u,'poisonWard')){if(martial())martial().hurt(s,u,damage);else u.hp=Math.max(0,u.hp-damage);log(s,u.name+' 受到'+damage+'毒傷。');}}checkEnd(s);if(b.outcome||b.phase!=='executing')return;const healing=window.SwallowRoster?.strategistRate(s)||0;if(healing){let restored=0;for(const u of s.party)if(u.hp>0){const n=Math.min(u.max-u.hp,Math.max(1,Math.round(u.max*healing)));u.hp+=n;restored+=n;}if(restored)log(s,'唯才適用：全隊恢復'+restored+'生命。');}qingnangRound(s);b.round++;expireFormations(s);if(b.stopAfterRound){b.mode='manual';delete b.stopAfterRound;}prepare(s);if(b.mode!=='manual')launch(s);}

 function log(s,line){s.battle.log.push(line);s.battle.log=s.battle.log.slice(-20);}
 const enemyRewardBase={黃巾賊:[3,2],義賊:[3,2],土匪:[4,3],士兵:[4,3],官兵:[5,4],山賊:[4,3],海盜:[5,4],流民:[2,2],馬賊:[5,3],盜賊:[3,2]};
 function experienceScale(level,version=3){return version>=3?3+Math.max(0,level-1)*1.5:version>=2?2.5+Math.max(0,level-1)*1.25:1+Math.max(0,level-1)*.25;}
 function battleReward(enemies,goldRate=1,experienceVersion=3){const reward=enemies.filter(u=>u.hp<=0).reduce((total,u)=>{const base=enemyRewardBase[u.troop||u.name]||[12,10],scale=1+Math.max(0,(u.level||1)-1)*.25;total.coins+=Math.round(base[0]*scale);total.xp+=Math.round(base[1]*experienceScale(u.level||1,experienceVersion));return total;},{coins:0,xp:0});reward.coins=Math.round(reward.coins*goldRate);return reward;}
 // Regional rewards use the effective encounter level (including mission overrides), never player level or global shop tier.
 const regionalCoinAnchors=[[1,6],[3,9],[5,12],[8,16],[12,23],[18,32],[28,46]];
 function regionalCoins(u){const lv=Math.max(1,Math.min(100,Number(u.level)||1));let i=1;while(i<regionalCoinAnchors.length-1&&lv>regionalCoinAnchors[i][0])i++;const [a,x]=regionalCoinAnchors[i-1],[b,y]=regionalCoinAnchors[i],base=Math.round(x+(y-x)*(lv-a)/(b-a)),name=u.troop||u.name,offset={流民:-2,義賊:-1,黃巾賊:0,盜賊:0,土匪:1,山賊:1,士兵:1,官兵:2,海盜:2,馬賊:2};return Math.max(1,base+(offset[name]??Math.round(base*.6)));}
 function regionalReward(b,random=Math.random){const enemies=[...(b.defeatedEnemies||[]),...b.enemies].filter(u=>u.hp<=0),reward=battleReward(enemies,1,b.experienceVersion??3);reward.coins=enemies.reduce((n,u)=>n+regionalCoins(u)*(u.beast&&u.name==='炎蛇'?2:1),0);reward.items={};for(const u of enemies){const roll=random(),wild=['forest','mountain','rock'].includes(b.terrain),antidote=wild?.04:.02,smoke=(u.level||1)>=4?.015:.005,revive=(u.level||1)>=6?.008:.003;const id=roll<revive?'revivalPill':roll<revive+smoke?'protectionSmoke':roll<revive+smoke+antidote?'antidotePowder':null;if(id&&(!b.lootStock||b.lootStock.items.some(d=>d.id===id)))reward.items[id]=(reward.items[id]||0)+1;}if(b.lootStock){reward.equipment=[];for(const u of enemies){const roll=random(),stock=roll<.001?b.lootStock.mounts:roll<.006?b.lootStock.equipment:[];if(stock.length){const d=stock[Math.min(stock.length-1,Math.floor(random()*stock.length))];reward.equipment.push({name:d.name,slot:d.slot,...(d.weaponType?{weaponType:d.weaponType}:{})});}}}return reward;}
 function awardExperience(s,amount){const b=s.battle;b.experience=s.party.map(u=>({name:u.name,gained:u.hp>0?amount:0}));for(const u of s.party)if(u.hp>0)u.xp+=amount;if(campaign){const name=s.support?.strategist,u=s.reserves?.[name];if(u&&u.hp>0&&!s.party.some(p=>p.name===name)){u.xp=(u.xp||0)+amount;b.experience.push({name,gained:amount,role:'strategist'});log(s,'軍師 '+name+' 支援參戰，獲得'+amount+'經驗。');}}}
 function finish(s,outcome){const b=s.battle;if(b.outcome)return;if(campaign&&outcome==='victory'&&!b.dongSishui&&!b.dongHulao&&!b.whiteWolf&&!b.sishuiEvac&&!b.xiapiGate&&!b.xuzhouSplit&&!b.guchengDrums&&!b.xinyeRetreat&&!b.changbanRescue&&!b.redCliffsEscort&&!b.southernValley&&!b.changshaNegotiation&&!b.jiamengRelief&&!b.luochengSignal&&!b.bajunParley&&!b.chengduSeal&&!b.yangpingFreight&&!b.qishanExpedition&&!b.jietingPlans&&!b.chencangReturn&&!b.wuduRegisters&&!b.unification&&!b.wuzhangHandover&&!b.dingjunOrders&&!b.hanshuiCamp&&!b.xiangfanLetters&&!b.maichengRoutes&&!b.yilingRetreat&&!b.southernAccord&&!b.nanzhongReunion&&!b.lushuiTriage&&window.EncounterRules){const p=regionProfile(),names=[...new Set([...(b.defeatedEnemies||[]),...b.enemies].filter(u=>!u.troop&&!basicTroops[u.name]&&HERO_COMBAT_DATA[u.name]).map(u=>u.name))];b.officerLootNames=names;b.eligibleOfficers??=names.filter(n=>EncounterRules.defeated(p,n));const r=EncounterRules.loot(b.id,names,b.eligibleOfficers);for(const d of r.fragments)log(s,'獲得'+d.name+'武將碎片 ×1。');for(const n of r.friends)log(s,n+'願意結交，請於戰後選擇。');}b.outcome=outcome;b.mode='manual';b.turn=-1;b.phase='ended';
  if(b.bowangClassic||b.fivePasses||b.beihaiRescue||b.lushuiTriage||b.nanzhongReunion||b.southernAccord||b.yilingRetreat||b.maichengRoutes||b.xiangfanLetters||b.hanshuiCamp||b.qishanExpedition||b.jietingPlans||b.chencangReturn||b.wuduRegisters||b.unification||b.wuzhangHandover||b.dingjunOrders||b.yangpingFreight||b.chengduSeal||b.bajunParley||b.luochengSignal||b.jiamengRelief||b.changshaNegotiation||b.southernValley||b.redCliffsEscort||b.changbanRescue||b.xinyeRetreat||b.guchengDrums||b.xuzhouSplit||b.xiapiGate||b.sishuiEvac||b.whiteWolf||b.dongHulao||b.dongSishui||b.dong||b.lords||b.quyang||b.guang||b.wan||b.han||b.yellow||b.grain||b.yunlong||b.village||['encounter','sweep'].includes(b.kind)){if(outcome==='victory'){b.reward=campaign?battleReward([...(b.defeatedEnemies||[]),...b.enemies],b.kind==='sweep'&&(!b.village||b.village==='sweep')?(b.sweepGoldRate??(b.region?1:sweepGoldRates[b.journey?.from]??1)):1,b.experienceVersion??1):{coins:12,xp:10};if(campaign&&b.economyVersion>=2&&b.region&&['encounter','sweep'].includes(b.kind)){b.reward=regionalReward(b);for(const [id,count]of Object.entries(b.reward.items)){s.items[id]=(s.items[id]||0)+count;log(s,'拾獲'+(items[id]?.name||b.lootStock?.items.find(d=>d.id===id)?.name||id)+' ×'+count+'，已放入行囊。');}if(b.reward.equipment?.length){s.equipment??={};s.equipment.story??={items:[],loadouts:{}};for(const [i,d]of b.reward.equipment.entries()){s.equipment.story.items.push({...d,id:'regional-drop-'+b.id+'-'+i});log(s,'拾獲'+d.name+'，已放入背包。');}}}s.coins+=b.reward.coins;awardExperience(s,b.reward.xp);if(b.zhaoCave&&EncounterRules.zhaoReward(s,b.id,'items')){b.reward.equipment??=[];b.reward.equipment.push({name:'厚布衣',slot:'armor'});log(s,'取得厚布衣 ×1、會心丹 ×1。');}if(b.serpentCave&&EncounterRules.serpentReward(s,b.id,'items'))log(s,'取得炎蛇皮 ×1、炎蛇膽 ×1（劇情道具）。');if(b.flameCave&&EncounterRules.flameReward(s,b.id)){b.reward.equipment??=[];b.reward.equipment.push({name:'良馬',slot:'mount'});log(s,'取得良馬 ×1，已放入背包。');}}log(s,outcome==='victory'?'敵人已被擊退，獲得'+b.reward.coins+'金幣；存活武將各得'+b.reward.xp+'經驗。':outcome==='defeat'?'全隊戰敗，請使用復活丹救回武將。':'已撤退，剩餘生命保留。');return;}
  if(outcome==='victory'&&!b.practice){if(s.progress.pending?.runId!==b.id)throw Error('救援場次不符');s.progress.rescueWon=true;s.progress.rescueRun=b.id;awardExperience(s,30);}
  if(s.progress.pending?.runId===b.id)delete s.progress.pending;log(s,outcome==='victory'?(b.practice?'演練結束，不重複領取經驗與劇情獎勵。':'追兵已被擊退。存活武將各得30經驗；死亡武將不分經驗。'):outcome==='defeat'?'全隊戰敗。請使用復活丹救回死亡武將。':'已撤退，剩餘生命與死亡狀態保留。');
 }
 function checkEnd(s){checkFormationBreak(s);const b=s.battle;if(s.party.every(u=>u.hp<=0)){finish(s,'defeat');return;}if(!b.enemies.every(u=>u.hp<=0))return;if(b.reinforcements?.length){b.defeatedEnemies=[...(b.defeatedEnemies||[]),...b.enemies];b.enemies=b.reinforcements.shift();b.enemyFormation='line';b.enemyFormationActive=false;for(const entries of Object.values(b.statuses||{}))for(const key of Object.keys(entries))if(key.startsWith('enemy:'))delete entries[key];for(const key of Object.keys(b.poisonDamage||{}))if(key.startsWith('enemy:'))delete b.poisonDamage[key];b.enemySP=0;b.queue=[];b.cursor=0;b.mode='manual';b.round++;prepare(s);log(s,'張寶率殘部迎戰，請重新下達指令。');return;}finish(s,'victory');}
 const randomTarget=list=>{const alive=list.map((u,i)=>i).filter(i=>list[i].hp>0);return alive[Math.floor(Math.random()*alive.length)];};
 function supplyUnits(s){const units=[...s.party];for(const role of ['strategist','quartermaster']){const u=s.reserves?.[s.support?.[role]];if(u&&!units.some(x=>x.name===u.name))units.push(u);}return units;}
 function pillHealing(d,u){return Math.max(d.heal||0,Math.floor(u.max*(d.healRate||0)));}
 function mineRestQuote(s=read()){
   const city=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}');
   if(!campaign||city.scene!=='礦工休息所'||!window.WanQuest?.canEnter('礦工休息所'))return {ok:false,reason:'notHere'};
   if(s.battle||s.journey||s.mineArrival||s.active||city.active)return {ok:false,reason:'busy'};
   const alive=supplyUnits(s).filter(u=>u.hp>0);
   if(!s.party.some(u=>u.hp>0))return {ok:false,reason:'empty'};
   const stock=s.mineRestSupply||{},p=window.WanQuest.progress(),returned=!!(s.zhaoCaveVictory||p.zhaoCaveWon||p.mineCollected||p.mineRevisit?.collected);
   const slot=!stock.first?'first':!stock.returned&&returned?'returned':null;
   if(!slot)return {ok:false,reason:stock.returned?'spent':'awaitProgress'};
   const totalHP=alive.reduce((sum,u)=>sum+Math.min(u.max-u.hp,Math.max(1,Math.floor(u.max*.35))),0),sp=Math.min(s.spMax-s.sp,Math.max(1,Math.floor(s.spMax*.25)));
   if(!totalHP&&!sp)return {ok:false,reason:'full'};
   return {ok:true,slot,totalHP,sp};
 }
 function useMineRestSupply(slot){return change(s=>{
   assertField(s);const q=mineRestQuote(s);
   if(!q.ok||q.slot!==slot)throw Error('目前無法領用這份礦洞補給。');
   // This serialized receipt shares a single save write with the recovery; no consumable or quest flags are granted.
   for(const u of supplyUnits(s))if(u.hp>0)u.hp=Math.min(u.max,u.hp+Math.max(1,Math.floor(u.max*.35)));
   s.sp+=q.sp;s.mineRestSupply??={};s.mineRestSupply[slot]=true;
   return {totalHP:q.totalHP,sp:q.sp};
 });}
 function chaisangSupplyQuote(s=read()){
   const city=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}');
   if(!campaign||city.scene!=='柴桑江營'||window.ChaisangCouncilUI?.completed()!==true)return {ok:false,reason:'notHere'};
   const taoyuan=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'{}');
   if(s.battle||s.journey||s.mineArrival||s.active||city.active||taoyuan.active)return {ok:false,reason:'busy'};
   if(s.chaisangMedicalUsed===true)return {ok:false,reason:'spent'};
   if(!s.party.some(u=>u.hp>0))return {ok:false,reason:'empty'};
   const roster=supplyUnits(s).filter(u=>u.hp>0&&u.hp<u.max).map(u=>({u,amount:Math.min(u.max-u.hp,Math.max(1,Math.floor(u.max*.25)))}));
   const totalHP=roster.reduce((sum,row)=>sum+row.amount,0);
   const sp=Math.max(0,Math.min(s.spMax-s.sp,Math.max(1,Math.floor(s.spMax*.20))));
   if(!totalHP&&!sp)return {ok:false,reason:'full'};
   return {ok:true,roster,totalHP,sp};
 }
 function useChaisangSupply(){return change(s=>{
   const q=chaisangSupplyQuote(s);
   if(!q.ok)throw Error('目前無法領用江營醫糧。');
   for(const {u,amount}of q.roster)u.hp+=amount;
   s.sp+=q.sp;
   // Keep the receipt together with HP/SP in the same serialized party save.
   s.chaisangMedicalUsed=true;
   return {totalHP:q.totalHP,sp:q.sp};
 });}
 const jiamengStoryKey='sgk-swallow-interface-preview-v1',jiamengCityKey='sgk-swallow-xuzhou-story-v1';
 // This optional treatment doesn't run unrelated party migrations or create missing profiles.
 function jiamengMedical(){
   const seal=[key,jiamengStoryKey,jiamengCityKey].map(k=>localStorage.getItem(k));
   const [partyRaw,storyRaw,cityRaw]=seal;
   const s=JSON.parse(partyRaw||'null'),profile=JSON.parse(storyRaw||'null'),city=JSON.parse(cityRaw||'null');
   const shu=obj=>obj&&[obj.storyFaction,obj.faction].every(v=>!v||v==='蜀');
   const storyProof=profile?.storyEvents?.jiamengRelief;
   if(!campaign||!shu(profile)||profile.mode==='battle'||!shu(s)||s.version!==1||!Array.isArray(s.party)||s.party.length<1||s.party.length>5||
      city?.scene!=='葭萌關道'||window.JiamengReliefUI?.completed()!==true||
      !['arrived','briefed','warned'].every(k=>storyProof?.[k]===true))return {ok:false,reason:'notHere'};
   const taoyuan=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'null');
   if(s.battle||s.journey||s.mineArrival||s.active||city.active||taoyuan?.active)return {ok:false,reason:'busy'};
   if(s.jiamengMedicalUsed===true)return {ok:false,reason:'spent'};
   const living=u=>u&&typeof u.name==='string'&&u.name.trim()&&Number.isSafeInteger(u.hp)&&u.hp>0&&Number.isSafeInteger(u.max)&&u.max>0;
   if(!s.party.some(living))return {ok:false,reason:'empty'};
   const names=new Set(),roster=[];
   for(const u of supplyUnits(s)){
    if(!living(u)||names.has(u.name))continue;
    names.add(u.name);
    const amount=Math.min(u.max-u.hp,Math.floor(u.max/4));
    if(amount>0)roster.push({u,amount});
   }
   const totalHP=roster.reduce((sum,row)=>sum+row.amount,0);
   return totalHP?{ok:true,s,roster,totalHP,seal}:{ok:false,reason:'full'};
 }
 function jiamengSupplyQuote(){
   const q=jiamengMedical();
   return q.ok?{ok:true,totalHP:q.totalHP,confirm:()=>useJiamengSupply(q.seal)}:q;
 }
 function useJiamengSupply(seal){
   const q=jiamengMedical();
   if(!q.ok||!seal.every((raw,i)=>raw===q.seal[i]))throw Error('目前無法領用葭萌前哨的留藥。');
   for(const {u,amount}of q.roster)u.hp+=amount;
   q.s.jiamengMedicalUsed=true;
   localStorage.setItem(key,JSON.stringify(q.s));
   return {totalHP:q.totalHP};
 }
 function canUseItem(s,id,index,inBattle=false){const d=items[id],u=s.party[index];if(!d||d.fieldOnly&&inBattle||d.battleOnly&&!inBattle)return false;if(d.team){if(d.tent)return supplyUnits(s).some(u=>u.hp>0)&&(s.sp<s.spMax||supplyUnits(s).some(u=>u.hp>0&&u.hp<u.max));return s.party.some(u=>u.hp>0)&&s.sp<s.spMax;}return !!u&&(d.revive?u.hp<=0:u.hp>0&&(d.cure||u.hp<u.max));}
 function applyItem(s,id,index){const d=items[id],u=s.party[index];if(!d||!(s.items[id]>0))throw Error('道具不足');if(!canUseItem(s,id,index,!!(s.battle&&!s.battle.outcome)))throw Error(d.fieldOnly&&s.battle?'帳篷只能在非戰鬥時使用':d.team?'隊伍已恢復全滿，或目前無法恢復':'此道具不適用於該武將');if(d.team){if(d.tent){for(const unit of supplyUnits(s))if(unit.hp>0)unit.hp=unit.max;s.sp=s.spMax;}else s.sp=Math.min(s.spMax,s.sp+(d.spRestore||Math.max(1,Math.floor(s.spMax*d.spRate))));}else if(d.revive)u.hp=Math.ceil(u.max*.5);else if(d.cure){if(s.battle?.poisonDamage)delete s.battle.poisonDamage['ally:'+index];}else u.hp=Math.min(u.max,u.hp+pillHealing(d,u));s.items[id]--;}

 function perform(s,v,kind,id,index,forcedSide=null){const b=s.battle,actor=(v.side==='ally'?s.party:b.enemies)[v.index],beforeEffect=JSON.stringify([s.party.map(u=>u.hp),b.enemies.map(u=>u.hp),b.statuses,b.poisonDamage]);martial()?.beginAction(s);let targetSide,amount,target,critical=false,skillEvent=null;
  if(kind==='attack'){targetSide=forcedSide||(v.side==='ally'?'enemy':'ally');target=(targetSide==='enemy'?b.enemies:s.party)[index];if(!target||target.hp<=0)throw Error('請選擇存活的敵人');const offense=campaign?formationModifiers(s,actor):{attack:1,critical:0},defense=campaign?formationModifiers(s,target):{physical:1,evasion:0,reflect:0};critical=Math.random()<criticalChance(s,actor);amount=campaign?Math.round(physicalDamage(s,actor,target)*(martial()?.attackFactor(s,actor,target)||1)*offense.attack*defense.physical*(critical?1.5:1)):Math.round(actor.attack*(critical?1.5:1));if(defense.evasion>0&&Math.random()<defense.evasion){amount=0;critical=false;log(s,target.name+' 迴避了攻擊。');}if(martial())martial().hurt(s,target,martial().reduction(s,target,amount,'physical'),{direct:true});else target.hp=Math.max(0,target.hp-amount);if(defense.reflect&&amount>0){const reflected=Math.round(amount*defense.reflect);if(martial())martial().hurt(s,actor,reflected);else actor.hp=Math.max(0,actor.hp-reflected);log(s,'死門反傷：'+actor.name+'受到'+reflected+'傷害。');}log(s,actor.name+(critical?' 暴擊 ':' 攻擊 ')+target.name+'，造成 '+amount+' 傷害。');martial()?.afterAttack(s,actor);martial()?.counter(s,target,actor);}
  else if(kind==='martial'){const d=martial()?.skill(s,actor,id);if(!d)throw Error('武技不存在');targetSide=v.side==='ally'?d.side:(d.side==='ally'?'enemy':'ally');target=(targetSide==='ally'?s.party:b.enemies)[index];skillEvent=martial().cast(s,v,id,index);}
  else if(kind==='strategy'){const d=strategyData(id),ally=v.side==='ally',sp=ally?s.sp:(b.enemySP||0);if((ally&&!strategyUsable(s,id,v.index))||(!ally&&d?.effect==='qingnang'))throw Error('目前無法使用此計策');if(d?.category==='恢復'&&formationId(s,v.side)==='quiet')throw Error('靜寂陣期間不能使用恢復計策');if(!d||d.planned||sp<d.cost)throw Error('計策值不足');targetSide=ally?d.side:(d.side==='enemy'?'ally':'enemy');target=(targetSide==='enemy'?b.enemies:s.party)[index];if(!canTargetStrategy(s,id,target))throw Error('請選擇可使用計策的目標');if(ally)s.sp-=d.cost;else b.enemySP-=d.cost;
   if(campaign)applyStrategy(s,v,id,index);else{amount=id==='fire'?Math.round(actor.attack*1.45):80;target.hp=id==='fire'?Math.max(0,target.hp-amount):Math.min(target.max,target.hp+amount);log(s,actor.name+' 使用'+d.name+' → '+target.name+'（'+amount+'）');}}
  else if(kind==='item'){targetSide='ally';target=s.party[index];const spBefore=s.sp,hpBefore=target?.hp;applyItem(s,id,index);log(s,actor.name+' 使用'+items[id].name+' → '+(items[id].team?'隊伍計策值＋'+(s.sp-spBefore):target.name+(target.hp>hpBefore?'（生命＋'+(target.hp-hpBefore)+'）':'')));}
  else throw Error('未知指令');martial()?.endAction(s,actor,kind,kind==='attack'||beforeEffect!==JSON.stringify([s.party.map(u=>u.hp),b.enemies.map(u=>u.hp),b.statuses,b.poisonDamage]));b.event={serial:(b.event?.serial||0)+1,actor:{side:v.side,index:v.index},target:{side:targetSide,index},kind,id:id??null,critical,...(skillEvent||{})};for(let i=0;i<s.party.length;i++)if(s.party[i].hp<=0&&!b.fallen.includes(i))b.fallen.push(i);if(target?.hp===0)log(s,target.name+' 倒下了。');b.cursor++;checkEnd(s);
 }

 function beginLords(stage,runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const p=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}'),t=p.storyEvents?.threeZhang,q=p.storyEvents?.threeLords||{};if(!['brothers','lords'].includes(stage)||!p.storyEvents?.gebei?.started||!t?.chapterCompleted||t.zhangLiangChoice!=='spare'||t.zhangBaoChoice!=='spare'||!q.briefed||q.completed||stage==='brothers'&&q.brothersWon||stage==='lords'&&(!q.revealed||q.lordsWon)||q.pending?.stage!==stage||q.pending.runId!==runId)throw Error('三公討伐軍情尚未準備完成');encounter(s,{name:stage==='brothers'?'迎戰張梁、張寶':'天地人三公',pool:'road',terrain:'plain',count:5},'徐州','story');const b=s.battle;b.lords={stage,runId};b.returnPage='黃巾藏營.html';b.noInstantDeath=true;b.commander=yellowMissionTeams[stage].commander;b.enemies=yellowMissionSquad(stage);b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=[stage==='brothers'?'張寶、張梁與馬元義率黃巾守軍迎戰！':'張角、張寶、張梁、張曼成、趙弘五將同時出陣！'];});}
 function beginDongSishui(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.DongSishui?.matches(runId))throw Error('汜水軍情或戰鬥場次尚未準備完成。');
  const li=HERO_COMBAT_DATA['李肅']?.abilities;if(!li)throw Error('缺少李肅的戰鬥資料。');
  s.scene='陳留';s.world={...s.world,current:'陳留'};
  encounter(s,{name:'汜水交鋒',pool:'military',terrain:'river',count:5},'陳留','story');
  const b=s.battle;
  const officer=(name,abilities,weapon,level,hpRatio)=>{
   const a={...abilities,name},p=HeroCombat.permanent(HeroCombat.calculate(a,'青',1),level),max=Math.round(p.hp*hpRatio);
   return {name,boss:true,quality:'青',level,weapon,max,hp:max,attack:p.physical,magicAttack:p.magic,def:p.def,mdef:p.mdef,support:p.support,rate:p.rate,speed:p.rate,abilities:a,combatVersion:2};
  };
  b.dongSishui={runId};b.returnPage='討董會盟.html';b.noInstantDeath=true;
  const soldiers=[['汜水前衛','刀',11],['汜水槍兵','槍',10],['汜水弓兵','弓',10]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[soldiers[0],officer('華雄',{str:88,int:42,lead:76,body:89,agi:68,charm:49},'刀',12,1.03),soldiers[1],officer('李肅',li,'劍',11,1),soldiers[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['擊退華雄、李肅及守軍，護住末隊離開汜水渡口！'];prepare(s);
 });}
 function beginDongHulao(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.DongHulao?.matches(runId))throw Error('虎牢軍情或戰鬥場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const abilities={...HERO_COMBAT_DATA[name]?.abilities,name};if(!abilities.str)throw Error('缺少武將戰鬥資料：'+name);
   const a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level),max=a.hp;
   return {name,boss:true,quality:'青',level,weapon,max,hp:max,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  const soldiers=[['虎牢盾兵','刀',12],['虎牢槍騎','槍',12],['虎牢弓騎','弓',11]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  s.scene='陳留';s.world={...s.world,current:'陳留'};
  encounter(s,{name:'虎牢鏖戰',pool:'military',terrain:'mountain',count:5},'陳留','story');
  const b=s.battle;b.dongHulao={runId};b.returnPage='討董會盟.html';b.noInstantDeath=true;
  b.enemies=[soldiers[0],officer('呂布','戟',13),soldiers[1],officer('張遼','刀',12),soldiers[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['守住關前接應陣地，擊退呂布及其騎隊！'];prepare(s);
 });}

 function restoreFivePasses(s,b){
  const q=b.fivePasses?.borrow;if(!q)return;
  const guan=s.party.find(u=>u.name==='關羽');if(!guan)throw Error('五關護車隊伍與出戰紀錄不符。');
  s.party=q.party.map(u=>u.name==='關羽'?guan:u);s.reserves=q.reserves;if(q.fromReserve)s.reserves.關羽=guan;
  s.formation=q.formation;s.formationOrder=q.order;if(q.cells)s.formationCells=q.cells;else delete s.formationCells;
  if(q.hasSupport)s.support=q.support;else delete s.support;s.sp=q.sp;s.spMax=q.spMax;
 }
 function beginFivePasses(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!window.FivePasses?.matches(runId))throw Error('五關場次或隊伍狀態不符。');
  const guan=s.party.find(u=>u.name==='關羽')||s.reserves?.關羽;if(!guan||guan.hp<=0)throw Error('此段由關羽護送，請先讓關羽恢復生命。');
  const stage=FivePasses.currentBattle(),d=FivePassesData.battles[stage];
  const borrow={party:structuredClone(s.party),reserves:structuredClone(s.reserves||{}),fromReserve:!s.party.some(u=>u.name==='關羽'),formation:s.formation,order:[...s.formationOrder],cells:s.formationCells?[...s.formationCells]:null,hasSupport:Object.hasOwn(s,'support'),support:structuredClone(s.support),sp:s.sp,spMax:s.spMax};
  s.party=[guan];s.reserves={};s.support={strategist:null,quartermaster:null};s.formation='line';s.formationOrder=[0];s.formationCells=[7];s.sp=0;s.spMax=0;
  s.scene=FivePassesData.name(d.scene);encounter(s,{name:d.name,pool:'military',terrain:d.terrain,count:d.enemies.length},s.scene,'story');
  const b=s.battle;b.fivePasses={runId,stage,borrow};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  b.enemies=d.enemies.map(([name,weapon,level])=>{const abilities={...HERO_COMBAT_DATA[name].abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);return {name,boss:true,quality:'青',weapon,level,abilities,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,combatVersion:2};});
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['關羽單獨迎住阻截，車仗留在安全處。'];prepare(s);
 });}
 function restFivePasses(){return change(s=>{
  const city=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}'),node=window.FivePassesData?.scenes.find(d=>d.name===city.scene);
  if(!campaign||s.battle||s.journey||!window.FivePasses?.available()||!node?.service?.rest||!FivePasses.sceneOpen(node.id))throw Error('請先進入本段客棧。');
  if(s.coins<20)throw Error('住宿需要20金幣。');if(!s.party.some(u=>u.hp>0))throw Error('請先使用復活丹。');
  s.coins-=20;for(const u of [...s.party,...Object.values(s.reserves||{})])if(u.hp>0)u.hp=u.max;s.sp=s.spMax;
  const k='sgk-swallow-interface-preview-v1',p=JSON.parse(localStorage.getItem(k)||'{}');p.rewards??={};p.rewards.wallet??={coins:0,diamonds:0};p.rewards.wallet.coins=s.coins;s.villageCoinsReceived=s.coins;localStorage.setItem(k,JSON.stringify(p));
 });}

 function beginBowangClassic(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.XinyeClassic?.matches(runId))throw Error('博望部署或場次尚未準備完成。');
  const officer=(name,weapon,level)=>{const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};};
  s.scene='博望坡';encounter(s,{name:'博望坡接應',pool:'military',terrain:'forest',count:5},'博望坡','story');
  const b=s.battle;b.bowangClassic={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  b.enemies=[officer('夏侯惇','槍',16),officer('李典','槍',15),...['刀','槍','弓'].map(w=>({...troop('官兵',w,14),name:'曹軍前隊'}))];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['伏火已起，擊退谷口敵軍，保住接應道路。'];prepare(s);
 });}
 function beginBeihaiRescue(runId){return change(s=>{
 if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
 if(!window.BeihaiRescue?.matches(runId))throw Error('北海圍軍尚未查明，或本場紀錄不符。');
 const data=HERO_COMBAT_DATA['管亥'],abilities={...data.abilities,name:'管亥'},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),13);
 s.scene='北海南門外';encounter(s,{name:'北海解圍',pool:'mountain',terrain:'plain',count:5},'北海南門外','story');
 const b=s.battle;b.beihaiRescue={runId};b.returnPage='討董會盟.html';b.noInstantDeath=true;
 b.enemies=[{name:'管亥',boss:true,quality:'青',level:13,weapon:'刀',max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2},...['刀','槍','弓','槍'].map(weapon=>({...troop('黃巾賊',weapon,12),name:'黃巾圍軍'}))];
 b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['擊退管亥與黃巾圍軍，打通北海南門！'];prepare(s);
 });}
 function beginWhiteWolf(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.WhiteWolf?.matches(runId))throw Error('白狼坡軍情或戰鬥場次尚未準備完成。');
  s.scene='白狼坡';
  encounter(s,{name:'白狼護民',pool:'mountain',terrain:'mountain',count:4},'白狼坡','story');
  const b=s.battle;b.whiteWolf={runId};b.returnPage='討董會盟.html';b.noInstantDeath=true;
  b.enemies=[
   {...troop('馬賊','槍',12),name:'邊塞騎兵'},
   {...troop('官兵','弓',11),name:'北地斥候'},
   {...troop('馬賊','槍',13),name:'邊塞騎兵'},
   {...troop('官兵','弓',12),name:'北地斥候'}
  ];
  b.enemyFormation='line';b.enemyFormationActive=true;b.log=['守住白狼坡斷車的退路，擊退騎兵與斥候！'];prepare(s);
 });}
 function beginSishuiEvac(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.SishuiEvac?.matches(runId))throw Error('泗水渡口軍情或戰鬥場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name];if(!data?.abilities)throw Error('缺少武將資料：'+name);
   const abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level),max=a.hp;
   return {name,boss:true,quality:'青',level,weapon,max,hp:max,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='泗水渡口';
  encounter(s,{name:'泗水撤民',pool:'military',terrain:'river',count:5},'泗水渡口','story');
  const b=s.battle;b.sishuiEvac={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const soldiers=[['曹軍前哨','刀',12],['曹軍槍兵','槍',12],['曹軍弓兵','弓',11]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[soldiers[0],officer('曹仁','刀',14),soldiers[1],officer('李典','劍',13),soldiers[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['守住岔路與末船，擊退曹仁、李典的先鋒！'];prepare(s);
 });}
 function beginXiapiGate(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.XiapiGate?.matches(runId))throw Error('下邳水門軍情或戰鬥場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name];if(!data?.abilities)throw Error('缺少武將資料：'+name);
   const abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level),max=a.hp;
   return {name,boss:true,quality:'青',level,weapon,max,hp:max,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='下邳水門';encounter(s,{name:'下邳水門',pool:'military',terrain:'river',count:5},'下邳水門','story');
  const b=s.battle;b.xiapiGate={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const soldiers=[['水門盾兵','刀',13],['水門槍兵','槍',12],['水門弓兵','弓',12]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[soldiers[0],officer('高順','刀',15),soldiers[1],officer('張遼','刀',14),soldiers[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['守住下邳水門撤離口，擊退高順與張遼！'];prepare(s);
 });}
 function beginXuzhouSplit(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.XuzhouSplit?.matches(runId))throw Error('徐州外驛的場次尚未準備完成。');
  const name='車冑',data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},level=16,a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
  const chief={name,boss:true,quality:'青',level,weapon:'刀',max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  s.scene='徐州外驛';encounter(s,{name:'徐州分道',pool:'military',terrain:'plain',count:5},'徐州外驛','story');
  const b=s.battle;b.xuzhouSplit={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['封門盾兵','刀',14],['封門槍兵','槍',14],['封門弓兵','弓',13],['封門步卒','劍',13]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],guards[1],chief,guards[2],guards[3]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['逼退車冑守軍，打開撤離的路！'];prepare(s);
 });}
 function beginGuchengDrums(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.GuchengDrums?.matches(runId))throw Error('古城西門場次尚未準備完成。');
  const name='蔡陽',data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},level=17,a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
  const chief={name,boss:true,quality:'青',level,weapon:'刀',max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  s.scene='古城西門外';encounter(s,{name:'城門三聲',pool:'military',terrain:'plain',count:5},'古城西門外','story');
  const b=s.battle;b.guchengDrums={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['追兵盾衛','刀',15],['追兵槍兵','槍',15],['追兵弓兵','弓',14],['追兵後衛','槍',14]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],guards[1],chief,guards[2],guards[3]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['逼退蔡陽追兵，留時間讓失散同伴當面相認！'];prepare(s);
 });}
 function changbanPlan(s=read()){
  if(!campaign||s.battle||s.journey||!canField(s))return {error:'請先結束戰鬥與行程，並確認有存活武將。'};
  const name='趙雲',index=s.party.findIndex(u=>u.name===name),unit=index>=0?s.party[index]:s.reserves?.[name];
  if(!unit)return {error:'此存檔未確認趙雲陣上或候補資料；請回編輯所確認。'};
  if(unit.hp<=0)return {error:'趙雲必須存活上場，請先使用復活丹；劇情不會免費復活他。'};
  if(index>=0)return {active:true,index,displaced:null};
  const locked=window.SwallowRoster?.policy().required||[],i=s.party.length<5?s.party.length:s.party.findLastIndex(u=>!locked.includes(u.name));
  if(i<0)return {error:'全隊都是必上陣武將，請先到編輯所預留戰格。'};
  return {active:false,index:i,displaced:s.party[i]?.name||null};
 }
 function restoreChangban(s,b){
  const d=b.changbanRescue?.borrow;
  if(!d)return;
  const guest=s.party[d.index];
  if(guest?.name!=='趙雲')throw Error('坡下參戰名單與原隊不符，尚未退出戰場。');
  s.reserves.趙雲=guest;
  if(d.displaced){s.party[d.index]=s.reserves[d.displaced];delete s.reserves[d.displaced];}
  else s.party.splice(d.index,1);
  s.formation=d.formation;s.formationOrder=d.order;
  if(d.cells)s.formationCells=d.cells;else delete s.formationCells;
  if(d.support)s.support=d.support;
  if(d.spCarry){s.sp=Math.min(d.spCarry.max,s.sp+d.spCarry.held);s.spMax=d.spCarry.max;}
 }
 function beginChangbanRescue(runId,approved){return change(s=>{
  if(!window.ChangbanRescue?.matches(runId))throw Error('坡下找車場次尚未準備完成。');
  const plan=changbanPlan(s);
  if(plan.error)throw Error(plan.error);
  if(!approved||['active','index','displaced'].some(k=>approved[k]!==plan[k]))throw Error('編隊已變動，請重新確認上陣名單。');
  let borrow;
  if(!plan.active){
   const {index,displaced}=plan,unit=s.reserves.趙雲;
   borrow={index,displaced,formation:s.formation,order:[...s.formationOrder],cells:s.formationCells?[...s.formationCells]:null,support:s.support?{...s.support}:null};
   if(displaced){if(s.reserves[displaced])throw Error('原隊出現重複候補，請先確認編隊。');s.reserves[displaced]=s.party[index];}
   delete s.reserves.趙雲;s.party[index]=unit;
   if(!displaced){s.formationOrder=[...s.formationOrder,index];if(s.formationCells){const slot=[5,6,7,8,9,0,1,2,3,4,10,11,12,13,14].find(i=>!s.formationCells.includes(i));s.formationCells=[...s.formationCells,slot];}}
   for(const role of ['strategist','quartermaster'])if(s.support?.[role]==='趙雲')s.support[role]=null;
   if(borrow.support?.strategist==='趙雲'||borrow.support?.quartermaster==='趙雲'){
    const cap=Math.min(s.spMax,window.SwallowGrowth?.support(s).total??s.spMax);
    borrow.spCarry={max:s.spMax,held:Math.max(0,s.sp-cap)};s.spMax=cap;s.sp=Math.min(s.sp,cap);
   }
  }
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='長坂坡下';
  const fieldEffects=s.fieldEffects?structuredClone(s.fieldEffects):null;
  encounter(s,{name:'坡下找車',pool:'military',terrain:'plain',count:5},'長坂坡下','story');
  if(fieldEffects)s.fieldEffects=fieldEffects;
  const b=s.battle;b.changbanRescue={runId,borrow};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['坡口追兵','刀',15],['追騎槍兵','槍',15],['追騎弓兵','弓',14]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],officer('曹純','槍',16),guards[1],officer('張郃','槍',16),guards[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['趙雲上陣，擊退追兵，保住往坡下後隊的路。'];prepare(s);
 });}
 function beginChangshaNegotiation(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.ChangshaNegotiation?.matches(runId))throw Error('城外比兵場次尚未準備完成。');
  const name='黃忠',data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},level=19,a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
  s.scene='長沙城外';encounter(s,{name:'長沙城外比兵',pool:'military',terrain:'plain',count:1},'長沙城外','story');
  const b=s.battle;b.changshaNegotiation={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  b.enemies=[{name,boss:true,quality:'青',level,weapon:'弓',max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2}];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['與黃忠比兵，不攻城、不徵民糧；戰後另談。'];prepare(s);
 });}
 function beginSouthernValley(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.SouthernValley?.matches(runId))throw Error('零陵守糧場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='荊南河谷';encounter(s,{name:'零陵守糧處',pool:'military',terrain:'plain',count:5},'荊南河谷','story');
  const b=s.battle;b.southernValley={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['守糧刀兵','刀',15],['守糧槍兵','槍',15],['守糧弓兵','弓',14]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],officer('邢道榮','斧',17),guards[1],officer('劉度','劍',16),guards[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['解除零陵外扣糧守軍，讓兩地各自接續。'];prepare(s);
 });}
 function beginJiamengRelief(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.JiamengRelief?.matches(runId))throw Error('葭萌援糧場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='葭萌關道';encounter(s,{name:'葭萌迎援',pool:'military',terrain:'rock',count:5},'葭萌關道','story');
  const b=s.battle;b.jiamengRelief={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['關外刀兵','刀',16],['關外槍兵','槍',16],['關外弓兵','弓',15]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],officer('楊懷','槍',18),guards[1],officer('高沛','刀',17),guards[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['打通葭萌糧路，戰後再向糧民查清空滿車。'];prepare(s);
 });}
 function beginLuochengSignal(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.LuochengSignal?.matches(runId))throw Error('雒城伏兵場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='雒城山徑';encounter(s,{name:'雒城雁信',pool:'military',terrain:'rock',count:5},'雒城山徑','story');
  const b=s.battle;b.luochengSignal={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['山徑刀兵','刀',16],['山徑槍兵','槍',16],['山徑弓兵','弓',15]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],officer('張任','槍',19),guards[1],officer('劉璝','刀',18),guards[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['擊退山徑伏兵，戰後向軍醫查清前哨。'];prepare(s);
 });}
 function beginBajunParley(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.BajunParley?.matches(runId))throw Error('巴郡江岸場次尚未準備完成。');
  const name='嚴顏',level=19,quality='青',data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,quality,1),level);
  s.scene='巴郡江岸';encounter(s,{name:'巴郡釋嚴顏',pool:'military',terrain:'water',count:4},'巴郡江岸','story');
  const b=s.battle;b.bajunParley={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['護岸刀卒','刀',16],['護岸槍卒','槍',16],['護岸弓卒','弓',15]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],{name,boss:true,quality,level,weapon:'刀',max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2},guards[1],guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['交鋒只在巴郡江岸，不入城。戰後另行議定守兵去向。'];prepare(s);
  if(b.formation==='backwater'){b.formationActive=false;log(s,'軍吏留江營退路：僅本戰不啟用背水陣。');}
 });}
 function beginChengduSeal(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.ChengduSeal?.matches(runId))throw Error('成都南倉場次尚未準備完成。');
  const name='劉循',level=20,quality='青',data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,quality,1),level);
  s.scene='成都城郊';encounter(s,{name:'成都交印',pool:'military',terrain:'plain',count:5},'成都城郊','story');
  const b=s.battle;b.chengduSeal={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['南倉刀卒','刀',17],['南倉槍卒','槍',17],['府外刀卒','刀',16],['府外弓卒','弓',16]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],guards[1],{name,boss:true,quality,level,weapon:'槍',max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2},guards[2],guards[3]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['只擊退拒停戰的南倉守軍，不攻城、不把交印等同人員死傷。'];prepare(s);
 });}
 function beginYangpingFreight(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.YangpingFreight?.matches(runId))throw Error('陽平谷口場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const quality='青',abilities={...HERO_COMBAT_DATA[name].abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,quality,1),level);
   return {name,boss:true,quality,level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='漢中陽平谷口';encounter(s,{name:'陽平守糧',pool:'military',terrain:'rock',count:5},'漢中陽平谷口','story');
  const b=s.battle;b.yangpingFreight={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['谷口刀卒','刀',17],['谷口槍卒','槍',17],['谷口弓卒','弓',17]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('張郃','槍',20),guards[1],officer('徐晃','斧',20),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['擊退張郃、徐晃帶來的魏軍，守住陽平糧路；戰後仍須核車和燈號。'];prepare(s);
 });}
 function beginQishanExpedition(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.QishanExpedition?.matches(runId))throw Error('請先核完出師文書與前軍報號。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='祁山南口';encounter(s,{name:'出師與祁山',pool:'military',terrain:'rock',count:5},'祁山南口','story');
  const b=s.battle;b.qishanExpedition={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['山徑刀卒','刀',21],['山徑槍卒','槍',21],['山徑弓卒','弓',20]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('姜維','槍',25),guards[1],officer('曹真','刀',24),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['打通祁山前軍山徑。戰後另談姜維本人去留，不以戰鬥擊倒定生死。'];prepare(s);
 });}
 function beginJietingPlans(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.JietingPlans?.matches(runId))throw Error('本站軍情報號尚未確認。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='街亭石口';encounter(s,{name:'街亭兩策',pool:'military',terrain:"rock",count:5},'街亭石口','story');
  const b=s.battle;b.jietingPlans={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['山徑刀卒','刀',22],['山徑槍卒','槍',21],['山徑弓卒','弓',21]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('張郃','槍',25),guards[1],officer('曹真','刀',24),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['遵本次護路命令。普通戰勝不是戰報。'];prepare(s);
 });}
 function beginChencangReturn(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.ChencangReturn?.matches(runId))throw Error('本站軍情報號尚未確認。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='陳倉城外';encounter(s,{name:'陳倉回策',pool:'military',terrain:"plain",count:5},'陳倉城外','story');
  const b=s.battle;b.chencangReturn={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['城外刀卒','刀',22],['城外槍卒','槍',22],['城外弓卒','弓',21],['城外後衛','刀',21]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],guards[1],officer('郝昭','槍',25),guards[2],guards[3]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['只擊退城外追軍，不攻入城；戰後仍須完整收軍。'];prepare(s);
 });}
 function beginWuduRegisters(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.WuduRegisters?.matches(runId))throw Error('本站軍情報號尚未確認。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...({"郭淮":{"str":68,"int":81,"lead":88,"body":79,"agi":65,"charm":73}}[name]||data.abilities),name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='武都山道';encounter(s,{name:'武都陰平',pool:'military',terrain:"rock",count:5},'武都山道','story');
  const b=s.battle;b.wuduRegisters={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['山口刀卒','刀',22],['山口槍卒','槍',22],['山口弓卒','弓',22],['山口押隊','槍',21]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],guards[1],officer('郭淮','槍',26),guards[2],guards[3]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['守武都陰平連絡山道；戰後仍須各自核兩地冊。'];prepare(s);
 });}
 function beginUnificationBattle(stage,runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  const cfg=window.UnificationStory?.battles[stage];if(!cfg||!window.UnificationUI?.matches(stage,runId))throw Error('本次續篇交戰報號尚未確認。');
  const name=UnificationStory.scenes.find(v=>v.id===cfg.scene).name;
  s.scene=name;encounter(s,{name:cfg.label,pool:'military',terrain:cfg.terrain,count:5},name,'story');
  const b=s.battle;b.unification={stage,runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const abilities={name:cfg.commander,str:78,int:73,lead:84,body:82,agi:68,charm:65},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),cfg.level);
  const commander={name:cfg.commander,boss:true,quality:'青',level:cfg.level,weapon:cfg.terrain==='water'?'弓':'槍',max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  const guards=[['刀卒','刀'],['槍卒','槍'],['弓卒','弓'],['護衛','刀']].map(([n,w])=>({...troop('官兵',w,cfg.level-4),name:(cfg.terrain==='water'?'水軍':'守軍')+n}));
  b.enemies=[guards[0],guards[1],commander,guards[2],guards[3]];b.enemyFormation='line';b.enemyFormationActive=false;b.log=['本次交戰勝後仍須交簿；撤退、敗北保留已查線索。'];prepare(s);
 });}
 function beginWuzhangHandover(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.WuzhangHandover?.matches(runId))throw Error('本站軍情報號尚未確認。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...({"郭淮":{"str":68,"int":81,"lead":88,"body":79,"agi":65,"charm":73}}[name]||data.abilities),name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='五丈原・秋營';encounter(s,{name:'五丈原燈',pool:'military',terrain:"plain",count:5},'五丈原・秋營','story');
  const b=s.battle;b.wuzhangHandover={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['北線刀卒','刀',23],['北線槍卒','槍',22],['北線弓卒','弓',22]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('司馬懿','杖',27),guards[1],officer('郭淮','槍',26),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['守住整軍線；清點實際交班前，不算軍務已畢。'];prepare(s);
 });}
 function beginDingjunOrders(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.DingjunOrders?.matches(runId))throw Error('定軍山兩翼軍令尚未送齊。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='定軍山麓';encounter(s,{name:'定軍山令',pool:'military',terrain:'rock',count:5},'定軍山麓','story');
  const b=s.battle;b.dingjunOrders={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['山麓刀卒','刀',18],['山麓槍卒','槍',18],['山麓弓卒','弓',17]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('夏侯淵','弓',21),guards[1],officer('張郃','槍',20),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['按兩翼同令接戰。戰鬥擊倒不等於軍籍傷亡，戰後另查實報。'];prepare(s);
 });}
 function beginHanshuiCamp(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.HanshuiCamp?.matches(runId))throw Error('漢水蜀營前軍和屯糧尚未點清。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='漢水蜀營';encounter(s,{name:'漢水迴營',pool:'military',terrain:'water',count:5},'漢水蜀營','story');
  const b=s.battle;b.hanshuiCamp={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['北岸刀卒','刀',18],['北岸弓卒','弓',17]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('曹真','刀',20),officer('曹操','劍',21),officer('張郃','槍',20),guards[1]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['守住蜀營接道，不渡水追兵。'];prepare(s);
  if(b.formation==='backwater'){b.formationActive=false;log(s,'本場保留定軍山退路，不啟用背水陣。');}
 });}
 function beginLushuiTriage(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.LushuiTriage?.matches(runId))throw Error('瀘水採診場次尚未備妥。');
  const officer=(name,weapon,abilities)=>{
   const quality='青',level=23,profile={...abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(profile,quality,1),level);
   return {name,boss:true,quality,level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities:profile,combatVersion:2};
  };
  s.scene='瀘水渡口';encounter(s,{name:'瀘水採診',pool:'military',terrain:'water',count:5},'瀘水渡口','story');
  const b=s.battle;b.lushuiTriage={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['渡口刀卒','刀',19],['渡口槍卒','槍',20],['渡口弓卒','弓',19]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('董荼那','刀',{str:68,int:51,lead:66,body:81,agi:61,charm:64}),guards[1],officer('阿會喃','槍',{str:72,int:47,lead:62,body:78,agi:67,charm:60}),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['打通瀘水藥隊與嚮導的通路；戰後仍須點清病者和兩名識水道人。'];prepare(s);
  if(b.formation==='backwater'){b.formationActive=false;log(s,'此處保留岸上撤路：僅本戰不啟用背水陣。');}
 });}
 function beginNanzhongReunion(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.NanzhongReunion?.matches(runId))throw Error('山寨再會場次尚未備妥。');
  const officer=(name,weapon,abilities)=>{
   const quality='青',level=24,profile={...abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(profile,quality,1),level);
   return {name,boss:true,quality,level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities:profile,combatVersion:2};
  };
  s.scene='南中山寨';encounter(s,{name:'山寨再會',pool:'military',terrain:'forest',count:5},'南中山寨','story');
  const b=s.battle;b.nanzhongReunion={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['寨外刀卒','刀',19],['寨外槍卒','槍',20],['寨外弓卒','弓',19]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('祝融','弓',{str:82,int:66,lead:76,body:81,agi:91,charm:76}),guards[1],officer('孟獲','斧',{str:85,int:68,lead:84,body:94,agi:58,charm:84}),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['平息寨外交鋒。兩邊傷者須分開點接，不判投降或盟約。'];prepare(s);
 });}
 function beginSouthernAccord(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.SouthernAccord?.matches(runId))throw Error('七縱定盟場次尚未備妥。');
  const officer=(name,weapon,abilities)=>{
   const quality='青',level=25,profile={...abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(profile,quality,1),level);
   return {name,boss:true,quality,level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities:profile,combatVersion:2};
  };
  s.scene='南中山寨';encounter(s,{name:'七縱定盟',pool:'military',terrain:'forest',count:5},'南中山寨','story');
  const b=s.battle;b.southernAccord={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['藤甲刀卒','刀',21],['藤甲槍卒','槍',21]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('孟獲','斧',{str:85,int:68,lead:84,body:94,agi:58,charm:84}),officer('祝融','弓',{str:82,int:66,lead:76,body:81,agi:91,charm:76}),officer('兀突骨','斧',{str:84,int:39,lead:69,body:97,agi:43,charm:61}),guards[1]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['解除寨外藤甲守陣；只開議盟，民寨不參戰。'];prepare(s);
 });}
 function beginYilingRetreat(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.YilingRetreat?.matches(runId))throw Error('請先核實山林的撤離線。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='夷陵山林';encounter(s,{name:'夷陵退路',pool:'military',terrain:'forest',count:5},'夷陵山林','story');
  const b=s.battle;b.yilingRetreat={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['林外刀卒','刀',19],['林外弓卒','弓',18]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('韓當','弓',21),officer('陸遜','杖',22),officer('徐盛','刀',21),guards[1]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['只打通撤離線，護送隊仍須從坡路回撤清點。'];prepare(s);
 });}
 function beginMaichengRoutes(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.MaichengRoutes?.matches(runId))throw Error('麥城外場次尚未備妥。');
  const officer=(name,weapon,level)=>{
   const quality='青',abilities={...HERO_COMBAT_DATA[name].abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,quality,1),level);
   return {name,boss:true,quality,level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='麥城外・夜渡';encounter(s,{name:'麥城三路',pool:'military',terrain:'plain',count:5},'麥城外・夜渡','story');
  const b=s.battle;b.maichengRoutes={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['吳軍刀卒','刀',18],['吳軍槍卒','槍',19],['吳軍弓卒','弓',18]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  b.enemies=[guards[0],officer('潘璋','刀',22),guards[1],officer('丁奉','槍',22),guards[2]];
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['只擊退麥城外追兵。勝利後仍須逐人查證；戰鬥結果不能判定劇情生死。'];prepare(s);
 });}
 function beginXiangfanLetters(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.XiangfanLetters?.matches(runId))throw Error('請分開查清城防書和渡口書。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='襄樊外圍';encounter(s,{name:'襄樊軍報',pool:'military',terrain:'water',count:5},'襄樊外圍','story');
  const b=s.battle;b.xiangfanLetters={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['外圍刀卒','刀',18],['外圍弓卒','弓',18]].map(([n,w,l])=>({...troop('官兵',w,l),name:n}));
  const afterFlood=window.JingzhouClassic?.complete('flood')===true;
  b.enemies=afterFlood?[guards[0],officer('徐晃','斧',21),officer('曹仁','刀',21),{...troop('官兵','槍',20),name:'援軍槍卒'},guards[1]]:[guards[0],officer('于禁','槍',21),officer('曹仁','刀',21),officer('龐德','斧',20),guards[1]];
  if(afterFlood)b.xiangfanLetters.afterFlood=true;
  b.enemyFormation='line';b.enemyFormationActive=false;b.log=['只解援軍壓力，不入樊城；渡口回路要留待戰後另報。'];prepare(s);
  if(b.formation==='backwater'){b.formationActive=false;log(s,'本場保留漢水蜀營退路，不啟用背水陣。');}
 });}
 function beginRedCliffsEscort(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.RedCliffsEscort?.matches(runId))throw Error('赤壁岸上接應場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='赤壁水寨';encounter(s,{name:'赤壁應火',pool:'military',terrain:'plain',count:5},'赤壁水寨','story');
  const b=s.battle;b.redCliffsEscort={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['護船刀卒','刀',14],['護船弓卒','弓',14]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],officer('曹仁','刀',15),officer('曹操','劍',17),officer('張遼','槍',15),guards[1]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['守住岸上接應口，逼退護船隊，讓載傷者的船靠岸。'];prepare(s);
 });}
 function beginXinyeRetreat(runId){return change(s=>{
  if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將。');
  if(!window.XinyeRetreat?.matches(runId))throw Error('新野南道場次尚未準備完成。');
  const officer=(name,weapon,level)=>{
   const data=HERO_COMBAT_DATA[name],abilities={...data.abilities,name},a=HeroCombat.permanent(HeroCombat.calculate(abilities,'青',1),level);
   return {name,boss:true,quality:'青',level,weapon,max:a.hp,hp:a.hp,attack:a.physical,magicAttack:a.magic,def:a.def,mdef:a.mdef,support:a.support,rate:a.rate,speed:a.rate,abilities,combatVersion:2};
  };
  s.scene='新野南道';encounter(s,{name:'新野退路',pool:'military',terrain:'plain',count:5},'新野南道','story');
  const b=s.battle;b.xinyeRetreat={runId};b.returnPage='徐州劇情.html';b.noInstantDeath=true;
  const guards=[['前哨刀兵','刀',15],['前哨槍兵','槍',15],['前哨弓兵','弓',14]].map(([name,weapon,level])=>({...troop('官兵',weapon,level),name}));
  b.enemies=[guards[0],officer('曹仁','刀',16),guards[1],officer('李典','劍',15),guards[2]];
  b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['擊退北道試探，保持新野南路通行！'];prepare(s);
 });}
 function beginDong(runId){return change(s=>{if(!campaign||s.battle||s.journey||!canField(s))throw Error('請先結束戰鬥與行程，並確認有存活武將');const p=regionProfile(),q=p.storyEvents?.dongRelief||{};if(!p.storyEvents?.dongCoalition?.completed||!q.ordered||!q.briefed||q.won||!runId||q.pending?.runId!==runId)throw Error('接應先鋒軍情尚未準備完成');s.scene='陳留';s.world={...s.world,current:'陳留'};encounter(s,{name:'接應先鋒',pool:'military',terrain:'plain',count:5},'陳留','story');const b=s.battle;b.dong={runId};b.returnPage='討董會盟.html';b.noInstantDeath=true;b.enemies=[['董軍刀兵','刀',10,1,1],['董軍槍兵','槍',10,1,1],['董軍弓兵','弓',10,1,1],['董軍騎兵','槍',10,1.15,1.05],['追擊將領','槍',11,1.6,1.2]].map(([name,w,level,hp,atk])=>{const u=troop('官兵',w,level);u.name=name;u.hp=u.max=Math.round(u.max*hp);u.attack=Math.round(u.attack*atk);return u;});b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['守住接應口，擊退董軍追兵，讓傷者與後隊安全撤回！'];});}
 function beginQuyang(runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang||{},p=q.quyangPending;if(!q.quyangOrdered||!q.quyangScouted||q.quyangWon||p?.kind!=='quyang'||p.runId!==runId||p.stage!=='siege')throw Error('下曲陽軍情尚未準備完成');encounter(s,{name:'下曲陽討伐張寶',pool:'road',terrain:'plain',count:5},worldCurrent(s),'story');const b=s.battle;b.quyang={runId};b.returnPage='漢軍會師.html';b.cityDefense=true;b.noInstantDeath=true;b.commander=yellowMissionTeams.quyang.commander;b.enemies=yellowMissionSquad('quyang');for(const u of b.enemies)u.cityDefender=true;b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=['護住鄉民退路，擊退張寶與下曲陽守軍！'];});}
 function beginGuang(runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang||{},p=q.pending,stage=q.firstDefeat?'ambush':'assault';if(!q.ordered||!q.scouted||q.won||q.firstDefeat&&!q.ambushReady||p?.kind!=='guangzong'||p.runId!==runId||p.stage!==stage)throw Error('廣宗軍情尚未準備完成');encounter(s,{name:stage==='assault'?'廣宗十倍首攻':'廣宗黎明奇襲',pool:'road',terrain:'plain',count:5},worldCurrent(s),'story');const b=s.battle;b.guang={runId,stage};b.returnPage='漢軍會師.html';b.cityDefense=true;b.noInstantDeath=true;b.commander=yellowMissionTeams.guang.commander;b.enemies=yellowMissionSquad('guang');for(const u of b.enemies){u.cityDefender=true;if(stage==='assault'){u.hp*=10;u.max*=10;u.attack*=10;u.magicAttack*=10;}}b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=[stage==='assault'?'張梁守軍氣勢正盛，全體生命與攻擊為正常守軍十倍。':'黎明奇襲，擊退張梁並收復廣宗！'];});}
 function beginWan(runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.wancheng||{},p=q.pending;if(!(q.ordered||JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.hanCampaign?.completed)||q.won||!q.briefed&&!q.divided||p?.kind!=='wancheng'||p.runId!==runId||!['han','zhang'].includes(p.stage)||!['direct','letter','story'].includes(p.route)||p.stage==='zhang'&&!q.hanWon&&!(p.version===2&&p.route==='direct'))throw Error('宛城任務尚未準備完成');encounter(s,{name:'宛城討伐',pool:'road',terrain:'plain',count:5},worldCurrent(s),'story');const b=s.battle;b.wan={runId,route:p.route,stage:p.stage,version:p.version||1};b.returnPage='漢軍會師.html';b.cityDefense=true;b.noInstantDeath=true;const officer=name=>{const person=OFFICER_PROPOSAL.entries.find(p=>p.name===name);if(!person)throw Error('缺少武將資料：'+name);const level=7,stats=HeroCombat.permanent(HeroCombat.calculate(person,'青',1),level);return {name,quality:'青',level,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,int:person.int,weapon:'刀',boss:true};};b.enemies=p.stage==='han'?[...['刀','槍','弓','刀'].map(w=>troop('黃巾賊',w,7)),officer('韓忠')]:p.route==='story'?[troop('黃巾賊','刀',7),troop('黃巾賊','弓',7),...['鄧茂','程遠志','韓忠'].map(officer)]:['韓忠','鄧茂','程遠志','張曼成','馬元義'].map(officer);b.reinforcements=p.stage==='zhang'&&p.route!=='story'?[[officer('張寶')]]:[];for(const u of [...b.enemies,...b.reinforcements.flat()]){u.cityDefender=true;if(p.route==='direct'){u.hp*=10;u.max*=10;u.attack*=10;u.magicAttack*=10;}}b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=[p.stage==='han'?(p.route==='direct'?'十倍強攻：擊退韓忠，仍須迎戰張寶。':'韓忠率四名守兵迎戰；擊退後返回城門，依勸降書分流。'):p.route==='story'?'攻城戰：韓忠與先前出場的鄧茂、程遠志協同守城。':'十倍強攻：先擊退五將，再迎戰張寶。'];});}
 function beginHan(kind,runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.hanCampaign||{};if(!['relief','fire'].includes(kind)||!q.departed||!q[kind+'Briefed']||q[kind+'Won']||q.pending?.kind!==kind||q.pending?.runId!==runId)throw Error('漢軍會師任務尚未準備完成');s.scene=worldCurrent(s);encounter(s,{name:kind==='relief'?'廣宗接應':'長社解圍',pool:'road',terrain:kind==='relief'?'forest':'plain',count:5},worldCurrent(s),'story');const b=s.battle;b.han={kind,runId};b.returnPage='漢軍會師.html';b.log=[kind==='relief'?'守住接應口，護送鄉民與傷兵入營！':'擊退黃巾前隊，守住長社側翼！'];b.enemies=['刀','槍','弓','劍','刀'].map(w=>troop('黃巾賊',w,kind==='relief'?5:6));b.enemyFormation='line';b.enemyFormationActive=false;});}
 function beginYellow(kind,runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.yellowOpening||{};if(!['outpost','hq'].includes(kind)||!q.launched||!q[kind+'Briefed']||q[kind+'Won']||q.pending?.kind!==kind||q.pending?.runId!==runId)throw Error('黃巾前線任務尚未準備完成');s.scene='徐州';encounter(s,{name:kind==='outpost'?'官道解圍':'擊破程遠志',pool:'road',terrain:kind==='outpost'?'plain':'forest',count:5},'徐州','story');const b=s.battle;b.yellow={kind,runId};b.returnPage='黃巾前線.html';b.log=[kind==='outpost'?'擊退鄧茂，讓百姓平安通行！':'擊破程遠志主營！'];b.enemies=['刀','槍','弓','刀'].map(w=>troop('黃巾賊',w,kind==='outpost'?3:4));const name=kind==='outpost'?'鄧茂':'程遠志',level=kind==='outpost'?4:5,p=OFFICER_PROPOSAL.entries.find(p=>p.name===name),stats=HeroCombat.permanent(HeroCombat.calculate(p,'青',1),level);b.enemies.push({name,quality:'青',level,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,weapon:'刀'});b.enemyFormation=kind==='outpost'?'horizontal':'crane';b.enemyFormationActive=true;});}
 function beginGrain(kind,runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.grainRoute||{};if(!['rescue','camp'].includes(kind)||q.pending?.kind!==kind||q.pending?.runId!==runId||!story.canStart(kind,q))throw Error('糧道任務尚未準備完成');s.scene='徐州';encounter(s,{name:kind==='rescue'?'糧道救援':'黑風寨奪糧',pool:'mountain',terrain:'mountain',count:5},'徐州','story');s.battle.grain={kind,runId};s.battle.returnPage='徐州劇情.html';s.battle.log=[kind==='rescue'?'先救下護衛隊長！':'擊退鄧茂，保住糧車！'];if(kind==='camp'){const p=OFFICER_PROPOSAL.entries.find(p=>p.name==='鄧茂'),stats=HeroCombat.permanent(HeroCombat.calculate(p,'青',1),3);s.battle.enemies[4]={name:'鄧茂',quality:'青',level:3,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,weapon:'刀'};s.battle.enemyFormation='horizontal';s.battle.enemyFormationActive=true;}});}
 function beginYunlong(){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束目前戰鬥並確認有存活武將');const profile=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}');if(!window.VillageHiddenItems?.huatuoDone()||profile.storyEvents?.yunlongBanditsDefeated)throw Error('雲龍山攔路戰尚未解鎖或已完成');s.scene='徐州';encounter(s,{name:'雲龍山攔路戰',story:true,pool:'mountain',terrain:'mountain',count:3},'徐州','story');s.battle.yunlong=true;s.battle.returnPage='雲龍山場景預覽.html';s.battle.enemies=['刀','槍','弓'].map(w=>troop('山賊',w,4));s.battle.log=['攔路山賊現身，擊退山賊再探雲龍山。'];});}
 function beginVillage(kind){return change(s=>{if(!campaign)throw Error('請從三哥吞食劇情入口進入');if(s.battle)throw Error('請先結束目前戰鬥');if(!canField(s))throw Error('請先使用復活丹');const profile=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}'),storyState=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'{}'),flags=profile.storyEvents||{};if(!['sweep','defense','rescue'].includes(kind))throw Error('未知戰鬥');if(kind==='defense'&&(!(flags.peachOath||storyState.seen?.includes('oath'))||flags.villageDefense))throw Error('尚未到守村階段');if(kind==='rescue'&&(!flags.villageDefense||!storyState.seen?.includes('villageDefenseAfter')||flags.villageRescue))throw Error('尚未到救援階段');encounter(s,{name:'桃源村外',story:kind!=='sweep',pool:kind==='rescue'?'mountain':'road',terrain:kind==='rescue'?'mountain':kind==='sweep'?'forest':'plain',count:kind==='sweep'?undefined:5},'桃源村','sweep');s.battle.village=kind;if(kind==='defense')s.battle.enemies=['刀','槍','弓','刀','槍'].map(w=>troop('黃巾賊',w));});}
 function begin(practice=false){return change(s=>{if(s.battle&&!s.battle.outcome||!(practice?s.progress.rescueWon:story.canStart('rescue',s.progress)))throw Error('目前不能開始救援');if(!canField(s))throw Error('隊伍無法作戰，請先使用復活丹');if(s.fieldEffects)s.fieldEffects.poison=false;const id=crypto.randomUUID();if(!practice)s.progress.pending={kind:'rescue',runId:id};s.battle={id,practice:!!practice,round:1,turn:0,outcome:null,mode:'manual',formation:s.formation,enemyFormation:pick(Object.keys(formations).filter(id=>id!=='free')),log:['交戰開始。'],enemies:['賊兵甲','賊兵乙','賊兵丙','賊兵丁','賊首'].map((name,i)=>({name,max:170+(i===4?80:0),hp:170+(i===4?80:0),attack:15+i*3,speed:9+i}))};if(!practice)s.battle.enemies=['刀','槍','弓','劍','刀'].map(weapon=>troop('黃巾賊',weapon));prepare(s);});}
 function act(kind,id,index){return change(s=>{const b=s.battle;if(!b||b.outcome||b.mode!=='manual'||b.phase!=='planning')throw Error('目前無法下達指令');if(kind==='item'&&items[id]?.escape){if(!(available(s).items[id]>0))throw Error('道具已預留或不足');if(retreatBlocked(s))throw Error('本場劇情或背水陣禁止撤退');s.items[id]--;finish(s,'retreat');log(s,'使用護身煙，全隊成功撤退，未扣除生命。');return;}if(kind==='strategy'&&strategies[id]?.immediate){const d=strategies[id];if(!strategyUsable(s,id))throw Error('目前無法使用此計策');if(s.sp<d.cost)throw Error('計策值不足');s.sp-=d.cost;applyStrategy(s,{side:'ally',index:b.turn},id,b.turn);return;}if(kind==='strategy'&&strategyData(id)?.autoTarget)index=qingnangTarget(s);if(kind==='item'&&items[id]?.team)index=b.turn;const order={kind,id,index};validateOrder(s,order,b.turn);b.orders[b.turn]=order;advancePlanner(s);});}
 function useItem(id,index){return change(s=>{if(items[id]?.battleOnly)throw Error('此道具只能在戰鬥中使用');if(items[id]?.team){if(s.active||s.journey||campaign&&['sgk-swallow-taoyuan-dialogue-v1','sgk-swallow-xuzhou-story-v1'].some(k=>JSON.parse(localStorage.getItem(k)||'{}').active))throw Error('請先結束對話或移動');if(items[id].fieldOnly&&s.battle)throw Error('請先離開戰鬥再使用帳篷');}if(s.battle&&!s.battle.outcome)throw Error('請由戰鬥道具指令使用');applyItem(s,id,index);});}
 function autoChoice(s,v){if(v.side==='enemy'){const actor=s.battle.enemies[v.index],skill=martial()?.auto(s,actor);if(skill)return ['martial',skill.id,skill.index];const id=(actor.tactics||[]).find(id=>strategies[id]?.effect==='damage'&&(s.battle.enemySP||0)>=strategies[id].cost);if(campaign&&id&&!martial()?.silenced(s,actor))return ['strategy',id,randomTarget(s.party)];return ['attack',null,randomTarget(s.party)];}if(s.battle.mode==='auto'){
 const dead=s.party.findIndex(u=>u.hp<=0);if(dead>=0&&campaign&&strategyUsable(s,'revive')&&s.sp>=strategies.revive.cost)return ['strategy','revive',dead];if(dead>=0&&s.items.revivalPill>0)return ['item','revivalPill',dead];
 const skill=martial()?.auto(s,s.party[v.index]);if(skill)return ['martial',skill.id,skill.index];
 const qIndex=qingnangTarget(s);if(qIndex>=0&&s.party[qIndex].hp/s.party[qIndex].max<.6&&qingnangStatus(s,v.index).canCast)return ['strategy','qingnang',qIndex];
 const weak=s.party.map((u,i)=>({u,i})).filter(x=>x.u.hp>0&&x.u.hp/x.u.max<.6).sort((a,b)=>a.u.hp/a.u.max-b.u.hp/b.u.max)[0];
 if(campaign){const choices=Object.entries(strategies).filter(([id,d])=>strategyUsable(s,id)&&s.sp>=d.cost);if(weak){const heals=choices.filter(([,d])=>['heal','fullHeal'].includes(d.effect)).sort((a,b)=>a[1].cost-b[1].cost);const h=heals.find(([,d])=>(d.effect==='fullHeal'?weak.u.max:recoveryAmount(s.party[v.index],d))>=weak.u.max*.6-weak.u.hp)||heals.at(-1);if(h)return ['strategy',h[0],weak.i];}else{const attacks=choices.filter(([,d])=>d.effect==='damage').sort((a,b)=>(b[1].power*(b[1].all?s.battle.enemies.filter(u=>u.hp>0).length:1)/b[1].cost)-(a[1].power*(a[1].all?s.battle.enemies.filter(u=>u.hp>0).length:1)/a[1].cost));if(attacks.length)return ['strategy',attacks[0][0],randomTarget(s.battle.enemies)];}}
 if(weak){if(strategyAllowed(s,'heal')&&s.sp>=strategies.heal.cost)return ['strategy','heal',weak.i];for(const id of ['bronzePill','redHeartPill'])if(s.items[id]>0)return ['item',id,weak.i];}
 if(strategyAllowed(s,'fire')&&s.sp>=strategies.fire.cost)return ['strategy','fire',randomTarget(s.battle.enemies)];
 }return ['attack',null,randomTarget(s.battle.enemies)];}
 function setMode(mode){return change(s=>{const b=s.battle;if(!b||b.outcome||!['manual','charge','auto'].includes(mode))throw Error('目前無法切換作戰方式');if(b.phase==='executing'){if(mode!=='manual')throw Error('請先完成本回合');b.stopAfterRound=true;return;}b.mode=mode;if(mode!=='manual'){b.savedOrders={...b.orders};b.orders={};launch(s);}});}
 function cancelAutomatic(){return change(s=>{const b=s.battle;if(!b||b.outcome||b.mode==='manual')throw Error('目前沒有自動指令');b.remaining=b.queue.slice(b.cursor).filter(v=>(v.side==='ally'?s.party:b.enemies)[v.index].hp>0&&!(v.side==='ally'&&b.fallen.includes(v.index)));b.planners=b.remaining.filter(v=>v.side==='ally').map(v=>v.index).sort((a,b)=>a-b);b.orders={};for(const i of b.planners)if(b.savedOrders?.[i])b.orders[i]=b.savedOrders[i];delete b.savedOrders;b.mode='manual';delete b.stopAfterRound;b.planAt=0;b.turn=b.planners[0]??-1;b.phase=b.planners.length?'planning':'executing';if(!b.planners.length){b.queue=b.remaining;b.cursor=0;delete b.remaining;}});}
 function step(){return change(s=>{const b=s.battle;if(!b||b.outcome||b.phase!=='executing')return;checkEnd(s);if(b.outcome||b.phase!=='executing')return;
  while(b.cursor<b.queue.length){const v=b.queue[b.cursor],actor=(v.side==='ally'?s.party:b.enemies)[v.index];if(actor.hp<=0||v.side==='ally'&&b.fallen.includes(v.index)){b.cursor++;continue;}
   if(martial()?.blocked(s,actor)){log(s,actor.name+' 受到震懾，本次行動取消。');b.cursor++;if(b.cursor>=b.queue.length)endRound(s);return;}
   if(tacticStatus(s,actor,'doubt')||tacticStatus(s,actor,'bind')){if(b.statuses.doubt)delete b.statuses.doubt[tacticKey(s,actor)];log(s,actor.name+' 陷入疑心，本次行動失敗。');b.cursor++;if(b.cursor>=b.queue.length)endRound(s);return;}if(tacticStatus(s,actor,'confuse')||martial()?.confused(s,actor)){if(b.statuses?.confuse)delete b.statuses.confuse[tacticKey(s,actor)];const team=v.side==='ally'?s.party:b.enemies,others=team.map((u,i)=>i).filter(i=>i!==v.index&&team[i].hp>0);if(others.length)perform(s,v,'attack',null,others[Math.floor(Math.random()*others.length)],v.side);else{log(s,actor.name+' 陷入離間，沒有同隊目標，行動失敗。');b.cursor++;}if(!b.outcome&&b.phase==='executing'&&b.cursor>=b.queue.length)endRound(s);return;}b.turn=v.side==='ally'?v.index:-1;let order=v.side==='ally'&&b.mode==='manual'?b.orders[v.index]:v.autoSkill||null;
   if(!order){if(v.side==='ally'&&b.mode==='manual'){b.cursor++;continue;}const [kind,id,index]=autoChoice(s,v);order={kind,id,index};}
   else order={...order};
   if(order.kind==='martial'){const d=martial()?.skill(s,actor,order.id),pool=d?.side==='ally'?(v.side==='ally'?s.party:b.enemies):(v.side==='ally'?b.enemies:s.party);if(d?.side==='enemy'&&(!pool[order.index]||pool[order.index].hp<=0))order.index=randomTarget(pool);if(d&&martial().can(s,actor,order.id,order.index))perform(s,v,'martial',order.id,order.index);else{log(s,actor.name+' 武技目標或怒氣已改變，取消且不扣怒。');b.cursor++;}if(!b.outcome&&b.cursor>=b.queue.length)endRound(s);return;}
   const offensive=order.kind==='attack'||order.kind==='strategy'&&strategies[order.id]?.side==='enemy';
   if(offensive){const targets=v.side==='ally'?b.enemies:s.party;if(!targets[order.index]||targets[order.index].hp<=0)order.index=randomTarget(targets);}
   // A planned heal/revival may become invalid after faster units act. Skip without payment.
   const d=strategyData(order.id);if(order.kind==='strategy'&&v.side==='ally'&&d?.autoTarget)order.index=qingnangTarget(s);const target=order.kind==='item'?s.party[order.index]:order.kind==='strategy'?(v.side==='ally'?(d.side==='ally'?s.party:b.enemies):(d.side==='ally'?b.enemies:s.party))[order.index]:null;
   const unusable=order.kind==='strategy'?martial()?.silenced(s,actor)||!canTargetStrategy(s,order.id,target)||(v.side==='ally'&&!strategyUsable(s,order.id,v.index)):order.kind==='item'&&!canUseItem(s,order.id,order.index,true);
   const groupFull=order.kind==='strategy'&&strategies[order.id]?.effect==='heal'&&strategies[order.id].all&&!s.party.some(u=>u.hp>0&&u.hp<u.max);
   const depleted=order.kind==='strategy'&&(v.side==='ally'?s.sp:(b.enemySP||0))<(d?.cost??Infinity)||order.kind==='item'&&!(s.items[order.id]>0);
   if(unusable||depleted||groupFull){log(s,actor.name+' 的預定目標或資源已改變，取消本次行動。');b.cursor++;}
   else perform(s,v,order.kind,order.id,order.index);
   if(!b.outcome&&b.cursor>=b.queue.length)endRound(s);return;
  }endRound(s);
 });}

 function canContinueSweep(s=read()){const b=s.battle;return !!b&&b.kind==='sweep'&&(!b.village||b.village==='sweep')&&b.outcome==='victory'&&canField(s);}
 function continueSweep(){return change(s=>{if(!canContinueSweep(s))throw Error('目前無法繼續掃蕩');const b=s.battle,place=b.village?'桃源村':b.journey.from,pool=b.enemyPool||sweepAreas[place]||(b.terrain==='mountain'?'mountain':b.terrain==='water'?'coast':'road'),village=b.village,returnPage=b.returnPage;s.scene=place;encounter(s,{name:b.journey.route,pool,terrain:b.terrain},place,'sweep');if(village)s.battle.village=village;if(returnPage)s.battle.returnPage=returnPage;});}
 function returnFromBattle(){return change(s=>{if(!s.battle?.outcome)throw Error('戰鬥尚未結束');const b=s.battle;if(campaign&&window.EncounterRules?.pending(regionProfile(),b.id).length)throw Error('請先選擇是否結交');restoreSubstitutes(s);restoreChangban(s,b);restoreFivePasses(s,b);if(b.mineTrip)s.mineArrival={id:b.id,from:b.mineTrip.from,to:b.outcome==='victory'?b.mineTrip.to:b.mineTrip.from};if(b.worldTrip)s.world={...s.world,current:b.outcome==='victory'?b.worldTrip.to:b.worldTrip.from};s.scene=['encounter','sweep'].includes(b.kind)?(b.outcome==='victory'?b.journey.to:b.journey.from):'糧道谷關';if(b.yunlong)s.scene='徐州';if(b.dong||b.dongSishui||b.dongHulao)s.scene='陳留';if(b.fivePasses){const d=FivePassesData.battles[b.fivePasses.stage];s.scene=FivePassesData.name(b.outcome==='victory'?d.scene:d.retreat);}if(b.bowangClassic)s.scene=b.outcome==='victory'?'博望坡':'新野鄉路';if(b.beihaiRescue)s.scene=b.outcome==='victory'?'北海南門外':'平原驛道';if(b.whiteWolf)s.scene=b.outcome==='victory'?'白狼坡':'北平軍營';if(b.sishuiEvac)s.scene=b.outcome==='victory'?'泗水渡口':'徐州北門';if(b.xiapiGate)s.scene=b.outcome==='victory'?'下邳水門':'下邳城外';if(b.xuzhouSplit)s.scene=b.outcome==='victory'?'徐州外驛':'徐州方向驛道';if(b.guchengDrums)s.scene=b.outcome==='victory'?'古城西門外':'古城驛道';if(b.xinyeRetreat)s.scene=b.outcome==='victory'?'新野南道':'新野鄉路';if(b.changbanRescue)s.scene=b.outcome==='victory'?'長坂坡下':'樊城南門外';if(b.redCliffsEscort)s.scene=b.outcome==='victory'?'赤壁水寨':'柴桑江營';if(b.southernValley)s.scene=b.outcome==='victory'?'荊南河谷':'江陵南渡';if(b.changshaNegotiation)s.scene=b.outcome==='victory'?'長沙城外':'荊南河谷';if(b.jiamengRelief)s.scene=b.outcome==='victory'?'葭萌關道':'涪城會館';if(b.lushuiTriage)s.scene=b.outcome==='victory'?'瀘水渡口':'成都尚書臺';if(b.nanzhongReunion)s.scene=b.outcome==='victory'?'南中山寨':'南中舊驛';if(b.southernAccord)s.scene=b.outcome==='victory'?'南中山寨':'南中舊驛';if(b.yilingRetreat)s.scene=b.outcome==='victory'?'夷陵山林':'閬中東征營';if(b.maichengRoutes)s.scene=b.outcome==='victory'?'麥城外・夜渡':'江口荒渡';if(b.xiangfanLetters)s.scene=b.outcome==='victory'?'襄樊外圍':'漢水蜀營';if(b.hanshuiCamp)s.scene=b.outcome==='victory'?'漢水蜀營':'定軍山麓';if(b.qishanExpedition)s.scene=b.outcome==='victory'?'祁山南口':'南中山寨';if(b.jietingPlans)s.scene=b.outcome==='victory'?"街亭石口":"祁山南口";if(b.chencangReturn)s.scene=b.outcome==='victory'?"陳倉城外":"街亭石口";if(b.wuduRegisters)s.scene=b.outcome==='victory'?"武都山道":"陳倉城外";if(b.unification){const d=UnificationStory.battles[b.unification.stage];s.scene=UnificationStory.scenes.find(v=>v.id===(b.outcome==='victory'?d.scene:d.retreat)).name;}if(b.wuzhangHandover)s.scene=b.outcome==='victory'?"五丈原・秋營":"武都山道";if(b.dingjunOrders)s.scene=b.outcome==='victory'?'定軍山麓':'漢中陽平谷口';if(b.yangpingFreight)s.scene=b.outcome==='victory'?'漢中陽平谷口':'成都城郊';if(b.chengduSeal)s.scene=b.outcome==='victory'?'成都城郊':'雒城軍帳';if(b.bajunParley)s.scene=b.outcome==='victory'?'巴郡江岸':'巴郡江營';if(b.luochengSignal)s.scene=b.outcome==='victory'?'雒城山徑':'葭萌關道';if(b.kind==='encounter'&&b.outcome==='victory'&&!b.village&&!b.mineTrip)resupply(s);s.battle=null;});}
 function showRescue(){return change(s=>{if(s.progress.rescueWon&&!s.progress.rescueShown)advance(s,'rescueShown');});}
 function retreat(){return change(s=>{if(!s.battle||s.battle.outcome)throw Error('目前沒有進行中的戰鬥');if(retreatBlocked(s))throw Error('本場劇情或背水陣禁止撤退');finish(s,'retreat');});}
 function rest(){return change(s=>{if(s.scene!=='客棧'||s.battle&&!s.battle.outcome)throw Error('請先回客棧休息');if(!s.party.some(u=>u.hp>0))throw Error('全隊已死亡，請先使用復活丹');if(s.coins<20)throw Error('住宿需要20金幣');if(s.party.every(u=>u.hp<=0||u.hp===u.max)&&s.sp===s.spMax)throw Error('存活武將已恢復健康');s.coins-=20;for(const u of s.party)if(u.hp>0)u.hp=u.max;s.sp=s.spMax;});}
 return {yellowMissionTeams,storyFormationRules,enemyPlacement,enemySlot,canUseItem,supplyUnits,jiamengSupplyQuote,chaisangSupplyQuote:()=>{const {roster,...quote}=chaisangSupplyQuote();return quote;},useChaisangSupply,mineRestQuote,useMineRestSupply,beginMineMove,ackMineArrival,log,tacticStatus,martialList:(s,u)=>martial()?.list(s,u)||[],martialSkill:(s,u,id)=>martial()?.skill(s,u,id),martialCan:(s,u,id,index)=>martial()?.can(s,u,id,index)||false,equipmentStrategies,strategyData,qingnangDescription,qingnangStatus,castQingnang,regionalCoins,regionalReward,regionalCoinAnchors,experienceScale,regionBlocks,regionEnemyLabel,regionLevels,regionEncounter,sweepGoldRates,useFieldRecovery,criticalChance,retreatBlocked,campaign,terrains,terrainFor,terrainBonus,formationModifiers,supportAvailable,battleReward,enemyFormationFor,canContinueSweep,continueSweep,actionSpeed,strategyReference,interferenceFailureChance,cityFailureChance,worldNetwork,worldCurrent,markReturn,useFieldStrategy,beginWorldMove,cancelWorldMove,finishWorldMove,fieldPoisonDamage,strategyUsable,canTargetStrategy,strategyAllowed,travelSupply,beginDong,beginDongSishui,beginDongHulao,beginFivePasses,restFivePasses,beginBowangClassic,beginBeihaiRescue,beginWhiteWolf,beginSishuiEvac,beginXiapiGate,beginXuzhouSplit,beginGuchengDrums,beginXinyeRetreat,beginRedCliffsEscort,beginSouthernValley,beginChangshaNegotiation,beginJiamengRelief,beginLuochengSignal,beginBajunParley,beginChengduSeal,beginYangpingFreight,beginQishanExpedition,beginJietingPlans,beginChencangReturn,beginWuduRegisters,beginWuzhangHandover,beginUnificationBattle,beginDingjunOrders,beginHanshuiCamp,beginXiangfanLetters,beginMaichengRoutes,beginYilingRetreat,beginSouthernAccord,beginNanzhongReunion,beginLushuiTriage,beginChangbanRescue,changbanPlan,beginLords,beginQuyang,beginGuang,beginWan,beginHan,beginYellow,beginGrain,beginVillage,beginYunlong,demo232,key,basicTroops,troopAbilities,troopLevels,sweep,formations,strategies,items,read,talk,next,go,begin,act,available,previous,nextPlanner,executeRound,attack:index=>act('attack',null,index),setMode,cancelAutomatic,step,setFormation,useItem,retreat,returnFromBattle,showRescue,rest};
})();
