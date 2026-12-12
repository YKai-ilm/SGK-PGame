'use strict';
(()=>{
 const id=new URLSearchParams(location.search).get('mineBattle');if(!id)return;
 const trip=MineTravel.trip();if(!trip||trip.id!==id||trip.outcome){location.replace('漢軍會師.html');return;}
 const mission='wan-mine',waves=1;
 window.HanBattle={mission,waves,count:5,kind:'mine',decorateReport(dialog){dialog.querySelector('h2').textContent=BattleResults.result?.win?'礦道敵軍已退':'未能通過礦道';dialog.querySelector('#closeResults').textContent=BattleResults.result?.win?'前往'+trip.to:'返回'+trip.from;dialog.querySelector('#restartResults').hidden=true;}};
 window.VillageSweep={mission,waves,encounterId:'rabble',combatVersion:10,rewardVersion:2,enemyOfficer:null,goldReward:8,damageMultiplier:()=>1,save:()=>({runId:id,mission,morale:100,waves,encounterId:'rabble',combatVersion:10,rewardVersion:2,enemyOfficer:null}),load(s){if(s?.mission!==mission||s.runId!==id)throw Error('不是本次礦洞遭遇戰');}};
 const apply=YellowTurbanEncounter.apply;YellowTurbanEncounter.apply=(e,w,k)=>{apply(e,w,k);const type=k%4===3?'弓':k%3===2?'槍':'刀';Object.assign(e,BasicTroops.combatStats(type,6),{type,name:'礦道賊寇・'+type,foodValue:4,xp:12,settlementXP:4});e.max=e.hp;};
 function settle(){const r=BattleResults.result;return !r||MineTravel.finish(id,r.win?'victory':r.outcome==='retreat'?'retreat':'defeat');}
 const finish=BattleResults.finish,leave=BattleResults.leave;BattleResults.finish=function(...args){finish.apply(this,args);settle();};BattleResults.leave=function(...args){if(!BattleResults.result)MineTravel.finish(id,'retreat');else if(!settle())throw Error('礦洞戰果尚未保存');return leave.apply(this,args);};
 $('reset').hidden=true;const back=document.createElement('button');back.textContent='撤回'+trip.from;back.onclick=()=>BattleResults.leave();document.querySelector('main header').append(back);
 document.title='礦洞遇敵・'+trip.from+' → '+trip.to;reset();say('礦道遇敵：擊退敵軍後前往'+trip.to+'；撤退或戰敗留在'+trip.from+'。');
})();
