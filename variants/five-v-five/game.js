'use strict';
window.FiveVFiveGame=(()=>{
 const demo232=typeof location!=='undefined'&&new URLSearchParams(location.search).get('formation')==='232';
 const campaign=!!window.SWALLOW_CAMPAIGN;
 const key=campaign?'sgk-swallow-party-v1':demo232?'sgk-seven-232-preview-v1':'sgk-five-v-five-preview-v1',story=SharedGrainStory;
 const formations={front3:{name:'前三後二',rows:[0,1,0,1,0],columns:[1,2,3,4,5]},front2:{name:'前二後三',rows:[1,0,1,0,1],columns:[1,2,3,4,5]},wedge:{name:'錐形陣',rows:[0,1,1,2,2],columns:[3,2,4,1,5]}};
 if(campaign)formations.free={name:'自由擺設',rows:[0,1,0,1,0],columns:[1,2,3,4,5]};
 if(campaign)formations.line={name:'無陣型',rows:[1,1,1,1,1],columns:[1,2,3,4,5]};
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
   ['revive','招魂計',16,'ally',90,36,'revive',0,false,'恢復'],
   ['rebel','離反計',11,'enemy',92,39,'confuse',0,true,'妨害']
  );
  const specialText={fullHeal:'單體存活武將恢復全滿',fireguard:'火攻減傷50%，含本回合共2回合',waterguard:'水攻減傷50%，含本回合共2回合',haste:'下回合行動速度×1.5；不重排本回合',ambush:'物理攻擊合計×1.7，經物防減免',confuse:'基本65%成功率，下次普攻同隊；至下回合末失效；成功額外扣生命＝施放者輔助力×30%（不計雙防，可致死）',assassinate:'基本35%成功率擊倒一般兵；敵將與首領無效',immune:'免疫本回合剩餘物理傷害',spellimmune:'免疫本回合剩餘敵方計策',escape:'撤出可撤退戰鬥；劇情禁止撤退時不可用',expose:'物防降低30%，含本回合共2回合',reflect:'反彈一次火、水、石傷害；至下回合末失效',mind:'消減敵軍4點計策值（有值時才可選）',bind:'50%～85%機率，本回合及下回合無法行動',trap:'造成目標生命上限15%傷害，上限為施放者謀攻×3',revive:'復活一名死亡武將，恢復25%生命；本回合不補行動'};
  for(const [id,name,cost,side,intelligence,level,effect,power,all,category]of rows){const detail=specialText[effect]||(effect==='damage'?'謀攻×'+power:effect==='heal'?'謀攻×'+power+'＋輔助力×30%':effect==='guard'?'物理減傷30%，含本回合共2回合':effect==='ward'?'計策減傷30%，含本回合共2回合':effect==='boost'?'普攻傷害+50%，含本回合共2回合':effect==='doubt'?'50%～85%機率使下次行動失敗；至下回合末失效':'解除我方妨害與敵方增益');strategies[id]={name,cost,side,intelligence,level,effect,power,all,category,description:category+'・'+(all?'全體':'單體')+'・'+detail+(category==='水攻'?'；水域增傷25%':category==='落石'?'；山地增傷25%':'')};}
  for(const id of ['bloodroad','retreat']){strategies[id].immediate=true;strategies[id].description=id==='bloodroad'?'特殊・我方上陣武將各扣最大生命10%後撤出可撤退戰鬥，扣至零或以下則死亡；劇情禁止撤退時不可用':'特殊・無損傷撤出可撤退戰鬥；劇情禁止撤退時不可用';}
  strategies.dispel.all=true;strategies.dispel.description='雙方全體・解除我方妨害與敵方增益';
  Object.assign(strategies,{
   city:{name:'城內計',category:'妨害',side:'enemy',effect:'city',cost:5,intelligence:70,level:6,description:'城池守軍：成功扣最大生命5%，雙防降低15%至本回合末；失敗率30%，施放武將每低1點智力增加3個百分點，最高90%'},
   return:{name:'歸還計',category:'行旅',side:'ally',effect:'return',fieldOnly:true,cost:8,intelligence:65,level:1,description:'非戰鬥：免費記錄目前地點，三格可替換；傳送至記錄地點消耗8點'},
   poison:{name:'殺毒計',category:'輔助',side:'ally',effect:'poisonWard',field:true,cost:4,intelligence:70,level:7,description:'戰鬥單體：本回合及下回合免疫毒傷；非戰鬥：全隊免疫毒氣至下一場戰鬥'},
   shrink:{name:'縮地計',category:'行旅',side:'ally',effect:'shrink',fieldOnly:true,cost:6,intelligence:75,level:14,description:'非戰鬥：接下來3次大地圖移動等待時間減少50%'},
   smoke:{name:'煙遁計',category:'行旅',side:'ally',effect:'smoke',fieldOnly:true,cost:8,intelligence:78,level:18,description:'非戰鬥：接下來3次大地圖移動免遇敵'},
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
 function formationSide(s,u){return s.party.includes(u)?'ally':'enemy';}
 function formationId(s,side){const b=s.battle;if(!campaign||!b||!(side==='ally'?b.formationActive:b.enemyFormationActive))return null;return side==='ally'?b.formation:b.enemyFormation;}
 function formationModifiers(s,u){const side=formationSide(s,u),id=formationId(s,side),b=s.battle,index=(side==='ally'?s.party:b.enemies).indexOf(u),slot=side==='ally'?(b.formationOrder||s.party.map((_,i)=>i)).indexOf(index):index,f=formations[id],row=side==='ally'&&b.formationCells?Math.floor(b.formationCells[index]/5):f?.rows[slot],m={attack:1,physical:1,magic:1,spell:1,speed:1,evasion:0,critical:0,reflect:0};
 if(id==='crane'){m.attack=row===0?1.25:1.1;m.physical=1.1;}if(id==='charge'){m.attack=row===0?1.15:1;m.physical=.85;m.speed=.75;}if(id==='horse')m.speed=1.25;if(id==='fish'){m.attack=row===0?1.1:.7;m.magic=.85;}if(id==='wedge'){m.attack=row===0?1.3:row===2?.7:1;m.physical=row===0?1.15:row===2?.8:1;}if(id==='horizontal'){m.attack=1.15;m.speed=1.1;m.physical=1.15;}if(id==='backwater'){m.attack=1.3;m.critical=.1;m.physical=1.25;}if(id==='quiet'){m.physical=.8;m.evasion=.15;}if(id==='circle'){m.physical=.9;m.magic=.9;m.speed=.9;}if(id==='moon'){m.spell=1.15;m.physical=1.1;}if(id==='goose'){m.magic=.8;m.speed=1.1;m.attack=.9;}if(id==='bagua'){const gate=b.formationGates?.[side]||{life:0,death:4};if(index!==gate.life)m.physical=.3;if(index===gate.death)m.reflect=.3;}return m;}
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
 function strategyUsable(s,id){const d=strategies[id];return strategyAllowed(s,id)&&!d.fieldOnly&&!(d.effect==='escape'&&retreatBlocked(s))&&!(d.category==='恢復'&&formationId(s,'ally')==='quiet')&&!(d.effect==='mind'&&!(s.battle?.enemySP>0));}
 function canTargetStrategy(s,id,u){const d=strategies[id];if(!u||!d||d.planned)return false;if(d.effect==='city'&&!(s.battle?.cityDefense||u.cityDefender))return false;if(d.fieldOnly)return false;if(d.effect==='revive')return u.hp<=0;if(u.hp<=0)return false;if((d.effect==='heal'||d.effect==='fullHeal'||id==='heal')&&!d.all)return u.hp<u.max;if(d.effect==='assassinate')return !!(u.troop||basicTroops[u.name])&&!u.boss&&!u.noInstantDeath&&!s.battle?.noInstantDeath;return true;}
 function intelligence(u){return u?.abilities?.int??u?.intelligence??window.HERO_COMBAT_DATA?.[u?.name]?.abilities?.int??troopAbilities[u?.troop||u?.name]?.[1]??50;}
 function interferenceFailureChance(actor,target,id){const effect=strategies[id]?.effect,base=['city','breakformation'].includes(effect)?.3:effect==='assassinate'?.65:['doubt','bind','confuse'].includes(effect)?.35:0;return Math.min(.9,base+Math.max(0,intelligence(target)-intelligence(actor))*.03);}
 function cityFailureChance(actor,target){return interferenceFailureChance(actor,target,'city');}
 function physicalDamage(s,actor,target,multiplier=1){if(tacticStatus(s,target,'immune'))return 0;const def=(target.def||0)*(tacticStatus(s,target,'expose')?.7:1)*(tacticStatus(s,target,'cityRiot')?.85:1);return Math.max(1,Math.round(actor.attack*multiplier*150/(150+def)*(tacticStatus(s,actor,'boost')?1.5:1)*(tacticStatus(s,target,'guard')?.7:1)));}
 function recoveryAmount(actor,d){return Math.max(0,Math.round((actor.magicAttack??actor.attack??0)*d.power+(actor.support??0)*.3));}
 function applyStrategy(s,v,id,index){const b=s.battle,d=strategies[id],actor=(v.side==='ally'?s.party:b.enemies)[v.index],own=v.side==='ally'?s.party:b.enemies,opponents=v.side==='ally'?b.enemies:s.party,targets=d.all?(d.side==='enemy'?opponents:own).filter(u=>u.hp>0):[(d.side==='enemy'?opponents:own)[index]];
  if(d.effect==='escape'){if(retreatBlocked(s))throw Error('本場劇情或背水陣禁止撤退');if(id==='bloodroad')for(const u of own){if(u.hp<=0)continue;const loss=Math.ceil(u.max*.1);u.hp=Math.max(0,u.hp-loss);log(s,u.name+' 突圍損失'+loss+'生命'+(u.hp===0?'，死亡':'')+'。');}finish(s,'retreat');log(s,actor.name+' 使用'+d.name+'，全隊撤退。');return;}
  const interferenceTarget=d.category==='妨害'&&d.all?opponents.filter(u=>u.hp>0).reduce((best,u)=>!best||intelligence(u)>intelligence(best)?u:best,null):null;
  for(const u of targets){let amount;
   if(d.side==='enemy'&&tacticStatus(s,u,'spellimmune')){log(s,u.name+' 的策免擋下'+d.name+'。');continue;}
   if(d.category==='妨害'&&Math.random()<interferenceFailureChance(actor,interferenceTarget||u,id)){log(s,actor.name+' 使用'+d.name+' → '+u.name+'（失敗）');continue;}
   if(d.effect==='damage'){const terrain=terrainBonus(s,d.category);amount=Math.max(1,Math.round((actor.magicAttack||actor.attack)*d.power*150/(150+(u.mdef||0)*(tacticStatus(s,u,'cityRiot')?.85:1))*terrain*formationModifiers(s,actor).spell*formationModifiers(s,u).magic*(tacticStatus(s,u,'ward')?.7:1)*(d.category==='火攻'&&tacticStatus(s,u,'fireguard')?.5:1)*(d.category==='水攻'&&tacticStatus(s,u,'waterguard')?.5:1)));if(tacticStatus(s,u,'reflect')){delete b.statuses.reflect[tacticKey(s,u)];actor.hp=Math.max(0,actor.hp-amount);log(s,u.name+' 反彈'+d.name+'，'+actor.name+'受到'+amount+'傷害。');}else u.hp=Math.max(0,u.hp-amount);}
   else if(d.effect==='city'){const damage=Math.ceil(u.max*.05);u.hp=Math.max(0,u.hp-damage);setTacticStatus(s,u,'cityRiot',b.round);amount='守軍叛變，生命減少'+damage+'，雙防降低15%至本回合末';}
   else if(d.effect==='breakformation'){b.enemyFormation='line';b.enemyFormationActive=false;b.enemyFormationDisabled=true;b.enemyFormationBonus={};amount='敵軍陣型解除，改為無陣型';}
   else if(d.effect==='heal'||d.effect==='fullHeal'){amount=d.effect==='fullHeal'?u.max-u.hp:Math.min(u.max-u.hp,recoveryAmount(actor,d));u.hp+=amount;}
   else if(d.effect==='revive'){u.hp=Math.max(1,Math.ceil(u.max*.25));amount='復活，恢復'+u.hp+'生命';}
   else if(d.effect==='dispel'){const key=tacticKey(s,u);for(const type of harmfulStatuses)if(b.statuses?.[type])delete b.statuses[type][key];amount='解除妨害';}
   else if(['doubt','bind','confuse','assassinate'].includes(d.effect)){if(d.effect==='assassinate')u.hp=0;else setTacticStatus(s,u,d.effect,b.round+1);amount='成功';if(d.effect==='confuse'){const loss=Math.max(0,Math.round((actor.support??0)*.3));u.hp=Math.max(0,u.hp-loss);amount+='，額外損失'+loss+'生命';}}
   else if(d.effect==='ambush'){amount=physicalDamage(s,actor,u,1.7);u.hp=Math.max(0,u.hp-amount);}
   else if(d.effect==='trap'){amount=Math.max(1,Math.floor(Math.min(u.max*.15,(actor.magicAttack||actor.attack)*3)));u.hp=Math.max(0,u.hp-amount);}
   else if(d.effect==='mind'){const key=v.side==='ally'?'enemySP':'sp',pool=v.side==='ally'?b:s;amount=Math.min(4,pool[key]||0);pool[key]=Math.max(0,(pool[key]||0)-amount);amount='計策值減少'+amount;}
   else if(d.effect==='escape'){finish(s,'retreat');amount='成功撤退';}
   else{const until=b.round+(['immune','spellimmune'].includes(d.effect)?0:1);setTacticStatus(s,u,d.effect,until);amount='生效至第'+until+'回合末';}
   log(s,actor.name+' 使用'+d.name+' → '+u.name+'（'+amount+'）');checkFormationBreak(s);
  }
  if(d.effect==='dispel')for(const u of opponents)for(const type of Object.keys(b.statuses||{}))if(!harmfulStatuses.includes(type))delete b.statuses[type][tacticKey(s,u)];
 }
 const items={antidotePowder:{name:'解毒散',cure:true},redHeartPill:{name:'赤心丹',heal:40},bronzePill:{name:'銅仙丹',heal:75},revivalPill:{name:'復活丹',revive:true}};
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
 const sweepAreas={'徐州':'road','長社':'road','廣宗':'road','宛城':'road','徐州驗證區':'road','糧道谷關':'road','盜糧匪寨':'mountain'};
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 // Fixed regional levels and troop attributes; never scale enemies to the player's party.
 const troopAbilities={黃巾賊:[52,30,42,58,45,30],義賊:[49,42,45,52,60,45],土匪:[62,24,35,66,36,22],士兵:[54,35,58,60,45,35],官兵:[58,40,65,63,44,38],山賊:[58,25,36,62,50,25],海盜:[61,35,43,61,56,30],流民:[40,28,25,45,42,25],馬賊:[56,28,42,55,70,25],盜賊:[48,40,32,48,65,28]};
 const troopLevels={road:1,mountain:3,military:4,coast:5};
 function troop(name,weapon,level=1){const d=basicTroops[name],held=weapon||pick(d.weapons);if(campaign){const [str,int,lead,body,agi,charm]=troopAbilities[name],stats=HeroCombat.permanent(HeroCombat.calculate({str,int,lead,body,agi,charm},'青',1),level);return {name,troop:name,quality:'青',weapon:held,level,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,combatVersion:2};}const hp=d.hp+Math.floor(Math.random()*3)*10;return {name,troop:name,quality:'白',weapon:held,max:hp,hp,attack:d.attack,speed:d.speed};}
 function troopTeam(pool,count=campaign?1+Math.floor(Math.random()*5):5){return Array.from({length:count},()=>troop(pick(troopPools[pool]),null,troopLevels[pool]));}
 const travelRoutes=[{places:['徐州驗證區','糧道谷關'],name:'徐州糧道',chance:.3,pool:'road'},{places:['糧道谷關','盜糧匪寨'],name:'黑風寨山道',chance:.3,pool:'mountain'}];
 function enemyFormationFor(enemies){return campaign&&!enemies.some(u=>!u.troop&&!basicTroops[u.name])?'line':pick(Object.keys(formations).filter(id=>id!=='free'&&!formations[id].legacy));}
 function encounter(s,route,to,kind='encounter'){restoreSubstitutes(s);if(s.fieldEffects)s.fieldEffects.poison=false;
  s.battle={id:crypto.randomUUID(),kind,enemyPool:route.pool,terrain:terrainFor(route),journey:{from:s.scene,to,route:route.name},round:1,turn:0,outcome:null,mode:'manual',formation:s.formation,formationOrder:[...s.formationOrder],enemyFormation:null,log:[kind==='sweep'?'出城掃蕩賊寇！':route.name+'途中遭遇賊寇！'],enemies:troopTeam(route.pool,route.count)};s.battle.enemyFormation=enemyFormationFor(s.battle.enemies);if(s.battle.enemyFormation==='backwater'&&!terrains[s.battle.terrain]?.water)s.battle.enemyFormation='line';prepare(s);s.active=null;
 }
 function sweep(){return change(s=>{if(s.battle||s.active)throw Error('請先結束目前戰鬥或對話');const pool=sweepAreas[s.scene];if(!pool)throw Error('請從城鎮或野外出口掃蕩');if(!canField(s))throw Error('隊伍無法作戰，請先使用復活丹');encounter(s,{name:s.scene+'附近',pool},s.scene,'sweep');});}
 function go(scene){return change(s=>{if(s.battle)throw Error('請先離開戰鬥結算');if(s.active)throw Error('請先完成對話');const route=travelRoutes.find(r=>r.places.includes(s.scene)&&r.places.includes(scene)&&s.scene!==scene);if(route){if(!canField(s))throw Error('隊伍無法趕路，請先使用復活丹');if(Math.random()<route.chance){encounter(s,route,scene);return;}}if(route)resupply(s);s.scene=scene;s.active=null;});}
 function validOrder(order,n){return Array.isArray(order)&&order.length===n&&new Set(order).size===n&&order.every(i=>Number.isInteger(i)&&i>=0&&i<n);}
 function setFormation(id,order){return change(s=>{if(s.battle&&!s.battle.outcome)throw Error('請在戰前調整陣型');if(!formations[id])throw Error('陣型不存在');if(order&&!validOrder(order,s.party.length))throw Error('請完整安排武將，每人只能放一次');s.formation=id;delete s.formationCells;if(order)s.formationOrder=[...order];});}
 function actionSpeed(u){return Math.max(1,Math.round((u.rate??(u.speed??10)/10)*100));}
 function newRound(s){const b=s.battle;b.queue=['ally','enemy'].flatMap(side=>(side==='ally'?s.party:b.enemies).map((u,index)=>({side,index,score:(campaign?actionSpeed(u)*formationModifiers(s,u).speed*(tacticStatus(s,u,'haste')?1.5:1):u.speed)*(.8+Math.random()*.4)})).filter(v=>(v.side==='ally'?s.party:b.enemies)[v.index].hp>0)).sort((a,b)=>b.score-a.score);b.cursor=0;}

 function supportAvailable(s,role){return !s.battle?.substitutions?.some(r=>r.role===role);}
 function canField(s){return s.party.some(u=>u.hp>0)||['quartermaster','strategist'].some(role=>s.reserves?.[s.support?.[role]]?.hp>0);}
 function restoreSubstitutes(s){const b=s.battle;if(!b?.substitutions)return;for(const r of b.substitutions){const unit=s.party[r.index],original=s.reserves[r.original];if(unit?.name===r.name&&original){s.reserves[r.name]=unit;s.party[r.index]=original;delete s.reserves[r.original];}}if(b.suspendedStrategy){s.sp=b.suspendedStrategy.sp;s.spMax=b.suspendedStrategy.max;delete b.suspendedStrategy;}delete b.substitutions;}
 function setupBattleArmy(s){const b=s.battle;if(!campaign||b.armyInitialized)return;b.armyInitialized=true;b.substitutions=[];s.reserves??={};for(const role of ['quartermaster','strategist']){const index=s.party.findIndex(u=>u.hp<=0),name=s.support?.[role],unit=s.reserves[name];if(index<0)break;if(!unit||unit.hp<=0||s.party.some(u=>u.name===name))continue;const original=s.party[index];s.reserves[original.name]=original;delete s.reserves[name];s.party[index]=unit;b.substitutions.push({role,index,name,original:original.name});log(s,name+' 替補'+original.name+'上場，本場暫停'+(role==='strategist'?'軍師':'糧官')+'職位效果。');}if(!supportAvailable(s,'strategist')){b.suspendedStrategy={sp:s.sp,max:s.spMax};s.sp=0;s.spMax=0;}if(s.formationCells)b.formationCells=[...s.formationCells];const f=formations[b.formation],actual=b.formationCells||s.party.map((_,i)=>f.rows[i]*5+f.columns[i]-1),expected=f.rows.slice(0,5).map((r,i)=>r*5+f.columns[i]-1).sort((a,b)=>a-b);b.formationActive=b.formation!=='free'&&b.formation!=='line'&&s.party.length===5&&s.party.every(u=>u.hp>0)&&[...actual].sort((a,b)=>a-b).every((v,i)=>v===expected[i]);if(b.formation==='backwater'&&!terrains[b.terrain]?.water){b.formationActive=false;log(s,'此地並非水域，背水陣未生效。');}b.formationGates={ally:{life:Math.max(0,actual.indexOf(s.formationGates?.life??actual[0])),death:Math.max(0,actual.indexOf(s.formationGates?.death??actual.at(-1)))},enemy:{life:0,death:4}};b.enemyFormationActive=b.enemyFormation!=='free'&&b.enemyFormation!=='line'&&b.enemies.length===5&&b.enemies.every(u=>u.hp>0)&&(b.enemyFormation!=='backwater'||!!terrains[b.terrain]?.water);}
 function checkFormationBreak(s){const b=s.battle;if(!campaign||!b)return;for(const enemy of [false,true]){const active=enemy?'enemyFormationActive':'formationActive',key=enemy?'enemyFormation':'formation',units=enemy?b.enemies:s.party;if(b[active]&&units.some(u=>u.hp<=0)){b[active]=false;b[key]='line';if(!enemy){delete b.formationCells;b.formationOrder=s.party.map((_,i)=>i);}log(s,(enemy?'敵軍':'我軍')+'武將死亡，陣型解除，改為無陣型。');}}}
 function prepare(s){setupBattleArmy(s);const b=s.battle;b.phase='planning';b.orders={};b.planners=s.party.map((u,i)=>i).filter(i=>s.party[i].hp>0);b.planAt=0;b.turn=b.planners[0]??-1;b.fallen=[];b.queue=[];b.cursor=0;delete b.remaining;delete b.savedOrders;}
 function strategyAllowed(s,id){if(!strategies[id]||strategies[id].planned)return false;if(!campaign)return true;if(!supportAvailable(s,'strategist'))return false;const name=s.support?.strategist,u=s.reserves?.[name]||s.party.find(x=>x.name===name);return !!u&&u.hp>0&&StrategyPoints.canAppoint(name)&&(HERO_COMBAT_DATA[name]?.abilities.int||0)>=strategies[id].intelligence&&(u.level||1)>=(strategies[id].level||1);}
 function resupply(s){if(!campaign||!supportAvailable(s,'quartermaster'))return;const name=s.support?.quartermaster,u=s.reserves?.[name]||s.party.find(x=>x.name===name);if(!u||u.hp<=0)return;s.supplySteps=(s.supplySteps||0)+1;if(s.supplySteps<3)return;s.supplySteps=0;const hurt=s.party.filter(u=>u.hp>0&&u.hp<u.max),missingSP=s.sp<s.spMax;if((!hurt.length&&!missingSP)||s.coins<2)return;s.coins-=2;for(const u of hurt)u.hp=Math.min(u.max,u.hp+Math.max(1,Math.floor(u.max*.02)));if(missingSP)s.sp=Math.min(s.spMax,s.sp+1);s.supplyNotice={name,cost:2,at:Date.now(),text:name+'採購補給：花費2金幣，存活隊員恢復2%生命、計策值恢復1點。'};}

 function worldNetwork(){return window.SwallowWorldNetwork||{towns:[{name:'桃源村'}],roads:[]};}
 function worldCurrent(s=read()){return s.world?.current||'桃源村';}
 function assertField(s){if(!campaign||s.battle||s.active||s.journey)throw Error('請先結束戰鬥、對話或行旅');const story=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'null');if(story?.active)throw Error('請先結束劇情對話');}
 function checkFieldSpell(s,id){assertField(s);if(!strategyAllowed(s,id)||!(strategies[id].field||strategies[id].fieldOnly))throw Error('目前軍師無法使用此行旅計策');}
 function markReturn(slot){return change(s=>{checkFieldSpell(s,'return');if(!Number.isInteger(slot)||slot<0||slot>2)throw Error('請選擇三個記錄格之一');const name=worldCurrent(s);if(!worldNetwork().towns.some(t=>t.name===name))throw Error('此地點無法記錄');s.returnPlaces??=[null,null,null];s.returnPlaces[slot]=name;});}
 function useFieldStrategy(id,slot){return change(s=>{checkFieldSpell(s,id);const d=strategies[id];if(s.sp<d.cost)throw Error('計策值不足');if(id==='return'){if(!Number.isInteger(slot)||slot<0||slot>2)throw Error('請選擇記錄格');const to=s.returnPlaces?.[slot];if(!to||!worldNetwork().towns.some(t=>t.name===to))throw Error('尚未記錄可用地點');if(to===worldCurrent(s))throw Error('已在該地點');s.world={...s.world,current:to};s.scene=to;}else{s.fieldEffects??={};if(id==='poison')s.fieldEffects.poison=true;else if(id==='shrink'||id==='smoke')s.fieldEffects[id]=3;else throw Error('未知行旅計策');}s.sp-=d.cost;});}
 function beginWorldMove(to){return change(s=>{assertField(s);const from=worldCurrent(s);if(!worldNetwork().roads.some(([a,b])=>a===from&&b===to||a===to&&b===from))throw Error('只能前往相鄰地點');if(!s.party.some(u=>u.hp>0))throw Error('隊伍無法行動，請先復活武將');const effects=s.fieldEffects??={},shrink=(effects.shrink||0)>0,smoke=(effects.smoke||0)>0;if(shrink)effects.shrink--;if(smoke)effects.smoke--;s.journey={id:crypto.randomUUID(),from,to,startedAt:Date.now(),endsAt:Date.now()+(shrink?15000:30000),shrink,smoke,encounterRoll:Math.random()};});}
 function cancelWorldMove(){return change(s=>{const j=s.journey;if(!j)return;if(j.endsAt<=Date.now())throw Error('行程已完成，請先抵達');s.fieldEffects??={};for(const id of ['shrink','smoke'])if(j[id])s.fieldEffects[id]=Math.min(3,(s.fieldEffects[id]||0)+1);delete s.journey;});}
 function finishWorldMove(){return change(s=>{const j=s.journey;if(!j||j.endsAt>Date.now())return;delete s.journey;if(!j.smoke&&j.encounterRoll<.3){encounter(s,{name:j.from+'往'+j.to+'途中',pool:'road'},j.to);s.battle.worldTrip={from:j.from,to:j.to};}else{s.world={...s.world,current:j.to};s.scene=j.to;resupply(s);}});}
 function fieldPoisonDamage(amount){return change(s=>{assertField(s);if(!Number.isFinite(amount)||amount<0)throw Error('毒氣傷害數值錯誤');if(s.fieldEffects?.poison)return;for(const u of s.party)if(u.hp>0)u.hp=Math.max(0,u.hp-Math.floor(amount));});}
 function travelSupply(from,to){return change(s=>{if(s.battle)return;const outdoors=['village','east','west'];if(from!==to&&outdoors.includes(from)&&outdoors.includes(to))resupply(s);});}
 function available(s=read(),except=s.battle?.turn){let sp=s.sp,stock={...s.items};for(const [who,o]of Object.entries(s.battle?.orders||{})){if(Number(who)===except)continue;if(o.kind==='strategy')sp-=strategies[o.id].cost;if(o.kind==='item')stock[o.id]=(stock[o.id]||0)-1;}return {sp,items:stock};}
 function validateOrder(s,o,actor){const {kind,id,index}=o,a=available(s,actor);if(kind==='attack'){if(!s.battle.enemies[index]||s.battle.enemies[index].hp<=0)throw Error('請選擇存活的敵人');return;}
  if(kind==='strategy'){const d=strategies[id];if(!strategyUsable(s,id))throw Error('目前無法使用此計策');if(!d||a.sp<d.cost)throw Error('剩餘未預留計策值不足');if(d.effect==='heal'&&d.all&&!s.party.some(u=>u.hp>0&&u.hp<u.max))throw Error('存活武將生命已滿');const target=(d.side==='enemy'?s.battle.enemies:s.party)[index];if(!canTargetStrategy(s,id,target))throw Error('請選擇可使用計策的目標');return;}
  if(kind==='item'){const d=items[id],u=s.party[index];if(!d||!(a.items[id]>0)||!u)throw Error('道具已預留或不足');if(d.revive?u.hp>0:u.hp<=0||!d.cure&&u.hp===u.max)throw Error('此道具不適用於該武將');return;}throw Error('未知指令');
 }
 function ready(s){return s.battle.planners.every(i=>!!s.battle.orders[i]);}
 function advancePlanner(s){const b=s.battle;if(b.planAt<b.planners.length-1){b.planAt++;b.turn=b.planners[b.planAt];b.phase='planning';}else b.phase='review';}
 function previous(){return change(s=>{const b=s.battle;if(!b||b.outcome||!['planning','review'].includes(b.phase))throw Error('執行中的回合不能修改指令');if(b.phase==='review')b.phase='planning';else b.planAt=Math.max(0,b.planAt-1);b.turn=b.planners[b.planAt];});}
 function nextPlanner(){return change(s=>{const b=s.battle;if(b?.phase!=='planning'||!b.orders[b.turn])throw Error('請先設定這位武將的指令');advancePlanner(s);});}
 function launch(s){const b=s.battle;if(b.remaining){b.queue=b.remaining;b.cursor=0;delete b.remaining;}else newRound(s);b.phase='executing';b.turn=-1;}
 function executeRound(){return change(s=>{const b=s.battle;if(!b||b.outcome||!['planning','review'].includes(b.phase)||!ready(s))throw Error('請先為所有存活武將下達指令');launch(s);});}
 function endRound(s){const b=s.battle;for(const side of ['ally','enemy'])for(const [i,u]of (side==='ally'?s.party:b.enemies).entries()){const damage=b.poisonDamage?.[side+':'+i]||0;if(u.hp>0&&damage>0&&!tacticStatus(s,u,'poisonWard')){u.hp=Math.max(0,u.hp-damage);log(s,u.name+' 受到'+damage+'毒傷。');}}checkEnd(s);if(b.outcome||b.phase!=='executing')return;b.round++;expireFormations(s);if(b.stopAfterRound){b.mode='manual';delete b.stopAfterRound;}prepare(s);if(b.mode!=='manual')launch(s);}

 function log(s,line){s.battle.log.push(line);s.battle.log=s.battle.log.slice(-20);}
 const enemyRewardBase={黃巾賊:[3,2],義賊:[3,2],土匪:[4,3],士兵:[4,3],官兵:[5,4],山賊:[4,3],海盜:[5,4],流民:[2,2],馬賊:[5,3],盜賊:[3,2]};
 function battleReward(enemies){return enemies.filter(u=>u.hp<=0).reduce((total,u)=>{const base=enemyRewardBase[u.troop||u.name]||[12,10],scale=1+Math.max(0,(u.level||1)-1)*.25;total.coins+=Math.round(base[0]*scale);total.xp+=Math.round(base[1]*scale);return total;},{coins:0,xp:0});}
 function awardExperience(s,amount){const b=s.battle;b.experience=s.party.map(u=>({name:u.name,gained:u.hp>0?amount:0}));for(const u of s.party)if(u.hp>0)u.xp+=amount;if(campaign){const name=s.support?.strategist,u=s.reserves?.[name];if(u&&u.hp>0&&!s.party.some(p=>p.name===name)){u.xp=(u.xp||0)+amount;b.experience.push({name,gained:amount,role:'strategist'});log(s,'軍師 '+name+' 支援參戰，獲得'+amount+'經驗。');}}}
 function finish(s,outcome){const b=s.battle;if(b.outcome)return;b.outcome=outcome;b.mode='manual';b.turn=-1;b.phase='ended';
  if(b.wan||b.han||b.yellow||b.grain||b.village||['encounter','sweep'].includes(b.kind)){if(outcome==='victory'){b.reward=campaign?battleReward([...(b.defeatedEnemies||[]),...b.enemies]):{coins:12,xp:10};s.coins+=b.reward.coins;awardExperience(s,b.reward.xp);}log(s,outcome==='victory'?'敵人已被擊退，獲得'+b.reward.coins+'金幣；存活武將各得'+b.reward.xp+'經驗。':outcome==='defeat'?'全隊戰敗，請使用復活丹救回武將。':'已撤退，剩餘生命保留。');return;}
  if(outcome==='victory'&&!b.practice){if(s.progress.pending?.runId!==b.id)throw Error('救援場次不符');s.progress.rescueWon=true;s.progress.rescueRun=b.id;awardExperience(s,30);}
  if(s.progress.pending?.runId===b.id)delete s.progress.pending;log(s,outcome==='victory'?(b.practice?'演練結束，不重複領取經驗與劇情獎勵。':'追兵已被擊退。存活武將各得30經驗；死亡武將不分經驗。'):outcome==='defeat'?'全隊戰敗。請使用復活丹救回死亡武將。':'已撤退，剩餘生命與死亡狀態保留。');
 }
 function checkEnd(s){checkFormationBreak(s);const b=s.battle;if(s.party.every(u=>u.hp<=0)){finish(s,'defeat');return;}if(!b.enemies.every(u=>u.hp<=0))return;if(b.reinforcements?.length){b.defeatedEnemies=[...(b.defeatedEnemies||[]),...b.enemies];b.enemies=b.reinforcements.shift();b.enemyFormation='line';b.enemyFormationActive=false;for(const entries of Object.values(b.statuses||{}))for(const key of Object.keys(entries))if(key.startsWith('enemy:'))delete entries[key];for(const key of Object.keys(b.poisonDamage||{}))if(key.startsWith('enemy:'))delete b.poisonDamage[key];b.enemySP=0;b.queue=[];b.cursor=0;b.mode='manual';b.round++;prepare(s);log(s,'張寶率殘部迎戰，請重新下達指令。');return;}finish(s,'victory');}
 const randomTarget=list=>{const alive=list.map((u,i)=>i).filter(i=>list[i].hp>0);return alive[Math.floor(Math.random()*alive.length)];};
 function applyItem(s,id,index){const d=items[id],u=s.party[index];if(!d||!(s.items[id]>0)||!u)throw Error('道具不足或目標不存在');if(d.revive){if(u.hp>0)throw Error('復活丹只能用於死亡武將');u.hp=Math.ceil(u.max*.5);}else if(d.cure){if(u.hp<=0)throw Error('死亡武將需要復活丹');if(s.battle?.poisonDamage)delete s.battle.poisonDamage['ally:'+index];}else{if(u.hp<=0)throw Error('死亡武將需要復活丹');if(u.hp===u.max)throw Error('此武將生命已滿');u.hp=Math.min(u.max,u.hp+d.heal);}s.items[id]--;}
 function perform(s,v,kind,id,index,forcedSide=null){const b=s.battle,actor=(v.side==='ally'?s.party:b.enemies)[v.index];let targetSide,amount,target,critical=false;
  if(kind==='attack'){targetSide=forcedSide||(v.side==='ally'?'enemy':'ally');target=(targetSide==='enemy'?b.enemies:s.party)[index];if(!target||target.hp<=0)throw Error('請選擇存活的敵人');const offense=campaign?formationModifiers(s,actor):{attack:1,critical:0},defense=campaign?formationModifiers(s,target):{physical:1,evasion:0,reflect:0};critical=offense.critical>0&&Math.random()<offense.critical;amount=campaign?Math.round(physicalDamage(s,actor,target)*offense.attack*defense.physical*(critical?1.5:1)):actor.attack;if(defense.evasion>0&&Math.random()<defense.evasion){amount=0;critical=false;log(s,target.name+' 迴避了攻擊。');}target.hp=Math.max(0,target.hp-amount);if(defense.reflect&&amount>0){const reflected=Math.round(amount*defense.reflect);actor.hp=Math.max(0,actor.hp-reflected);log(s,'死門反傷：'+actor.name+'受到'+reflected+'傷害。');}log(s,actor.name+' 攻擊 '+target.name+'，造成 '+amount+' 傷害。');}
  else if(kind==='strategy'){const d=strategies[id],ally=v.side==='ally',sp=ally?s.sp:(b.enemySP||0);if(ally&&!strategyUsable(s,id))throw Error('目前無法使用此計策');if(d?.category==='恢復'&&formationId(s,v.side)==='quiet')throw Error('靜寂陣期間不能使用恢復計策');if(!d||d.planned||sp<d.cost)throw Error('計策值不足');targetSide=ally?d.side:(d.side==='enemy'?'ally':'enemy');target=(targetSide==='enemy'?b.enemies:s.party)[index];if(!canTargetStrategy(s,id,target))throw Error('請選擇可使用計策的目標');if(ally)s.sp-=d.cost;else b.enemySP-=d.cost;
   if(campaign)applyStrategy(s,v,id,index);else{amount=id==='fire'?Math.round(actor.attack*1.45):80;target.hp=id==='fire'?Math.max(0,target.hp-amount):Math.min(target.max,target.hp+amount);log(s,actor.name+' 使用'+d.name+' → '+target.name+'（'+amount+'）');}}
  else if(kind==='item'){targetSide='ally';target=s.party[index];applyItem(s,id,index);log(s,actor.name+' 使用'+items[id].name+' → '+target.name);}
  else throw Error('未知指令');b.event={serial:(b.event?.serial||0)+1,actor:{side:v.side,index:v.index},target:{side:targetSide,index},kind,id:id||null,critical};for(let i=0;i<s.party.length;i++)if(s.party[i].hp<=0&&!b.fallen.includes(i))b.fallen.push(i);if(target.hp===0)log(s,target.name+' 倒下了。');b.cursor++;checkEnd(s);
 }

 function beginWan(runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.wancheng||{},p=q.pending;if(!q.ordered||q.won||!q.briefed&&!q.divided||p?.kind!=='wancheng'||p.runId!==runId||!['han','zhang'].includes(p.stage)||!['direct','letter'].includes(p.route)||p.stage==='zhang'&&!q.hanWon)throw Error('宛城任務尚未準備完成');encounter(s,{name:'宛城討伐',pool:'road',terrain:'plain',count:5},worldCurrent(s),'story');const b=s.battle;b.wan={runId,route:p.route,stage:p.stage};b.returnPage='漢軍會師.html';b.cityDefense=true;b.noInstantDeath=true;const officer=name=>{const person=OFFICER_PROPOSAL.entries.find(p=>p.name===name);if(!person)throw Error('缺少武將資料：'+name);const level=7,stats=HeroCombat.permanent(HeroCombat.calculate(person,'青',1),level);return {name,quality:'青',level,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,int:person.int,weapon:'刀',boss:true};};b.enemies=p.stage==='han'?[...['刀','槍','弓','刀'].map(w=>troop('黃巾賊',w,7)),officer('韓忠')]:['韓忠','鄧茂','程遠志','張曼成','馬元義'].map(officer);b.reinforcements=p.stage==='zhang'?[[officer('張寶')]]:[];for(const u of [...b.enemies,...b.reinforcements.flat()]){u.cityDefender=true;if(p.route==='direct'){u.hp*=10;u.max*=10;u.attack*=10;u.magicAttack*=10;}}b.enemyFormation='horizontal';b.enemyFormationActive=true;b.log=[p.stage==='han'?(p.route==='direct'?'十倍強攻：擊退韓忠，仍須迎戰張寶。':'守軍已分化，擊退韓忠後安置百姓。'):'十倍強攻：先擊退五將，再迎戰張寶。'];});}
 function beginHan(kind,runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.hanCampaign||{};if(!['relief','fire'].includes(kind)||!q.departed||!q[kind+'Briefed']||q[kind+'Won']||q.pending?.kind!==kind||q.pending?.runId!==runId)throw Error('漢軍會師任務尚未準備完成');s.scene=worldCurrent(s);encounter(s,{name:kind==='relief'?'廣宗接應':'長社解圍',pool:'road',terrain:kind==='relief'?'forest':'plain',count:5},worldCurrent(s),'story');const b=s.battle;b.han={kind,runId};b.returnPage='漢軍會師.html';b.log=[kind==='relief'?'守住接應口，護送鄉民與傷兵入營！':'擊退黃巾前隊，守住長社側翼！'];b.enemies=['刀','槍','弓','劍','刀'].map(w=>troop('黃巾賊',w,kind==='relief'?5:6));b.enemyFormation='line';b.enemyFormationActive=false;});}
 function beginYellow(kind,runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.yellowOpening||{};if(!['outpost','hq'].includes(kind)||!q.launched||!q[kind+'Briefed']||q[kind+'Won']||q.pending?.kind!==kind||q.pending?.runId!==runId)throw Error('黃巾前線任務尚未準備完成');s.scene='徐州';encounter(s,{name:kind==='outpost'?'官道解圍':'擊破程遠志',pool:'road',terrain:kind==='outpost'?'plain':'forest',count:5},'徐州','story');const b=s.battle;b.yellow={kind,runId};b.returnPage='黃巾前線.html';b.log=[kind==='outpost'?'擊退鄧茂，讓百姓平安通行！':'擊破程遠志主營！'];b.enemies=['刀','槍','弓','刀'].map(w=>troop('黃巾賊',w,kind==='outpost'?3:4));const name=kind==='outpost'?'鄧茂':'程遠志',level=kind==='outpost'?4:5,p=OFFICER_PROPOSAL.entries.find(p=>p.name===name),stats=HeroCombat.permanent(HeroCombat.calculate(p,'青',1),level);b.enemies.push({name,quality:'青',level,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,weapon:'刀'});b.enemyFormation=kind==='outpost'?'horizontal':'crane';b.enemyFormationActive=true;});}
 function beginGrain(kind,runId){return change(s=>{if(!campaign||s.battle||!canField(s))throw Error('請先結束戰鬥並確認有存活武將');const q=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.grainRoute||{};if(!['rescue','camp'].includes(kind)||q.pending?.kind!==kind||q.pending?.runId!==runId||!story.canStart(kind,q))throw Error('糧道任務尚未準備完成');s.scene='徐州';encounter(s,{name:kind==='rescue'?'糧道救援':'黑風寨奪糧',pool:'mountain',terrain:'mountain',count:5},'徐州','story');s.battle.grain={kind,runId};s.battle.returnPage='徐州劇情.html';s.battle.log=[kind==='rescue'?'先救下護衛隊長！':'擊退鄧茂，保住糧車！'];if(kind==='camp'){const p=OFFICER_PROPOSAL.entries.find(p=>p.name==='鄧茂'),stats=HeroCombat.permanent(HeroCombat.calculate(p,'青',1),3);s.battle.enemies[4]={name:'鄧茂',quality:'青',level:3,max:stats.hp,hp:stats.hp,attack:stats.physical,magicAttack:stats.magic,def:stats.def,mdef:stats.mdef,support:stats.support,rate:stats.rate,speed:stats.rate,weapon:'刀'};s.battle.enemyFormation='horizontal';s.battle.enemyFormationActive=true;}});}
 function beginVillage(kind){return change(s=>{if(!campaign)throw Error('請從三哥吞食劇情入口進入');if(s.battle)throw Error('請先結束目前戰鬥');if(!canField(s))throw Error('請先使用復活丹');const profile=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}'),storyState=JSON.parse(localStorage.getItem('sgk-swallow-taoyuan-dialogue-v1')||'{}'),flags=profile.storyEvents||{};if(!['sweep','defense','rescue'].includes(kind))throw Error('未知戰鬥');if(kind==='defense'&&(!(flags.peachOath||storyState.seen?.includes('oath'))||flags.villageDefense))throw Error('尚未到守村階段');if(kind==='rescue'&&(!flags.villageDefense||!storyState.seen?.includes('villageDefenseAfter')||flags.villageRescue))throw Error('尚未到救援階段');encounter(s,{name:'桃源村外',pool:kind==='rescue'?'mountain':'road',terrain:kind==='rescue'?'mountain':kind==='sweep'?'forest':'plain',count:kind==='sweep'?undefined:5},'桃源村','sweep');s.battle.village=kind;if(kind==='defense')s.battle.enemies=['刀','槍','弓','刀','槍'].map(w=>troop('黃巾賊',w));});}
 function begin(practice=false){return change(s=>{if(s.battle&&!s.battle.outcome||!(practice?s.progress.rescueWon:story.canStart('rescue',s.progress)))throw Error('目前不能開始救援');if(!canField(s))throw Error('隊伍無法作戰，請先使用復活丹');if(s.fieldEffects)s.fieldEffects.poison=false;const id=crypto.randomUUID();if(!practice)s.progress.pending={kind:'rescue',runId:id};s.battle={id,practice:!!practice,round:1,turn:0,outcome:null,mode:'manual',formation:s.formation,enemyFormation:pick(Object.keys(formations).filter(id=>id!=='free')),log:['交戰開始。'],enemies:['賊兵甲','賊兵乙','賊兵丙','賊兵丁','賊首'].map((name,i)=>({name,max:170+(i===4?80:0),hp:170+(i===4?80:0),attack:15+i*3,speed:9+i}))};if(!practice)s.battle.enemies=['刀','槍','弓','劍','刀'].map(weapon=>troop('黃巾賊',weapon));prepare(s);});}
 function act(kind,id,index){return change(s=>{const b=s.battle;if(!b||b.outcome||b.mode!=='manual'||b.phase!=='planning')throw Error('目前無法下達指令');if(kind==='strategy'&&strategies[id]?.immediate){const d=strategies[id];if(!strategyUsable(s,id))throw Error('目前無法使用此計策');if(s.sp<d.cost)throw Error('計策值不足');s.sp-=d.cost;applyStrategy(s,{side:'ally',index:b.turn},id,b.turn);return;}const order={kind,id,index};validateOrder(s,order,b.turn);b.orders[b.turn]=order;advancePlanner(s);});}
 function useItem(id,index){return change(s=>{if(s.battle&&!s.battle.outcome)throw Error('請由戰鬥道具指令使用');applyItem(s,id,index);});}
 function autoChoice(s,v){if(v.side==='enemy'){const actor=s.battle.enemies[v.index],id=(actor.tactics||[]).find(id=>strategies[id]?.effect==='damage'&&(s.battle.enemySP||0)>=strategies[id].cost);if(campaign&&id)return ['strategy',id,randomTarget(s.party)];return ['attack',null,randomTarget(s.party)];}if(s.battle.mode==='auto'){
 const dead=s.party.findIndex(u=>u.hp<=0);if(dead>=0&&campaign&&strategyUsable(s,'revive')&&s.sp>=strategies.revive.cost)return ['strategy','revive',dead];if(dead>=0&&s.items.revivalPill>0)return ['item','revivalPill',dead];
 const weak=s.party.map((u,i)=>({u,i})).filter(x=>x.u.hp>0&&x.u.hp/x.u.max<.6).sort((a,b)=>a.u.hp/a.u.max-b.u.hp/b.u.max)[0];
 if(campaign){const choices=Object.entries(strategies).filter(([id,d])=>strategyUsable(s,id)&&s.sp>=d.cost);if(weak){const heals=choices.filter(([,d])=>['heal','fullHeal'].includes(d.effect)).sort((a,b)=>a[1].cost-b[1].cost);const h=heals.find(([,d])=>(d.effect==='fullHeal'?weak.u.max:recoveryAmount(s.party[v.index],d))>=weak.u.max*.6-weak.u.hp)||heals.at(-1);if(h)return ['strategy',h[0],weak.i];}else{const attacks=choices.filter(([,d])=>d.effect==='damage').sort((a,b)=>(b[1].power*(b[1].all?s.battle.enemies.filter(u=>u.hp>0).length:1)/b[1].cost)-(a[1].power*(a[1].all?s.battle.enemies.filter(u=>u.hp>0).length:1)/a[1].cost));if(attacks.length)return ['strategy',attacks[0][0],randomTarget(s.battle.enemies)];}}
 if(weak){if(strategyAllowed(s,'heal')&&s.sp>=strategies.heal.cost)return ['strategy','heal',weak.i];for(const id of ['bronzePill','redHeartPill'])if(s.items[id]>0)return ['item',id,weak.i];}
 if(strategyAllowed(s,'fire')&&s.sp>=strategies.fire.cost)return ['strategy','fire',randomTarget(s.battle.enemies)];
 }return ['attack',null,randomTarget(s.battle.enemies)];}
 function setMode(mode){return change(s=>{const b=s.battle;if(!b||b.outcome||!['manual','charge','auto'].includes(mode))throw Error('目前無法切換作戰方式');if(b.phase==='executing'){if(mode!=='manual')throw Error('請先完成本回合');b.stopAfterRound=true;return;}b.mode=mode;if(mode!=='manual'){b.savedOrders={...b.orders};b.orders={};launch(s);}});}
 function cancelAutomatic(){return change(s=>{const b=s.battle;if(!b||b.outcome||b.mode==='manual')throw Error('目前沒有自動指令');b.remaining=b.queue.slice(b.cursor).filter(v=>(v.side==='ally'?s.party:b.enemies)[v.index].hp>0&&!(v.side==='ally'&&b.fallen.includes(v.index)));b.planners=b.remaining.filter(v=>v.side==='ally').map(v=>v.index).sort((a,b)=>a-b);b.orders={};for(const i of b.planners)if(b.savedOrders?.[i])b.orders[i]=b.savedOrders[i];delete b.savedOrders;b.mode='manual';delete b.stopAfterRound;b.planAt=0;b.turn=b.planners[0]??-1;b.phase=b.planners.length?'planning':'executing';if(!b.planners.length){b.queue=b.remaining;b.cursor=0;delete b.remaining;}});}
 function step(){return change(s=>{const b=s.battle;if(!b||b.outcome||b.phase!=='executing')return;checkEnd(s);if(b.outcome||b.phase!=='executing')return;
  while(b.cursor<b.queue.length){const v=b.queue[b.cursor],actor=(v.side==='ally'?s.party:b.enemies)[v.index];if(actor.hp<=0||v.side==='ally'&&b.fallen.includes(v.index)){b.cursor++;continue;}
   if(tacticStatus(s,actor,'doubt')||tacticStatus(s,actor,'bind')){if(b.statuses.doubt)delete b.statuses.doubt[tacticKey(s,actor)];log(s,actor.name+' 陷入疑心，本次行動失敗。');b.cursor++;if(b.cursor>=b.queue.length)endRound(s);return;}if(tacticStatus(s,actor,'confuse')){delete b.statuses.confuse[tacticKey(s,actor)];const team=v.side==='ally'?s.party:b.enemies,others=team.map((u,i)=>i).filter(i=>i!==v.index&&team[i].hp>0);if(others.length)perform(s,v,'attack',null,others[Math.floor(Math.random()*others.length)],v.side);else{log(s,actor.name+' 陷入離間，沒有同隊目標，行動失敗。');b.cursor++;}if(!b.outcome&&b.phase==='executing'&&b.cursor>=b.queue.length)endRound(s);return;}b.turn=v.side==='ally'?v.index:-1;let order=v.side==='ally'&&b.mode==='manual'?b.orders[v.index]:null;
   if(!order){if(v.side==='ally'&&b.mode==='manual'){b.cursor++;continue;}const [kind,id,index]=autoChoice(s,v);order={kind,id,index};}
   else order={...order};
   const offensive=order.kind==='attack'||order.kind==='strategy'&&strategies[order.id]?.side==='enemy';
   if(offensive){const targets=v.side==='ally'?b.enemies:s.party;if(!targets[order.index]||targets[order.index].hp<=0)order.index=randomTarget(targets);}
   // A planned heal/revival may become invalid after faster units act. Skip without payment.
   const d=strategies[order.id],target=order.kind==='item'?s.party[order.index]:order.kind==='strategy'?(v.side==='ally'?(d.side==='ally'?s.party:b.enemies):(d.side==='ally'?b.enemies:s.party))[order.index]:null;
   const unusable=order.kind==='strategy'?!canTargetStrategy(s,order.id,target)||(v.side==='ally'&&!strategyUsable(s,order.id)):target&&(items[order.id]?.revive?target.hp>0:target.hp<=0||!items[order.id]?.cure&&target.hp===target.max);
   const groupFull=order.kind==='strategy'&&strategies[order.id]?.effect==='heal'&&strategies[order.id].all&&!s.party.some(u=>u.hp>0&&u.hp<u.max);
   const depleted=order.kind==='strategy'&&(v.side==='ally'?s.sp:(b.enemySP||0))<strategies[order.id].cost||order.kind==='item'&&!(s.items[order.id]>0);
   if(unusable||depleted||groupFull){log(s,actor.name+' 的預定目標或資源已改變，取消本次行動。');b.cursor++;}
   else perform(s,v,order.kind,order.id,order.index);
   if(!b.outcome&&b.cursor>=b.queue.length)endRound(s);return;
  }endRound(s);
 });}

 function canContinueSweep(s=read()){const b=s.battle;return !!b&&b.kind==='sweep'&&(!b.village||b.village==='sweep')&&b.outcome==='victory'&&canField(s);}
 function continueSweep(){return change(s=>{if(!canContinueSweep(s))throw Error('目前無法繼續掃蕩');const b=s.battle,place=b.village?'桃源村':b.journey.from,pool=b.enemyPool||sweepAreas[place]||(b.terrain==='mountain'?'mountain':b.terrain==='water'?'coast':'road'),village=b.village,returnPage=b.returnPage;s.scene=place;encounter(s,{name:b.journey.route,pool,terrain:b.terrain},place,'sweep');if(village)s.battle.village=village;if(returnPage)s.battle.returnPage=returnPage;});}
 function returnFromBattle(){return change(s=>{if(!s.battle?.outcome)throw Error('戰鬥尚未結束');const b=s.battle;restoreSubstitutes(s);if(b.worldTrip)s.world={...s.world,current:b.outcome==='victory'?b.worldTrip.to:b.worldTrip.from};s.scene=['encounter','sweep'].includes(b.kind)?(b.outcome==='victory'?b.journey.to:b.journey.from):'糧道谷關';if(b.kind==='encounter'&&b.outcome==='victory'&&!b.village)resupply(s);s.battle=null;});}
 function showRescue(){return change(s=>{if(s.progress.rescueWon&&!s.progress.rescueShown)advance(s,'rescueShown');});}
 function retreat(){return change(s=>{if(!s.battle||s.battle.outcome)throw Error('目前沒有進行中的戰鬥');if(retreatBlocked(s))throw Error('本場劇情或背水陣禁止撤退');finish(s,'retreat');});}
 function rest(){return change(s=>{if(s.scene!=='客棧'||s.battle&&!s.battle.outcome)throw Error('請先回客棧休息');if(!s.party.some(u=>u.hp>0))throw Error('全隊已死亡，請先使用復活丹');if(s.coins<20)throw Error('住宿需要20金幣');if(s.party.every(u=>u.hp<=0||u.hp===u.max)&&s.sp===s.spMax)throw Error('存活武將已恢復健康');s.coins-=20;for(const u of s.party)if(u.hp>0)u.hp=u.max;s.sp=s.spMax;});}
 return {campaign,terrains,terrainFor,terrainBonus,formationModifiers,supportAvailable,battleReward,enemyFormationFor,canContinueSweep,continueSweep,actionSpeed,strategyReference,interferenceFailureChance,cityFailureChance,worldNetwork,worldCurrent,markReturn,useFieldStrategy,beginWorldMove,cancelWorldMove,finishWorldMove,fieldPoisonDamage,strategyUsable,canTargetStrategy,strategyAllowed,travelSupply,beginWan,beginHan,beginYellow,beginGrain,beginVillage,demo232,key,basicTroops,troopAbilities,troopLevels,sweep,formations,strategies,items,read,talk,next,go,begin,act,available,previous,nextPlanner,executeRound,attack:index=>act('attack',null,index),setMode,cancelAutomatic,step,setFormation,useItem,retreat,returnFromBattle,showRescue,rest};
})();
