'use strict';
window.MineTravel=(()=>{
 const key='three-kingdoms-interface-preview-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 function valid(from,to){return from!==to&&(from==='宛城外圍'&&to==='礦洞入口'||!!window.WanMineScenes?.[from]?.exits.some(e=>e[0]===to));}
 function trip(){return read().mineTrip||null;}
 function begin(from,to){if(!valid(from,to)||!WanQuest.canEnter('礦洞入口'))throw Error('此礦洞路口尚未開放');const p=read();if(p.mineTrip)return p.mineTrip;const id=crypto.randomUUID();p.mineTrip={id,from,to,outcome:null,enemies:EncounterRules.mine(p,id)};if((p.caveWard||0)>0){p.caveWard--;p.mineTrip.outcome='protected';}localStorage.setItem(key,JSON.stringify(p));return p.mineTrip;}
 function finish(id,outcome){if(!['victory','defeat','retreat'].includes(outcome))throw Error('戰鬥結果無效');const p=read(),t=p.mineTrip;if(!t||t.id!==id)return false;if(t.outcome)return t.outcome===outcome;t.outcome=outcome;if(outcome==='victory'){const wallet=SharedWallet.init(p);wallet.coins+=t.enemies?t.enemies.count*2+t.enemies.officers.length*4:8;if(t.enemies)EncounterRules.award(p,id,t.enemies.officers,t.enemies.eligible||[]);}localStorage.setItem(key,JSON.stringify(p));return true;}
 function battleURL(t){return '戰場直版.html?mineBattle='+encodeURIComponent(t.id)+'&returnTo='+encodeURIComponent('漢軍會師.html');}
 function resume(state,save){const g=window.SWALLOW_CAMPAIGN&&window.FiveVFiveGame;if(g){const s=g.read();if(s.battle?.mineTrip){location.replace('index.html?campaign=1');return true;}if(s.mineArrival){state.scene=s.mineArrival.to;state.active=null;save();g.ackMineArrival(s.mineArrival.id);}return false;}const t=trip();if(!t)return false;if(!t.outcome){location.replace(battleURL(t));return true;}state.scene=['victory','protected'].includes(t.outcome)?t.to:t.from;state.active=null;save();const p=read();if(p.mineTrip?.id===t.id){delete p.mineTrip;localStorage.setItem(key,JSON.stringify(p));}return false;}
 function go(from,to,state,save,render){if(!valid(from,to))return false;if(window.SWALLOW_CAMPAIGN){SwallowCampaign.syncParty();FiveVFiveGame.beginMineMove(from,to);if(FiveVFiveGame.read().battle){location.href='index.html?campaign=1';return true;}resume(state,save);render();return true;}const t=begin(from,to);if(t.outcome==='protected'){resume(state,save);render();}else location.href=battleURL(t);return true;}
 return {valid,trip,begin,finish,battleURL,resume,go};
})();
