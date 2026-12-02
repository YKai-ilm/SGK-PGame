'use strict';
// Shared city dialogue, with Swallow-only travel, combat and lodging adapters.
(()=>{
 const g=FiveVFiveGame,key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const write=p=>localStorage.setItem(key,JSON.stringify(p));
 function prepareWallet(){SwallowCampaign.syncParty();const s=g.read(),p=read();SharedWallet.init(p).coins=s.coins;s.villageCoinsReceived=s.coins;write(p);localStorage.setItem(g.key,JSON.stringify(s));}
 for(const name of ['advance','repair','formArmy','recruitMi']){const original=GrainQuest[name];GrainQuest[name]=(...args)=>{prepareWallet();const result=original(...args);SwallowCampaign.syncParty();return result;};}
 for(const name of ['advance','collect']){const original=YellowQuest[name];YellowQuest[name]=(...args)=>{prepareWallet();const result=original(...args);SwallowCampaign.syncParty();return result;};}
 for(const name of ['advance','collect']){const original=HanQuest[name];HanQuest[name]=(...args)=>{prepareWallet();const result=original(...args);SwallowCampaign.syncParty();return result;};}
 const freeAvailable=()=>{const city=JSON.parse(localStorage.getItem(cityKey)||'{}');return !!city.flags?.steward&&!city.flags?.slept&&!g.read().townLodging?.freeUsed;};
 const quote=()=>{const s=g.read(),count=new Set([...s.party.map(u=>u.name),...Object.values(s.support||{}).filter(Boolean)]).size;return {base:20,perMember:2,count,total:20+count*2};};
 window.TownLodging={quote,freeAvailable,pending:()=>g.read().townLodging?.pending||null,
  begin:async expected=>{const s=g.read();if(s.battle)throw Error('請先結束戰鬥');if(s.townLodging?.pending)return s.townLodging.pending;const q=quote(),free=freeAvailable(),cost=free?0:q.total;if(cost!==expected)throw Error('住宿費已變動，請重新確認');if(s.coins<cost)throw Error('金幣不足');const stay={id:crypto.randomUUID(),free,cost};s.coins-=cost;s.townLodging??={};s.townLodging.pending=stay;if(free)s.townLodging.freeUsed=true;localStorage.setItem(g.key,JSON.stringify(s));return stay;},
  complete:async id=>{const s=g.read();if(s.townLodging?.pending?.id!==id)return false;for(const u of [...s.party,...Object.values(s.reserves||{})])if(u.hp>0)u.hp=u.max;s.sp=s.spMax;s.townLodging.pending=null;localStorage.setItem(g.key,JSON.stringify(s));return true;}};
 window.WorldTravel={enabled:()=>true,consumeArrival:()=>false,recordScene:()=>{},arrive:town=>{if(!['徐州','長社','廣宗'].includes(town))return;const s=g.read();s.world={...s.world,current:town};localStorage.setItem(g.key,JSON.stringify(s));},unlocked:town=>town==='徐州'||town==='長社'&&HanQuest.progress().dispatched,open:town=>{if(town)WorldTravel.arrive(town);location.href='三國大地圖.html';}};
 window.RegionalSweep={option:(town='徐州')=>['掃蕩賊寇',()=>{SwallowCampaign.syncParty();const s=g.read();s.scene=town;localStorage.setItem(g.key,JSON.stringify(s));g.sweep();const next=g.read();next.battle.returnPage=town==='徐州'?'徐州劇情.html':'漢軍會師.html';localStorage.setItem(g.key,JSON.stringify(next));location.href='index.html?campaign=1';}]};
 window.SceneTest={active:()=>false,holdNavigation:url=>{if(url.startsWith('戰場直版.html')){const q=new URL(url,location.href).searchParams;if(q.has('grainBattle')){SwallowCampaign.syncParty();g.beginGrain(q.get('grainBattle'),q.get('run'));location.href='index.html?campaign=1';}else if(q.has('hanBattle')){SwallowCampaign.syncParty();g.beginHan(q.get('hanBattle'),q.get('run'));location.href='index.html?campaign=1';}else if(q.has('yellowBattle')){SwallowCampaign.syncParty();g.beginYellow(q.get('yellowBattle'),q.get('run'));location.href='index.html?campaign=1';}else alert('這段後續戰鬥尚在銜接；目前進度已保存。');return true;}if(!url.includes('.html')&&!(['盧植軍營','廣宗敵陣','廣宗外圍','長社','長社營地','長社側翼','驛道探訊','南陽軍前','返回徐州','廣宗',...['役所','縣衙','驛站','客棧','道具鋪','武器鋪','防具鋪','編輯所'].map(n=>'長社・'+n),'內城','城西','城主府','役所','客棧','酒樓','武器店','防具店','道具店','編輯所','訓練店','驛站','糜家','曹豹家','藥師家','糧道谷關','茶站','盜糧匪寨','離開徐州城','返回徐州城','前往黃巾前線','前線營地','黃巾前哨','黃巾主營']).includes(url)){alert('這段後續場景尚在銜接；目前進度已保存。');return true;}if(/^(討董會盟|字卡泡泡球|雲龍山場景預覽).*\.html/.test(url)){alert('這段內容尚在銜接；目前進度已保存。');return true;}return false;}};
 // Preserve the next chapter until its battle adapter is ready.
 const wanNpc=WanQuestUI.npc;WanQuestUI.npc=id=>!WanQuest.progress().ordered?false:wanNpc(id);
 SwallowCampaign.syncParty();
 const s=g.read();if(s.battle)location.replace('index.html?campaign=1');else if(!['徐州','長社','廣宗'].includes(g.worldCurrent(s)))location.replace('三國大地圖.html');
})();
