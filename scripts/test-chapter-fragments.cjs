const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');let party=[];const c={window:null,crypto:require('crypto').webcrypto,localStorage:{getItem:()=>JSON.stringify({party})}};c.window=c;c.OFFICER_PROPOSAL={entries:[]};vm.createContext(c);for(const f of ['共用錢包.js','寶箱系統.js','玩家武將.js','任務成就.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);const R=c.ProgressRewards,P=c.PlayerOfficer;
const fresh=()=>{const s={mode:'story',tutorial:{status:'skipped'},teams:{},storyEvents:{}};P.create(s,'測試將','全能');R.init(s);return s;};let s=fresh();assert.equal(R.claim(s,'chapter-1'),null);assert.equal(R.claim(s,'chapter-1-1'),null);party=['關羽'];assert.equal(R.claim(s,'chapter-1-1'),null);party=['關羽','張飛'];assert.equal(R.claim(s,'chapter-1-1').playerFragments,10);assert.equal(R.claim(s,'chapter-1-1'),null);party=[];s.storyEvents.peachOath=true;s.rewards.claims['peachOath:diamonds-v1']={diamonds:2};assert.equal(R.claim(s,'chapter-1-2').playerFragments,10);assert.equal(R.claim(s,'peachOath'),null);assert.equal(R.claim(s,'chapter-1'),null);s.rewards.claims.taoyuanMotherFarewell={items:['木劍']};assert.equal(R.claim(s,'chapter-1-3').playerFragments,10);assert.equal(R.claim(s,'chapter-1').playerFragments,20);assert.equal(s.playerOfficer.fragments,50);assert.equal(s.rewards.wallet.diamonds,0);assert.equal(s.rewards.wallet.coins,0);
for(const q of [{rescued:true},{chestOpened:true},{completed:true}]){s.storyEvents.yunlongRescue=q;assert.equal(R.claim(s,'chapter-2-4'),null);}s.storyEvents.yunlongRescue={completed:true,bookGiven:true};assert.equal(R.claim(s,'chapter-2-4').playerFragments,10);s=JSON.parse(JSON.stringify(s));for(const id of ['chapter-1-1','chapter-1-2','chapter-1-3','chapter-1','chapter-2-4'])assert.equal(R.claim(s,id),null);assert.equal(s.playerOfficer.fragments,60);s.mode='battle';assert(!R.rows(s).some(x=>x.playerFragments));
const old=fresh();old.storyEvents.peachOath=true;old.rewards.history.push({key:'chapter:1-2:player-fragments-v1'});assert.equal(R.claim(old,'chapter-1-2'),null);assert.equal(R.claim(old,'chapter-1-1').playerFragments,10);delete old.playerOfficer;assert(!R.rows(old).some(x=>x.playerFragments));console.log('PASS chapter boundaries, 10/20 fragments, old-save eligibility, independent prior rewards, no early Huatuo award, reload/history deduplication and battle isolation');

// Grain rewards require the final report, not either battle or the cart handoff.
{
 const state=fresh(),g=state.storyEvents.grainRoute={};
 const stages=[['routeKnown','明叔'],['heardMing','開始救援'],['rescueWon','領取贈禮'],['captainGift','報平安'],['reported','客棧'],['trailKnown','確認糧車標記'],['marksKnown','擊退鄧茂'],['campWon','查看黑風寨'],['cargoChecked','安排接運'],['cargoVerified','最後覆命']];
 for(const [flag,hint] of stages){g[flag]=true;const row=R.rows(state).find(x=>x.id==='chapter-2-1');assert(row.desc.includes(hint),flag);assert.equal(row.value,0);assert.equal(R.claim(state,'chapter-2-1'),null);}
 g.completed=true;assert.match(R.rows(state).find(x=>x.id==='chapter-2-1').desc,/運糧護衛已完成/);
 assert.equal(R.claim(state,'chapter-2-1').playerFragments,10);assert.equal(state.playerOfficer.fragments,10);
 const restored=JSON.parse(JSON.stringify(state));assert.equal(R.claim(restored,'chapter-2-1'),null);assert.equal(restored.playerOfficer.fragments,10);
 delete restored.rewards.claims['chapter:2-1:player-fragments-v1'];assert.equal(R.claim(restored,'chapter-2-1'),null);
 restored.mode='battle';assert(!R.rows(restored).some(x=>x.id==='chapter-2-1'));
 console.log('PASS grain objectives, final-report reward boundary, 10 fragments once, history fallback and mode isolation');
}

{const s=fresh();s.storyEvents.grainRoute={completed:true};assert.equal(R.claim(s,'chapter-2-2'),null);s.storyEvents.grainRoute.armyFormed=true;assert.equal(R.claim(s,'chapter-2-2').playerFragments,10);assert.equal(R.claim(s,'chapter-2-2'),null);}

{const s=fresh();s.storyEvents.grainRoute={completed:true,armyFormed:true};assert.equal(R.claim(s,'chapter-2-3'),null);s.storyEvents.grainRoute.miRecruited=true;assert.equal(R.claim(s,'chapter-2-3').playerFragments,10);assert.equal(R.claim(s,'chapter-2-3'),null);}

{
 const state=fresh();state.storyEvents.peachOath=true;state.rewards.claims.taoyuanMotherFarewell={};
 const row=R.rows(state).find(x=>x.id==='chapter-1');assert.equal(row.chestCount,1);assert.equal(row.playerFragments,20);
 const receipt=R.claim(state,'chapter-1');assert.equal(receipt.chestCount,1);assert.equal(state.chests.shared.boxes[2],1);assert.equal(R.claim(state,'chapter-1'),null);
 const restored=JSON.parse(JSON.stringify(state));restored.rewards.claims={taoyuanMotherFarewell:{}};assert.equal(R.claim(restored,'chapter-1'),null);
 const legacy=fresh();legacy.storyEvents.peachOath=true;legacy.rewards.claims.taoyuanMotherFarewell={};legacy.rewards.history.push({key:'chapter:1:player-fragments-v1',playerFragments:20});legacy.playerOfficer.fragments=20;
 const topup=R.rows(legacy).find(x=>x.id==='chapter-1');assert.equal(topup.claimed,false);assert.equal(topup.playerFragments,0);assert.equal(topup.chestCount,1);
 assert.equal(R.claim(legacy,'chapter-1').chestCount,1);assert.equal(legacy.playerOfficer.fragments,20);assert.equal(legacy.chests.shared.boxes[2],1);assert.equal(R.claim(legacy,'chapter-1'),null);
 const sub=fresh();sub.storyEvents.peachOath=true;assert.equal(R.claim(sub,'chapter-1-2').chestCount,0);assert.equal(sub.chests?.shared?.boxes?.[2]||0,0);sub.mode='battle';assert(!R.rows(sub).some(x=>x.chestCount));
 console.log('PASS main chapter tier-2 chest, separate old-save top-up, no duplicate fragments/chests, history recovery and no subchapter chest');
}

{const s=fresh();s.storyEvents.yellowOpening={outpostWon:true,hqWon:true,reported:true};assert.equal(R.claim(s,'chapter-3-1'),null);s.storyEvents.yellowOpening.completed=true;const reward=R.claim(s,'chapter-3-1');assert.equal(reward.playerFragments,10);assert.equal(reward.chestCount||0,0);assert.equal(R.claim(s,'chapter-3-1'),null);assert.equal(R.rows(s).find(r=>r.id==='chapter-3').value,0);assert.equal(R.claim(s,'chapter-3'),null);}

{const state=fresh();state.storyEvents.hanCampaign={fireWon:true,southOrdered:true};assert.equal(R.claim(state,'chapter-han-campaign'),null);state.storyEvents.hanCampaign.completed=true;assert.equal(R.claim(state,'chapter-han-campaign').playerFragments,10);assert.equal(R.claim(state,'chapter-han-campaign'),null);assert.equal(R.claim(state,'chapter-3'),null);console.log('PASS Han final-report fragment boundary and no early main-chapter reward');}

{const s=fresh();s.storyEvents.wancheng={won:true,shown:true,settled:true};assert.equal(R.claim(s,'chapter-3-2'),null);s.storyEvents.wancheng.completed=true;const r=R.claim(s,'chapter-3-2');assert.equal(r.playerFragments,10);assert.equal(r.chestCount||0,0);assert.equal(R.claim(s,'chapter-3-2'),null);assert.equal(R.claim(s,'chapter-3'),null);console.log('PASS Wancheng complete-report reward, 10 fragments once, no main-chapter chest');}

// 討董後段只在正式吞食蜀線（含無陣營欄的舊檔）依各自覆命/離營手領。
{
 const ids=['chapter-4-3','chapter-4-4','chapter-4'];
 const gold=(s)=>s.rewards.wallet.coins,diamonds=(s)=>s.rewards.wallet.diamonds;
 const boxes=(s)=>s.chests?.shared?.boxes?.[2]||0;
 const amounts=(r)=>[r.playerFragments,r.chestCount,r.coins,r.diamonds];
 const byId=(s,id)=>R.rows(s).find(row=>row.id===id);
 const noNewRows=(s)=>ids.forEach(id=>{assert.equal(byId(s,id),undefined);assert.equal(R.claim(s,id),null);});
 const create=()=>{const s=fresh();s.rewards.wallet.coins=111;s.rewards.wallet.diamonds=9;return s;};
 const advance=(s)=>Object.assign(s.storyEvents,{
  dongCoalition:{completed:true},dongRelief:{completed:true},
  dongSishui:{wonRun:'sishui',checked:true,reported:true},
  dongHulao:{wonRun:'hulao',checked:true,reported:true},dongFinale:{phase:'departed'}
 });
 const done=(faction)=>{const s=create();if(faction)s.storyFaction=faction;advance(s);return s;};
 c.SWALLOW_CAMPAIGN=true;
 const p=create(),e=p.storyEvents;e.dongCoalition={completed:true};e.dongRelief={completed:true};
 e.threeZhang={chapterCompleted:true};
 assert.deepEqual(amounts(byId(p,'chapter-4-1')),[10,0,0,0]);
 assert.deepEqual(amounts(byId(p,'chapter-4-2')),[10,0,0,0]);
 assert.deepEqual(amounts(byId(p,'chapter-3')),[20,1,0,0]);
 assert.equal(R.claim(p,'chapter-4-1').key,'chapter:4-1:player-fragments-v1');
 assert.equal(R.claim(p,'chapter-4-2').key,'chapter:4-2:player-fragments-v1');
 assert.equal(R.claim(p,'chapter-3').chestRewardKey,'chapter:3:tier2-chest-v1');
 const start=p.playerOfficer.fragments,initialBoxes=boxes(p),recordCount=p.rewards.history.length;
 const locked=(keys=ids)=>keys.forEach(id=>{assert.equal(byId(p,id).value,0);assert.equal(R.claim(p,id),null);});
 locked();
 e.dongSishui={last:{outcome:'defeat'}};locked();e.dongSishui.last.outcome='retreat';locked();
 e.dongSishui={wonRun:'sishui'};locked();e.dongSishui.checked=true;locked();
 e.dongSishui.reported=true;locked(ids.slice(1));assert.equal(byId(p,ids[0]).value,1);
 e.dongHulao={last:{outcome:'retreat'}};locked(ids.slice(1));e.dongHulao.last.outcome='defeat';locked(ids.slice(1));
 e.dongHulao={wonRun:'hulao'};locked(ids.slice(1));e.dongHulao.checked=true;locked(ids.slice(1));
 e.dongHulao.reported=true;assert.equal(byId(p,ids[1]).value,1);locked([ids[2]]);
 for(const phase of ['debated','invited','handedOver']){e.dongFinale={phase};p.scene='陳留';locked([ids[2]]);}
 e.dongFinale.phase='departed';assert.equal(byId(p,ids[2]).value,1);
 assert.equal(p.playerOfficer.fragments,start);assert.equal(boxes(p),initialBoxes);assert.equal(p.rewards.history.length,recordCount);
 const preserved=JSON.stringify(e);
 assert.deepEqual(ids.map(x=>amounts(R.claim(p,x))),[[10,0,0,0],[10,0,0,0],[20,1,0,0]]);
 assert.equal(p.playerOfficer.fragments,start+40);assert.equal(boxes(p),initialBoxes+1);
 assert.equal(gold(p),111);assert.equal(diamonds(p),9);assert.equal(JSON.stringify(p.storyEvents),preserved);
 assert.equal(p.rewards.history.length,recordCount+3);
 ids.forEach(id=>assert.equal(R.claim(p,id),null));
 const restored=JSON.parse(JSON.stringify(p));restored.rewards.claims={};
 ids.forEach(id=>assert.equal(R.claim(restored,id),null));
 assert.equal(restored.playerOfficer.fragments,start+40);assert.equal(boxes(restored),initialBoxes+1);
 assert.equal(R.claim(restored,'chapter-4-1'),null);assert.equal(R.claim(restored,'chapter-4-2'),null);
 assert.equal(R.claim(restored,'chapter-3'),null);
 const genuineOld=done('蜀');genuineOld.playerOfficer.fragments=20;
 genuineOld.rewards.history.push({key:'chapter:4:player-fragments-v1',playerFragments:20});
 assert.deepEqual(amounts(R.claim(genuineOld,ids[2])),[0,1,0,0]);
 assert.equal(genuineOld.playerOfficer.fragments,20);assert.equal(boxes(genuineOld),1);
 assert.equal(R.claim(genuineOld,ids[2]),null);
 const chestOnly=done('蜀');
 chestOnly.rewards.claims['chapter:4:tier2-chest-v1']={chestCount:1};
 assert.deepEqual(amounts(R.claim(chestOnly,ids[2])),[20,0,0,0]);
 assert.equal(boxes(chestOnly),0);assert.equal(R.claim(chestOnly,ids[2]),null);
 for(const flag of ['dongCoalition','dongRelief','dongSishui','dongHulao']){
  const forged=done('蜀');delete forged.storyEvents[flag];assert.equal(R.claim(forged,ids[2]),null,flag);
 }
 for(const f of ['魏','吳','群雄','東漢'])noNewRows(done(f));
 const otherMode=done('蜀');otherMode.mode='battle';noNewRows(otherMode);
 const noPlayer=done();delete noPlayer.playerOfficer;noNewRows(noPlayer);
 c.SceneTest={active:()=>true};noNewRows(done('蜀'));
 c.SceneTest={active:()=>false};c.GUIDE_EDITION='swallow';noNewRows(done('蜀'));
 delete c.GUIDE_EDITION;delete c.SceneTest;c.SWALLOW_CAMPAIGN=false;noNewRows(done('蜀'));
 assert.deepEqual(amounts(byId(done('蜀'),'chapter-4-1')),[10,0,0,0]);
 assert.deepEqual(amounts(byId(done('蜀'),'chapter-3')),[20,1,0,0]);
 delete c.SWALLOW_CAMPAIGN;
 console.log('PASS Swallow Dong claim: 4-1/4-2 and 3 comparison, 4-3/4-4 report and finale departure boundaries, manual 10/10/20+1, history/reload and partial legacy chest, non-Swallow/guide/scene-test/isolation gates');
}
