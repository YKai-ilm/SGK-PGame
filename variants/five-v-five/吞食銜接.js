'use strict';
window.SwallowCampaign=(()=>{
 const profileKey='sgk-swallow-interface-preview-v1',storyKey='sgk-swallow-taoyuan-dialogue-v1';
 const profile=()=>JSON.parse(localStorage.getItem(profileKey)||'{}'),story=()=>JSON.parse(localStorage.getItem(storyKey)||'null');
 function syncParty(){const s=FiveVFiveGame.read(),before=JSON.stringify(s),p=story(),snapshot=profile();for(const name of s.battle?.fivePasses?[]:p?.party||[]){if(!s.party.some(u=>u.name===name)&&!s.reserves?.[name]&&['關羽','張飛'].includes(name)){const i=name==='關羽'?1:2;const officer={name,max:260+i*15,hp:260+i*15,attack:80+i*3,speed:10+i,xp:0};if(s.party.length<5)s.party.push(officer);else{(s.reserves??={})[name]=officer;}}}if(s.formationOrder.length!==s.party.length)s.formationOrder=s.party.map((_,i)=>i);const wallet=snapshot.rewards?.wallet?.coins||0,pass=s.battle?.bowangClassic||s.battle?.fivePasses||s.battle?.beihaiRescue||s.battle?.unification||s.battle?.wuzhangHandover||s.battle?.wuduRegisters||s.battle?.chencangReturn||s.battle?.jietingPlans||s.battle?.qishanExpedition||s.battle?.lushuiTriage||s.battle?.nanzhongReunion||s.battle?.southernAccord||s.battle?.yilingRetreat||s.battle?.maichengRoutes||s.battle?.xiangfanLetters||s.battle?.hanshuiCamp||s.battle?.dingjunOrders||s.battle?.yangpingFreight||s.battle?.chengduSeal||s.battle?.bajunParley||s.battle?.luochengSignal||s.battle?.jiamengRelief||s.battle?.changshaNegotiation||s.battle?.southernValley||s.battle?.redCliffsEscort||s.battle?.changbanRescue||s.battle?.xinyeRetreat||s.battle?.guchengDrums||s.battle?.xuzhouSplit||s.battle?.xiapiGate||s.battle?.sishuiEvac||s.battle?.whiteWolf||s.battle?.dongSishui||s.battle?.dongHulao;const passKey=s.battle?.fivePasses?'fivePasses':s.battle?.beihaiRescue?'beihaiRescue':s.battle?.unification?'unification':s.battle?.wuzhangHandover?"wuzhangHandover":s.battle?.wuduRegisters?"wuduRegisters":s.battle?.chencangReturn?"chencangReturn":s.battle?.jietingPlans?"jietingPlans":s.battle?.qishanExpedition?"qishanExpedition":s.battle?.lushuiTriage?"lushuiTriage":s.battle?.nanzhongReunion?"nanzhongReunion":s.battle?.southernAccord?"southernAccord":s.battle?.yilingRetreat?"yilingRetreat":s.battle?.maichengRoutes?"maichengRoutes":s.battle?.xiangfanLetters?"xiangfanLetters":s.battle?.hanshuiCamp?"hanshuiCamp":s.battle?.dingjunOrders?"dingjunOrders":s.battle?.yangpingFreight?"yangpingFreight":s.battle?.chengduSeal?"chengduSeal":s.battle?.bajunParley?"bajunParley":s.battle?.luochengSignal?"luochengSignal":s.battle?.jiamengRelief?"jiamengRelief":s.battle?.changshaNegotiation?"changshaNegotiation":s.battle?.southernValley?"southernValley":s.battle?.redCliffsEscort?"redCliffsEscort":s.battle?.changbanRescue?"changbanRescue":s.battle?.xinyeRetreat?"xinyeRetreat":s.battle?.guchengDrums?"guchengDrums":s.battle?.xuzhouSplit?"xuzhouSplit":s.battle?.xiapiGate?"xiapiWatergate":s.battle?.sishuiEvac?"xuzhouEvacuation":s.battle?.whiteWolf?"northEscort":s.battle?.dongHulao?"dongHulao":"dongSishui";const alreadySettled=s.battle?.bowangClassic?window.XinyeClassic?.progress('bowang').last?.runId===pass.runId:pass&&snapshot.storyEvents?.[passKey]?.last?.runId===pass.runId;const received=alreadySettled?s.coins:s.villageCoinsReceived||0;if(alreadySettled)s.villageCoinsReceived=s.coins;if(wallet!==received){s.coins+=wallet-received;s.villageCoinsReceived=wallet;}const diamonds=snapshot.rewards?.wallet?.diamonds||0,got=s.villageDiamondsReceived||0;if(diamonds>got){s.diamonds=(s.diamonds||0)+diamonds-got;s.villageDiamondsReceived=diamonds;}s.storyItemsReceived??={};for(const id of Object.keys(FiveVFiveGame.items)){const total=snapshot.storyItems?.[id]||0,received=s.storyItemsReceived[id]||0;if(total>received)s.items[id]=(s.items[id]||0)+total-received;s.storyItemsReceived[id]=total;}const xp=snapshot.chests?.story?.trainingXP||0;s.trainingXP=(s.trainingXP||0)+Math.max(0,xp-(s.storyXPReceived||0));s.storyXPReceived=xp;s.shop??={};s.shop.heroes??=[];s.shop.fragments??={};s.officerLootReceived??={};for(const [id,r]of Object.entries(snapshot.officerEncounterReceipts||{})){const totals={};for(const d of r.fragments||[])totals[d.name]=(totals[d.name]||0)+d.count;const got=s.officerLootReceived[id]??={};for(const [name,n]of Object.entries(totals)){s.shop.fragments[name]=(s.shop.fragments[name]||0)+Math.max(0,n-(got[name]||0));got[name]=n;}}for(const n of snapshot.unlocks?.story?.heroes||[])if(!s.shop.heroes.includes(n))s.shop.heroes.push(n);const history=snapshot.rewards?.history||[];s.achievementChestClaims??=[];s.shop.boxes??={};for(const r of history){if(!r.chestRewardKey||!Number.isSafeInteger(r.chestCount)||r.chestCount<=0||s.achievementChestClaims.includes(r.chestRewardKey))continue;const next=(s.shop.boxes[2]||0)+r.chestCount;if(!Number.isSafeInteger(next))continue;s.shop.boxes[2]=next;s.achievementChestClaims.push(r.chestRewardKey);}if(JSON.stringify(s)!==before)window.SwallowGrowth?.sync(s);const saved=JSON.stringify(s);if(saved!==localStorage.getItem(FiveVFiveGame.key))localStorage.setItem(FiveVFiveGame.key,saved);return s;}
 function achievementProfile(s=FiveVFiveGame.read()){const p=profile();p.mode='story';p.teams??={};p.tutorial??={status:'skipped'};p.unlocks??={};p.unlocks.story??={heroes:[],letters:[]};p.unlocks.battle??={heroes:[],letters:[]};p.unlocks.story.heroes=[...new Set([...p.unlocks.story.heroes,...(s.shop?.heroes||[]),...s.party.map(u=>u.name),...Object.keys(s.reserves||{})])].filter(name=>!window.SwallowGrowth?.storyOnly(name,s,p));return p;}
 function claimAchievement(id){const g=FiveVFiveGame;if(g.read().battle)throw Error('請先結束戰鬥再領取成就');const p=achievementProfile(),row=ProgressRewards.rows(p).find(x=>x.id===id&&x.kind==='achievement');if(!row)return null;const r=ProgressRewards.claim(p,id);if(!r)return null;localStorage.setItem(profileKey,JSON.stringify(p));syncParty();return r;}
 function battle(kind){syncParty();FiveVFiveGame.beginVillage(kind);location.href='index.html?campaign=1';}
 function recordSweep(b){if(!b?.outcome||!['victory','defeat'].includes(b.outcome)||(b.kind!=='sweep'&&b.village!=='sweep'))return;const p=profile(),t=p.storyEvents?.threeZhang;if(!t?.chapterCompleted||t.zhangLiangChoice!=='spare'||t.zhangBaoChoice!=='spare'||p.storyEvents?.gebei?.started)return;const w=p.storyEvents.threeLordsWait??={count:0};w.runs??=[];if(w.count>=10||w.runs.includes(b.id))return;w.runs.push(b.id);w.count=Math.min(10,(w.count||0)+1);if(w.count===10)w.reportReady=true;p.mode='story';localStorage.setItem(profileKey,JSON.stringify(p));}
 function settleOfficerLoot(b){if(b?.unification||b?.wuzhangHandover||b?.wuduRegisters||b?.chencangReturn||b?.jietingPlans||b?.qishanExpedition||b?.lushuiTriage||b?.nanzhongReunion||b?.southernAccord||b?.yilingRetreat||b?.maichengRoutes||b?.xiangfanLetters||b?.hanshuiCamp||b?.dingjunOrders||b?.yangpingFreight||b?.chengduSeal||b?.bajunParley||b?.luochengSignal||b?.jiamengRelief||b?.changshaNegotiation||b?.southernValley||b?.redCliffsEscort||b?.changbanRescue||b?.xinyeRetreat||b?.guchengDrums||b?.xuzhouSplit||b?.xiapiGate||b?.sishuiEvac||b?.whiteWolf||b?.dongHulao||b?.dongSishui||b?.outcome!=='victory'||!window.EncounterRules||profile().officerEncounterReceipts?.[b.id])return;const p=profile();EncounterRules.award(p,b.id,b.officerLootNames||[],b.eligibleOfficers||[],{story:b.kind==='story'||!!b.flameCave||!!b.zhaoCave});localStorage.setItem(profileKey,JSON.stringify(p));syncParty();}
 function settle(){const g=FiveVFiveGame,s=g.read(),b=s.battle;settleOfficerLoot(b);recordSweep(b);if(b?.unification&&b.outcome){const m=window.UnificationUI,{stage,runId}=b.unification;if(!m?.settle(stage,runId,b.outcome,s.coins)||!m.land(stage,runId,b.outcome))throw Error('續篇戰後回條不符，尚未離開戰場。');s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;}if(b?.wuzhangHandover&&b.outcome){
  const m=window.WuzhangHandover,id=b.wuzhangHandover.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('本站戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.wuduRegisters&&b.outcome){
  const m=window.WuduRegisters,id=b.wuduRegisters.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('本站戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.chencangReturn&&b.outcome){
  const m=window.ChencangReturn,id=b.chencangReturn.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('本站戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.jietingPlans&&b.outcome){
  const m=window.JietingPlans,id=b.jietingPlans.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('本站戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.qishanExpedition&&b.outcome){
  const m=window.QishanExpedition,id=b.qishanExpedition.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('祁山前軍的戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.lushuiTriage&&b.outcome){
  const m=window.LushuiTriage,id=b.lushuiTriage.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('瀘水採診戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.nanzhongReunion&&b.outcome){
  const m=window.NanzhongReunion,id=b.nanzhongReunion.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('山寨再會戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.southernAccord&&b.outcome){
  const m=window.SouthernAccord,id=b.southernAccord.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('七縱定盟戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.yilingRetreat&&b.outcome){
  const m=window.YilingRetreat,id=b.yilingRetreat.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('夷陵山林戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.maichengRoutes&&b.outcome){
  const m=window.MaichengRoutes,id=b.maichengRoutes.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('麥城戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.xiangfanLetters&&b.outcome){
  const m=window.XiangfanLetters,id=b.xiangfanLetters.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('襄樊外圍戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.hanshuiCamp&&b.outcome){
  const m=window.HanshuiCamp,id=b.hanshuiCamp.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('漢水蜀營戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.dingjunOrders&&b.outcome){
  const m=window.DingjunOrders,id=b.dingjunOrders.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('定軍山戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.yangpingFreight&&b.outcome){
  const m=window.YangpingFreight,id=b.yangpingFreight.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('陽平谷口戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.chengduSeal&&b.outcome){
  const m=window.ChengduSeal,id=b.chengduSeal.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('成都城郊戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.bajunParley&&b.outcome){
  const m=window.BajunParley,id=b.bajunParley.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('巴郡江岸戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.luochengSignal&&b.outcome){
  const m=window.LuochengSignal,id=b.luochengSignal.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('雒城山徑戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.jiamengRelief&&b.outcome){
  const m=window.JiamengRelief,id=b.jiamengRelief.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('葭萌關道戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.changshaNegotiation&&b.outcome){
  const m=window.ChangshaNegotiation,id=b.changshaNegotiation.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('長沙城外戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.southernValley&&b.outcome){
  const m=window.SouthernValley,id=b.southernValley.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('荊南河谷戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.redCliffsEscort&&b.outcome){
  const m=window.RedCliffsEscort,id=b.redCliffsEscort.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('赤壁水寨戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.changbanRescue&&b.outcome){
  const m=window.ChangbanRescue,id=b.changbanRescue.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('長坂坡下戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.xinyeRetreat&&b.outcome){
  const m=window.XinyeRetreat,id=b.xinyeRetreat.runId;
  if(!m?.settle(id,b.outcome,s.coins)||!m.land(id,b.outcome))throw Error('新野南道戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.guchengDrums&&b.outcome){
  const mission=window.GuchengDrums,id=b.guchengDrums.runId;
  if(!mission?.settle(id,b.outcome,s.coins)||!mission.land(id,b.outcome))throw Error('古城西門戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.xuzhouSplit&&b.outcome){
  const route=window.XuzhouSplit,id=b.xuzhouSplit.runId;
  if(!route?.settle(id,b.outcome,s.coins)||!route.land(id,b.outcome))throw Error('徐州外驛戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.xiapiGate&&b.outcome){
  const gate=window.XiapiGate,id=b.xiapiGate.runId;
  if(!gate?.settle(id,b.outcome,s.coins)||!gate.land(id,b.outcome))throw Error('下邳水門戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.sishuiEvac&&b.outcome){
  const e=window.SishuiEvac,id=b.sishuiEvac.runId;
  if(!e?.settle(id,b.outcome,s.coins)||!e.land(id,b.outcome))throw Error('泗水撤民戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.fivePasses&&b.outcome){const q=window.FivePasses,id=b.fivePasses.runId;if(!q?.settle(id,b.outcome,s.coins)||!q.land(id,b.outcome))throw Error('五關戰後紀錄不符。');s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.bowangClassic&&b.outcome){const q=window.XinyeClassic,id=b.bowangClassic.runId;if(!q?.settle(id,b.outcome,s.coins)||!q.land(id,b.outcome))throw Error('博望戰後紀錄不符。');s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.beihaiRescue&&b.outcome){
 const q=window.BeihaiRescue,id=b.beihaiRescue.runId;if(!q?.settle(id,b.outcome,s.coins)||!q.land(id,b.outcome))throw Error('北海解圍戰後紀錄不符。');s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.whiteWolf&&b.outcome){
  const w=window.WhiteWolf,id=b.whiteWolf.runId;
  if(!w?.settle(id,b.outcome,s.coins)||!w.land(id,b.outcome))throw Error('白狼護民戰後紀錄不符，尚未離開戰場。');
  s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;
 }if(b?.dongHulao&&b.outcome){if(!window.DongHulao?.settle(b.dongHulao.runId,b.outcome,s.coins))throw Error("虎牢戰後紀錄不符，尚未離開戰場。");s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;}if(b?.dongSishui&&b.outcome){if(!window.DongSishui?.settle(b.dongSishui.runId,b.outcome,s.coins))throw Error('汜水戰後紀錄不符，尚未離開戰場。');s.villageCoinsReceived=s.coins;localStorage.setItem(g.key,JSON.stringify(s));return;}if(b?.dong&&b.outcome){if(!window.DongRelief)throw Error('接應任務尚未載入，請重新整理');const p=profile();p.rewards??={};p.rewards.wallet??={coins:0,diamonds:0};p.rewards.wallet.coins=s.coins;s.villageCoinsReceived=s.coins;localStorage.setItem(profileKey,JSON.stringify(p));localStorage.setItem(g.key,JSON.stringify(s));if(!DongRelief.complete(b.dong.runId,b.outcome==='victory',b.outcome))throw Error('接應任務回報不符');syncParty();return;}if(b?.yunlong){if(b.outcome==='victory'){const p=profile();p.storyEvents??={};p.storyEvents.yunlongBanditsDefeated??={runId:b.id,at:Date.now()};localStorage.setItem(profileKey,JSON.stringify(p));}return;}if((b?.lords||b?.quyang||b?.guang)&&b.outcome||(b?.wan||b?.han||b?.yellow)&&b.outcome==='victory'){const quest=b.lords?window.ThreeLordsQuest:b.quyang||b.guang?window.ThreeZhangQuest:b.wan?window.WanQuest:b.han?window.HanQuest:window.YellowQuest,mission=b.lords||b.quyang||b.guang||b.wan||b.han||b.yellow;if(!quest)throw Error('戰後回報尚未載入，請重新整理後再試');const p=profile();p.rewards??={};p.rewards.wallet??={coins:0,diamonds:0};p.rewards.wallet.coins=s.coins;s.villageCoinsReceived=s.coins;localStorage.setItem(profileKey,JSON.stringify(p));localStorage.setItem(g.key,JSON.stringify(s));if(!(b.lords?quest.complete(mission.runId,b.outcome==='victory',b.outcome):b.quyang?quest.completeQuyang(mission.runId,b.outcome==='victory',b.outcome):b.guang?quest.complete(mission.runId,b.outcome==='victory',b.outcome):b.wan?quest.complete(mission.runId,mission.route,mission.stage):quest.complete(mission.kind,mission.runId)))throw Error('戰後任務紀錄不符，尚未離開戰鬥');if(b.wan?.version===2&&!b.wan.rewardNotice){const next=g.read();next.battle.wan.rewardNotice=true;next.battle.log.push(b.wan.stage==='han'?'宛城首戰獎勵：金幣150、赤心丹2顆。返回城門接續劇情。':'宛城攻城獎勵：金幣400、環首刀、厚布衣、赤心丹5顆。');localStorage.setItem(g.key,JSON.stringify(next));}if(b.wan||b.guang){const p=profile();p.mode='story';p.teams??={};p.tutorial??={status:'skipped'};p.unlocks??={};for(const mode of ['story','battle'])p.unlocks[mode]??={heroes:[],letters:[]};const reward=ProgressRewards.claim(p,b.guang?'tenfold-2':'tenfold-1');if(reward){localStorage.setItem(profileKey,JSON.stringify(p));const next=g.read();next.battle.log.push('取得成就：'+reward.name+'，鑽石20與自由屬性卡（低）1張。');localStorage.setItem(g.key,JSON.stringify(next));}}syncParty();return;}if(b?.grain&&b.outcome==='victory'){const p=profile(),q=p.storyEvents?.grainRoute;if(q?.pending?.runId===b.grain.runId&&q.pending.kind===b.grain.kind){q[b.grain.kind+'Won']=true;q[b.grain.kind+'Run']=b.grain.runId;delete q.pending;localStorage.setItem(profileKey,JSON.stringify(p));}return;}if(!b?.village||b.outcome!=='victory')return;if(b.village==='sweep'){const key='sgk-swallow-village-journey-v1',d=JSON.parse(localStorage.getItem(key)||'{}');d.wins??=[];if(!d.wins.includes(b.id)){d.wins.push(b.id);localStorage.setItem(key,JSON.stringify(d));}}else{const p=profile();p.storyEvents??={};p.storyEvents[b.village==='defense'?'villageDefense':'villageRescue']??={runId:b.id,at:Date.now()};localStorage.setItem(profileKey,JSON.stringify(p));}}
 function travelSupply(from,to){syncParty();const before=FiveVFiveGame.read().supplyNotice?.at;FiveVFiveGame.travelSupply(from,to);const notice=FiveVFiveGame.read().supplyNotice;if(notice&&notice.at!==before)setTimeout(()=>{const hint=document.getElementById('hint');if(hint)hint.textContent+=' '+notice.text;},0);}
 return {settleOfficerLoot,recordSweep,profile,story,syncParty,achievementProfile,claimAchievement,battle,settle,travelSupply};
})();
if(document.getElementById('hotspots')&&document.getElementById('goXuzhou')){
 const canRest=()=>{const s=FiveVFiveGame.read();return !s.battle&&(s.sp<s.spMax||s.party.some(u=>u.hp>0&&u.hp<u.max));};
 window.StoryMorale={...window.StoryMorale,canHomeRest:canRest,restAtHome:()=>{if(!canRest())return false;const g=FiveVFiveGame,s=g.read();for(const u of s.party)if(u.hp>0)u.hp=u.max;s.sp=s.spMax;localStorage.setItem(g.key,JSON.stringify(s));return true;}};
 // Reuse the original village script and dialogue; only route combat and storage separately.
 window.WorldTravel={enabled:()=>true,open:()=>{const s=FiveVFiveGame.read();if(s.battle){location.href='index.html?campaign=1';return;}const story=SwallowCampaign.story();if(story?.active){alert('請先結束劇情對話');return;}location.href='三國大地圖.html';},recordScene:()=>{},consumeArrival:()=>false};const current=FiveVFiveGame.read();if(current.journey||FiveVFiveGame.worldCurrent(current)!=='桃源村')location.replace('三國大地圖.html');
 window.RegionalSweep={start:()=>SwallowCampaign.battle('sweep')};
 window.SceneTest={active:()=>false,holdNavigation:url=>{if(url.includes('villageDefense=1')){SwallowCampaign.battle('defense');return true;}if(url.includes('villageRescue=1')){SwallowCampaign.battle('rescue');return true;}if(url==='徐州城入口.html'){if(!VillageJourney.visit())return true;const s=FiveVFiveGame.read();s.world={...s.world,current:'徐州'};s.scene='徐州';localStorage.setItem(FiveVFiveGame.key,JSON.stringify(s));location.href='徐州劇情.html';return true;}return false;}};
}
