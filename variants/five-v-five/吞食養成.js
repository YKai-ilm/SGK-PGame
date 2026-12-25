'use strict';
window.SwallowGrowth=(()=>{
 const profile=()=>JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}');
 // Camp recruitment authorizes only Swallow's story lineup, never the shared permanent collection.
 function runanAvailable(p=profile()){return window.SWALLOW_CAMPAIGN===true&&(p.storyFaction||p.faction||'蜀')==='蜀'&&p.storyEvents?.guchengDrums?.listed===true&&['joined','heard'].includes(p.storyEvents?.runanSupport?.phase);}
 const changshaRecruits={黃忠:'huangAgreed',魏延:'weiAgreed'};
 function changshaRecruitsAvailable(p=profile()){
  if(window.SWALLOW_CAMPAIGN!==true||(p.storyFaction||p.faction||'蜀')!=='蜀')return [];
  const valley=p.storyEvents?.southernValley,d=p.storyEvents?.changshaNegotiation;
  if(valley?.reported!==true||valley.grainReturned!==true||valley.ferryLedgerRecorded!==true||!valley.wonRun||valley.last?.runId!==valley.wonRun||valley.last?.outcome!=='victory'||
     d?.prepared!==true||typeof d.wonRun!=='string'||!d.wonRun||d.last?.runId!==d.wonRun||d.last?.outcome!=='victory')return [];
  return Object.keys(changshaRecruits).filter(name=>d[changshaRecruits[name]]===true);
 }
 function luochengConferenceRecorded(p){
  if(window.SWALLOW_CAMPAIGN!==true||(p.storyFaction||p.faction||'蜀')!=='蜀')return false;
  const prev=p.storyEvents?.luochengConference,f=p.storyEvents?.luochengSignal,id=f?.wonRun;
  const knownFate=typeof id==='string'&&!!id&&f.guardChecked===true&&f.medicBriefed===true&&f.last?.runId===id&&f.last.outcome==='victory'&&f.fateRun===id&&
   (f.fate==='recovering'&&f.route==='rescue'&&f.treatedRun===id||f.fate==='deadConfirmed'&&f.route==='press'&&f.witnessRun===id&&f.musterRun===id);
  return knownFate&&['arrived','briefed','ordered','eastSent','northSent','closed'].every(k=>prev?.[k]===true);
 }
 function bajunAvailable(p=profile()){
  const d=p.storyEvents?.bajunParley;
  return luochengConferenceRecorded(p)&&!!d&&
   ['arrived','frontEntered','prepared','released','assured','agreed'].every(k=>d[k]===true)&&typeof d.wonRun==='string'&&!!d.wonRun&&d.last?.runId===d.wonRun&&d.last.outcome==='victory';
 }
 function machaoAvailable(p=profile()){
  const d=p.storyEvents?.machaoLetter;
  return luochengConferenceRecorded(p)&&!!d&&['arrived','briefed','heard','signed','horsesLogged','agreed'].every(k=>d[k]===true);
 }
 function storyOnly(name,s,p=profile()){
  const jiang=name==='姜維'&&window.QishanExpeditionUI?.recruitAvailable()===true;
  const zhao=name==='趙雲'&&runanAvailable(p)&&!p.storyEvents.runanSupport.alreadyRostered;
  const changsha=changshaRecruitsAvailable(p).includes(name)&&!p.storyEvents.changshaNegotiation.alreadyRostered?.[name];
  const bajun=name==='嚴顏'&&bajunAvailable(p)&&p.storyEvents.bajunParley.alreadyRostered!==true;
  const machao=name==='馬超'&&machaoAvailable(p)&&p.storyEvents.machaoLetter.alreadyRostered!==true;
  return (zhao||changsha||bajun||machao||jiang)&&!(s.shop?.heroes||[]).includes(name)&&!['story','battle'].some(mode=>(p.unlocks?.[mode]?.heroes||[]).includes(name));
 }
 function names(s,p=profile()){return [...new Set([...s.party.map(u=>u.name),...Object.keys(s.reserves||{}),...(s.shop?.heroes||[]),...(runanAvailable(p)?['趙雲']:[]),...changshaRecruitsAvailable(p),...(bajunAvailable(p)?['嚴顏']:[]),...(machaoAvailable(p)?['馬超']:[]),...(window.QishanExpeditionUI?.completed()===true?['姜維']:[])])];}
 function person(name){return OFFICER_PROPOSAL.entries.find(p=>p.name===name);}
 function record(s,name){s.officers??={};return s.officers[name]??={level:1,stars:1,xp:0};}
 function equipmentState(s){return {equipment:s.equipment||{},unlocks:{story:{heroes:names(s)}}};}
 // 吞食持有武將不受走防測試名單限制；裝備仍只會套用給存檔中已持有的可參戰人物。
 const playableEquipmentOfficer=name=>{const p=person(name);return !!p&&!p.holdingOnly;};
 function stats(s,name,preview=null){const p=person(name);if(!p||p.holdingOnly)return null;const r=record(s,name),q=OFFICER_QUALITY.evaluate(p).quality,base=p.playerCard&&window.SwallowRoster?.player()?PlayerOfficer.combatStats(SwallowRoster.player()):HeroCombat.permanent(HeroCombat.calculate(p,q,r.stars),r.level);const adjusted=window.AttributePills?AttributePills.adjusted(name,base,s):base;return preview?preview(name,adjusted):EquipmentBattle.previewBase(equipmentState(s),'story',name,adjusted,playableEquipmentOfficer);}
 function sync(s){
  if(s.battle&&(!s.battle.outcome||s.battle.changbanRescue))return;
  const saved=profile().equipment?.story;s.equipment??={};s.equipment.story??={items:[],loadouts:{}};const inventory=s.equipment.story;
  for(const item of saved?.items||[])if(!inventory.items.some(i=>i.id===item.id))inventory.items.push({...item});
  for(const item of inventory.items)if(item.effect==='qingnangRemnant'||item.name==='青囊書（殘）')item.description=FiveVFiveGame.qingnangDescription;
  if(!s.equipmentImported){inventory.loadouts=JSON.parse(JSON.stringify(saved?.loadouts||{}));s.equipmentImported=true;}
  s.reserves??={};window.SwallowRoster?.syncPlayer(s);window.SwallowRoster?.reconcile(s);
  if(s.formationCells?.length!==s.party.length)delete s.formationCells;
  const owned=names(s),preview=EquipmentBattle.preparePreview({equipment:s.equipment,unlocks:{story:{heroes:owned}}},'story',playableEquipmentOfficer);
  for(const name of owned){const p=person(name);if(!p||p.holdingOnly)continue;const unit=s.party.find(u=>u.name===name)||s.reserves[name]||(s.reserves[name]={name,hp:1,max:1,attack:0,speed:1,xp:0});
   const r=record(s,name);if(!p.playerCard){if(!unit.growthVersion){r.xp+=Math.max(0,unit.xp||0);unit.growthVersion=1;}else if((unit.xp||0)>r.xp)r.xp=unit.xp;
   while(r.level<100&&r.xp>=100*r.level){r.xp-=100*r.level;r.level++;}if(r.level===100)r.xp=0;}unit.growthVersion=1;
   const value=stats(s,name,preview),ratio=unit.max>0?Math.min(1,Math.max(0,unit.hp/unit.max)):1;
   const hp=unit.max===value.hp?unit.hp:unit.hp<=0?0:Math.max(1,Math.round(value.hp*ratio));
   Object.assign(unit,{playerCard:!!p.playerCard,intelligence:p.int,agility:p.agi,max:value.hp,hp,attack:value.physical,magicAttack:value.magic,def:value.def,mdef:value.mdef,support:value.support,speed:value.rate,rate:value.rate,quality:OFFICER_QUALITY.evaluate(p).quality,level:r.level,stars:r.stars,xp:r.xp,combatStats:value,equipmentEffects:value.effects});
  }
  s.spMax=support(s).total;s.sp=Math.min(s.sp,s.spMax);
 }
 function mutate(name,fn){const g=FiveVFiveGame,s=g.read();if(s.battle)throw Error('請先結束並離開目前戰鬥');if(!names(s).includes(name)||person(name)?.holdingOnly)throw Error('此武將不能養成');fn(s,record(s,name));sync(s);localStorage.setItem(g.key,JSON.stringify(s));}
 function train(name,amount){if(person(name)?.playerCard&&window.SwallowRoster)return SwallowRoster.train(amount);mutate(name,(s,r)=>{if(!Number.isSafeInteger(amount)||amount<=0||amount>(s.trainingXP||0)||r.level>=100)throw Error('可分配經驗不足或已滿級');let remain=0;for(let i=r.level;i<100;i++)remain+=100*i;const used=Math.min(amount,remain-r.xp);s.trainingXP-=used;r.xp+=used;const u=s.party.find(u=>u.name===name)||s.reserves[name];u.xp=r.xp;});}
 function star(name){if(person(name)?.playerCard&&window.SwallowRoster)return SwallowRoster.mutate((_,p)=>PlayerOfficer.upgrade(p));mutate(name,(s,r)=>{const q=OFFICER_QUALITY.evaluate(person(name)).quality,cost=OfficerStarCosts[q]?.find(x=>x.fromStar===r.stars)?.fragments;if(!cost)throw Error('已達目前最高星級');if((s.shop?.fragments?.[name]||0)<cost)throw Error('同名碎片不足');s.shop.fragments[name]-=cost;r.stars++;});}
 function equip(name,slot,id){mutate(name,s=>{const state=equipmentState(s);EquipmentSystem.equip(state,'story',name,slot,id);s.equipment=state.equipment;});}
 
 function strategyBreakdown(name,level=1){const value=StrategyPoints.breakdown(name,level);if(!StrategyPoints.canAppoint(name))return value;const intelligence=HERO_COMBAT_DATA[name].abilities.int,bonus=Math.floor((level-1)*intelligence*3/200)+Math.floor(intelligence/10);return {base:value.base,bonus,total:value.base+bonus};}
 function support(s){if(s.battle?.substitutions?.some(r=>r.role==='strategist'))return {base:0,bonus:0,total:0};const name=s.support?.strategist,u=s.party.find(u=>u.name===name)||s.reserves?.[name];return strategyBreakdown(u?.hp>0?name:null,name?record(s,name).level:1)||{base:0,bonus:0,total:0};}
 function saveArmy(cells,roles,formation,gates={}){if(window.SwallowRoster&&!SwallowRoster.canEdit())throw Error('請前往編輯所調整軍陣');const g=FiveVFiveGame,s=g.read();if(s.battle)throw Error('請先離開戰鬥再整備');if(cells.length!==15)throw Error('布陣盤須為三排五格');const f=g.formations[formation];if(!f)throw Error('陣型不存在');if(formation!=='free'&&cells.some((name,i)=>name&&!f.rows.some((r,n)=>r*5+f.columns[n]-1===i)))throw Error('請使用指定陣位，或切換自由擺設');if(formation==='bagua'&&cells.filter(Boolean).length===5&&(!cells[gates.life]||!cells[gates.death]||gates.life===gates.death))throw Error('請指定不同的生門與死門武將');const fighters=cells.filter(Boolean),all=[...fighters,roles.strategist,roles.quartermaster].filter(Boolean),owned=names(s);if(!fighters.length||fighters.length>5)throw Error('一般隊伍請配置1至5名武將');if(new Set(all).size!==all.length)throw Error('同名武將只能配置一個位置');window.SwallowRoster?.validate(cells,roles);for(const n of all)if(!owned.includes(n)||person(n)?.holdingOnly||window.SwallowRoster&&!SwallowRoster.eligible(n))throw Error('只能配置已持有的參戰武將');if(roles.strategist&&!StrategyPoints.canAppoint(roles.strategist))throw Error('軍師需智力65以上');const units=new Map([...Object.values(s.reserves||{}),...s.party].map(u=>[u.name,u]));s.reserves=Object.fromEntries([...units].filter(([name])=>!fighters.includes(name)));s.party=fighters.map(n=>units.get(n));s.support={...roles};s.formation=formation;s.formationGates={...gates};s.formationOrder=s.party.map((_,i)=>i);s.formationCells=cells.map((name,i)=>name?i:null).filter(i=>i!==null);s.spMax=support(s).total;s.sp=Math.min(s.sp,s.spMax);s.armyConfigured=true;sync(s);localStorage.setItem(g.key,JSON.stringify(s));}
 return {sync,stats,record,names,storyOnly,equipmentState,train,star,equip,support,strategyBreakdown,saveArmy};
})();

// Swallow-only presentation adapter; the shared defense equipment definitions stay unchanged.
if(window.EquipmentSystem){const original=EquipmentSystem.effectText;EquipmentSystem.effectText=(item,hero)=>item&&(item.effect==='qingnangRemnant'||item.name==='青囊書（殘）')?FiveVFiveGame.qingnangDescription:original(item,hero);}
