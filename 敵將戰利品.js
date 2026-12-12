'use strict';
(()=>{
 if(!window.BattleResults||!window.VillageSweep||!window.EncounterRules)return;
 const key='three-kingdoms-interface-preview-v1',read=()=>JSON.parse(localStorage.getItem(key)||'{}'),isSweep=new URLSearchParams(location.search).get('storySweep')==='1',isMine=!!new URLSearchParams(location.search).get('mineBattle');
 let seen=new Set(),eligible=Object.keys(window.HERO_COMBAT_DATA||{}).filter(n=>EncounterRules.defeated(read(),n));
 const apply=YellowTurbanEncounter.apply;YellowTurbanEncounter.apply=(...args)=>{apply(...args);const e=args[0];if(HERO_COMBAT_DATA[e.name])seen.add(e.name);};
 const save=VillageSweep.save,load=VillageSweep.load;VillageSweep.save=()=>({...save(),officerLootSeen:[...seen],officerLootEligible:eligible});VillageSweep.load=s=>{load(s);seen=new Set(s.officerLootSeen||[]);if(s.officerLootEligible)eligible=s.officerLootEligible;};
 function settle(){const r=BattleResults.result,id=VillageSweep.save()?.runId;if(!r?.win||r.outcome==='retreat'||!id)return;for(const e of enemies)if(HERO_COMBAT_DATA[e.name])seen.add(e.name);const p=read(),receipt=EncounterRules.award(p,id,[...seen],eligible,{fragments:!isSweep,story:!isSweep&&!isMine});localStorage.setItem(key,JSON.stringify(p));const dialog=document.getElementById('battleResults');if(dialog&&!isSweep&&!dialog.querySelector('[data-officer-loot]')){const line=document.createElement('p');line.dataset.officerLoot='';line.textContent=receipt.fragments.length?'武將碎片：'+receipt.fragments.map(d=>d.name+' ×'+d.count).join('、'):'本場未額外獲得武將碎片。';dialog.append(line);}OfficerBondUI.show(id);}
 const finish=BattleResults.finish,leave=BattleResults.leave,reset=BattleResults.reset,loadResult=BattleResults.loadState;
 BattleResults.finish=function(...args){finish.apply(this,args);settle();};
 BattleResults.leave=function(...args){settle();const id=VillageSweep.save()?.runId;if(id&&EncounterRules.pending(read(),id).length){OfficerBondUI.show(id);return;}return leave.apply(this,args);};
 BattleResults.reset=function(...args){if(!window.BattleRestoring){seen=new Set();eligible=Object.keys(window.HERO_COMBAT_DATA||{}).filter(n=>EncounterRules.defeated(read(),n));}return reset.apply(this,args);};
 BattleResults.loadState=function(...args){loadResult.apply(this,args);queueMicrotask(settle);};
})();
