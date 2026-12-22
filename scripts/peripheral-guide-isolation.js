'use strict';
// This file is loaded only in handbook copies, before all store/game modules.
(()=>{
 const store=window.sessionStorage,prefix='sgk-guide-peripheral-'+window.GUIDE_EDITION+':';
 const sandbox={getItem:k=>store.getItem(prefix+k),setItem:(k,v)=>store.setItem(prefix+k,String(v)),removeItem:k=>store.removeItem(prefix+k),clear:()=>{for(let i=store.length-1;i>=0;i--){const k=store.key(i);if(k.startsWith(prefix))store.removeItem(k);}},key:i=>Object.keys(store).filter(k=>k.startsWith(prefix))[i]?.slice(prefix.length)};
 Object.defineProperty(window,'localStorage',{value:sandbox});window.PERIPHERAL_GUIDE=true;window.SWALLOW_CAMPAIGN=window.GUIDE_EDITION==='swallow';
 const pk=(SWALLOW_CAMPAIGN?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',gk='sgk-peripheral-guide-game';
 function seed(chapter=2){sandbox.clear();sandbox.setItem(pk,JSON.stringify({mode:'story',storyFaction:'蜀',storyEvents:{grainRoute:{armyFormed:true},shopSupply:{蜀:{chapter}}},teams:{'story:蜀':{slots:['劉備','關羽','張飛']}},unlocks:{story:{heroes:['劉備','關羽','張飛']}},rewards:{wallet:{coins:3000,diamonds:0}},storyMorale:{value:42},storyItems:{},worldTravel:{current:'徐州'}}));sandbox.setItem(gk,JSON.stringify({coins:3000,sp:4,spMax:20,party:[{name:'劉備',hp:40,max:100},{name:'關羽',hp:70,max:100},{name:'張飛',hp:0,max:100}],reserves:{},items:{},equipment:{story:{items:[],loadouts:{}}},world:{current:'徐州'}}));}
 if(!sandbox.getItem(pk))seed();window.resetPeripheralGuide=seed;
 if(SWALLOW_CAMPAIGN)window.FiveVFiveGame={key:gk,read:()=>JSON.parse(sandbox.getItem(gk)),worldCurrent:s=>(s||FiveVFiveGame.read()).world.current,items:{redHeartPill:{description:'恢復單名存活武將的生命。'}}};
})();
