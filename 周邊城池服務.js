'use strict';
window.PeripheralTownServices=(()=>{
 const swallow=()=>window.SWALLOW_CAMPAIGN===true,profileKey=()=> (swallow()?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1';
 const profile=()=>JSON.parse(localStorage.getItem(profileKey())||'{}');
 const write=p=>localStorage.setItem(profileKey(),JSON.stringify(p));
 const data=()=>window.PeripheralTownData;
 function retail(city){const d=data()?.byId(city);if(!d)return null;const s=window.TownItemShop?.supplyState()||{chapter:1,formed:false};return {tier:s.chapter>=7?3:s.chapter>=4?2:s.formed?1:0,weapons:d.weapons,goods:swallow()?[{id:'redHeartPill',name:'赤心丹',price:30}]:[],horse:s.formed?'驛馬':null};}
 function quote(city){if(!data().byId(city))throw Error('找不到城內住宿。');const p=profile(),s=swallow()?FiveVFiveGame.read():p,slots=swallow()?[...s.party.map(u=>u.name),...Object.values(s.support||{}).filter(Boolean)]:(p.teams?.['story:'+(p.storyFaction||'蜀')]?.slots||[]).slice(0,7);const count=new Set(slots.filter(Boolean)).size;return {base:22,perMember:2,count,total:22+count*2};}
 async function stay(city,expected){const run=()=>{const q=quote(city);if(q.total!==expected)throw Error('住宿費已變動，請重新確認。');const p=profile(),s=swallow()?FiveVFiveGame.read():p;if(s.battle||s.journey)throw Error('請先結束戰鬥或行程。');const wallet=swallow()?s:SharedWallet.init(s);if(wallet.coins<q.total)throw Error('金幣不足。');wallet.coins-=q.total;
  if(swallow()){for(const u of [...s.party,...Object.values(s.reserves||{})])if(u.hp>0)u.hp=u.max;s.sp=s.spMax;localStorage.setItem(FiveVFiveGame.key,JSON.stringify(s));}else{s.storyMorale={...s.storyMorale,value:100};write(s);}return q;};return window.navigator?.locks?navigator.locks.request('peripheral-town-lodging',run):run();}
 return {profileKey,profile,write,retail,quote,stay};
})();
