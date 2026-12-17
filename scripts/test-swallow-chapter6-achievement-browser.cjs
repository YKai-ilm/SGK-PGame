const assert=require('node:assert/strict');
const {chromium}=require(process.env.SGK_PLAYWRIGHT||process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const server=process.env.SGK_BASE_URL?null:require('./serve.cjs');
const pk='sgk-swallow-interface-preview-v1',dk='three-kingdoms-interface-preview-v1';
const chapter6='主章節・徐州救難',chapter4='主章節・討董會盟',shard6='chapter:6:player-fragments-v1',chest6='chapter:6:tier2-chest-v1';
(async()=>{
 let browser;
 try{
  if(server&&!server.listening)await new Promise(resolve=>server.once('listening',resolve));
  const origin=(process.env.SGK_BASE_URL||('http://127.0.0.1:'+server.address().port)).replace(/\/$/,'');
  browser=await chromium.launch(process.env.SGK_CHROMIUM?{executablePath:process.env.SGK_CHROMIUM}:{channel:'msedge',headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.goto(origin+'/swallow/主介面流程預覽.html');
  await page.evaluate(({pk,dk,chapter4})=>{
   const profile={mode:'story',tutorial:{status:'completed'},storyEvents:{
    dongRelief:{completed:true},dongSishui:{reported:true},
    dongHulao:{reported:true,checked:true,wonRun:'old-hulao'},dongCoalition:{completed:true},dongFinale:{phase:'departed'},
    xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-sishui',last:{runId:'old-sishui',outcome:'victory'}},
    xuzhouSeal:{phase:'sealed'}
   }};
   PlayerOfficer.create(profile,'驗收將','全能');
   PlayerOfficer.get(profile).fragments=137;
   const record={key:'chapter:4:player-fragments-v1',chestRewardKey:'chapter:4:tier2-chest-v1',name:chapter4,mode:'story',coins:0,diamonds:0,playerFragments:20,chestCount:1,at:'2026-12-16T12:00:00.000Z'};
   profile.rewards={claims:{[record.key]:record,[record.chestRewardKey]:record},history:[record]};
   ChestSystem.init(profile).boxes[2]=3;
   const game=FiveVFiveGame.read();
   game.shop.boxes[2]=3;game.achievementChestClaims=[record.chestRewardKey];
   localStorage.setItem(FiveVFiveGame.key,JSON.stringify(game));
   localStorage.setItem(pk,JSON.stringify(profile));localStorage.setItem(dk,'{"sentinel":1}');
  },{pk,dk,chapter4});
  const row=name=>page.getByRole('region',{name:'成就內容'}).locator('section.panel').filter({has:page.getByRole('heading',{name,exact:true})});
  const tapOpen=()=>page.getByRole('button',{name:'成就',exact:true}).tap();
  const closed=row=>row.getByRole('button',{name:'未達成',exact:true});
  const claimed=row=>row.getByRole('button',{name:'已領取',exact:true});
  const audit=()=>page.evaluate(({pk,dk,shard6,chest6})=>{
   const p=JSON.parse(localStorage.getItem(pk)),s=FiveVFiveGame.read();
   return {fragments:PlayerOfficer.get(p).fragments,chests:s.shop.boxes[2],coins:s.coins,diamonds:s.diamonds,
    history:p.rewards.history,chapter4:p.rewards.claims['chapter:4:player-fragments-v1'],
    shard6:p.rewards.claims[shard6]||null,chest6:p.rewards.claims[chest6]||null,defense:localStorage.getItem(dk)};
  },{pk,dk,shard6,chest6});
  await page.reload();
  await tapOpen();
  assert(await closed(row(chapter6)).isDisabled(),'交印但未聽小沛來報，不能領');
  assert(await claimed(row(chapter4)).isDisabled());
  const before=await audit();assert.equal(before.fragments,137);assert.equal(before.chests,3);assert.equal(before.history.length,1);
  await page.evaluate(pk=>{
   const save=JSON.parse(localStorage.getItem(pk));
   save.storyEvents.xuzhouSeal.phase='news';
   localStorage.setItem(pk,JSON.stringify(save));
  },pk);
  await page.reload();await tapOpen();
  const ch6=row(chapter6);
  assert.match(await ch6.innerText(),/玩家碎片\s*\+20.*二級寶箱\s*×1/s);
  assert.deepEqual(await audit(),before,'未點領取前不自動加獎');
  await ch6.getByRole('button',{name:'領取獎勵',exact:true}).tap();
  await page.getByRole('status').getByText('已領取：'+chapter6,{exact:true}).waitFor();
  const after=await audit();
  assert.equal(after.fragments,157);assert.equal(after.chests,4);
  assert.equal(after.coins,before.coins);assert.equal(after.diamonds,before.diamonds);
  assert.deepEqual(after.chapter4,before.chapter4);assert.equal(after.defense,'{"sentinel":1}');
  assert.equal(after.shard6.key,shard6);assert.equal(after.chest6.chestRewardKey,chest6);
  assert.deepEqual(after.history,[after.shard6,before.chapter4]);
  await page.reload();await tapOpen();
  assert(await claimed(ch6).isDisabled());assert(await claimed(row(chapter4)).isDisabled());assert.deepEqual(await audit(),after);
  await page.getByRole('button',{name:'領取紀錄',exact:true}).tap();
  const history=page.getByRole('region',{name:'領取紀錄'});
  assert.equal(await history.getByText(new RegExp(chapter6)).count(),1);
  assert.equal(await history.getByText(new RegExp(chapter4)).count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(process.env.SGK_TEST_OFFLINE==='1'){
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:120000});
   await context.setOffline(true);
   const offline=await page.reload();
   assert(offline?.fromServiceWorker(),'offline main page must be served by the Swallow service worker');
   await tapOpen();assert(await claimed(ch6).isDisabled());assert.deepEqual(await audit(),after);
   await context.setOffline(false);
   console.log('PASS service-worker controlled offline reload retains the single Chapter 6 claim');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS 390×844 touch: formal achievement manual claim, incomplete save locked, old rewards preserved, no duplicate on reload');
 }finally{await browser?.close();server?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
