'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let pw;
if(process.env.SGK_PLAYWRIGHT)pw=require(process.env.SGK_PLAYWRIGHT);
else {try{pw=require('playwright');}catch{const local=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');pw=require(fs.existsSync(local)?local:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}}
const server=process.env.SGK_BASE_URL?null:require('./serve.cjs');
const pk='sgk-swallow-interface-preview-v1',dk='three-kingdoms-interface-preview-v1',party='sgk-swallow-party-v1';
const five='主章節・北地結援',seven='主章節・徐州易主',six='主章節・徐州救難';
const keys={pk,dk,party};
const shard=n=>'chapter:'+n+':player-fragments-v1',box=n=>'chapter:'+n+':tier2-chest-v1';
(async()=>{
 let browser;
 try{
  if(server&&!server.listening)await new Promise(resolve=>server.once('listening',resolve));
  const origin=(process.env.SGK_BASE_URL||('http://127.0.0.1:'+server.address().port)).replace(/\/$/,'');
  const bin=process.env.SGK_CHROMIUM||process.env.BROWSER_EXECUTABLE;
  browser=await pw.chromium.launch(bin?{executablePath:bin,args:['--no-sandbox']}:{channel:'msedge'});
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);
  const go=route=>page.goto(origin+encodeURI(route));
  const panel=n=>page.getByRole('region',{name:'成就內容'}).locator('section.panel').filter({has:page.getByRole('heading',{name:n,exact:true})});
  const open=()=>page.getByRole('button',{name:'成就',exact:true}).tap();
  const button=(title,label)=>panel(title).getByRole('button',{name:label,exact:true});
  const locked=async title=>{const b=button(title,'未達成');await b.waitFor();assert(await b.isDisabled());};
  const claimed=async title=>{const b=button(title,'已領取');await b.waitFor();assert(await b.isDisabled());};
  const read=()=>page.evaluate(({pk,dk,party})=>{
   const p=JSON.parse(localStorage.getItem(pk)),g=FiveVFiveGame.read();
   return {fragments:PlayerOfficer.get(p).fragments,chests:g.shop.boxes[2],
    profileChests:ChestSystem.init(p).boxes[2],balance:g.coins,diamonds:g.diamonds,history:p.rewards.history,claims:p.rewards.claims,
    story:p.storyEvents,hasFaction:Object.hasOwn(p,'storyFaction'),defense:localStorage.getItem(dk),partyKey:party};
  },keys);
  const raw=()=>page.evaluate(k=>Object.fromEntries(Object.entries(k).map(([n,v])=>[n,localStorage.getItem(v)])),keys);
  await go('/swallow/主介面流程預覽.html');
  await page.evaluate(({pk,dk,six})=>{
   const profile={version:1,mode:'story',teams:{},tutorial:{status:'completed'},storyEvents:{
    northLetter:{phase:'routed'},northEscort:{scouted:true,checked:true,reported:true,wonRun:'old-52',last:{runId:'old-52',outcome:'retreat'}},pingyuanFarewell:{phase:'parted'},
    xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'old-62',last:{runId:'old-62',outcome:'victory'}},xuzhouSeal:{phase:'news'},
    xiaopeiStay:{phase:'routed'},xiapiWatergate:{lantern:true,prepared:true,checked:true,wonRun:'old-72',last:{runId:'old-72',outcome:'victory'},pending:{runId:'unsettled'}},xiapiHandover:{phase:'heard'}
   }};
   PlayerOfficer.create(profile,'驗收將','全能');PlayerOfficer.get(profile).fragments=137;
   const prior={key:'chapter:6:player-fragments-v1',chestRewardKey:'chapter:6:tier2-chest-v1',name:six,mode:'story',coins:0,diamonds:0,playerFragments:20,chestCount:1,at:'2026-12-16T12:00:00.000Z'};
   profile.rewards={claims:{[prior.key]:prior,[prior.chestRewardKey]:prior},history:[prior]};ChestSystem.init(profile).boxes[2]=3;
   const g=FiveVFiveGame.read();g.shop.boxes[2]=3;g.achievementChestClaims=[prior.chestRewardKey];
   localStorage.setItem(FiveVFiveGame.key,JSON.stringify(g));localStorage.setItem(pk,JSON.stringify(profile));
   localStorage.setItem(dk,JSON.stringify({...profile,sentinel:'other edition'}));
  },{pk,dk,six});
  await page.reload();await open();await locked(five);await locked(seven);await claimed(six);
  const invalid=await read();assert.equal(invalid.fragments,137);assert.equal(invalid.chests,3);assert.equal(invalid.history.length,1);
  const update=complete=>page.evaluate(({pk,dk,complete})=>{
   const p=JSON.parse(localStorage.getItem(pk)),s=p.storyEvents;
   // First advance just the handovers: a withdrawn battle or unresolved receipt still cannot claim.
   s.pingyuanFarewell.phase='heard';s.xiapiHandover.phase='closed';
   if(complete){s.northEscort.last.outcome='victory';delete s.xiapiWatergate.pending;delete p.storyFaction;}
   localStorage.setItem(pk,JSON.stringify(p));
   if(complete){const d=JSON.parse(localStorage.getItem(dk));d.storyEvents=s;localStorage.setItem(dk,JSON.stringify(d));}
  },{pk,dk,complete});
  await update(false);await page.reload();await open();await locked(five);await locked(seven);
  const incomplete=await read();assert.deepEqual(incomplete.claims,invalid.claims);assert.equal(incomplete.chests,3);
  await update(true);assert(!Object.hasOwn(JSON.parse((await raw()).pk),'storyFaction'),'seed must not include faction');
  await page.reload();await open();
  const before=await read();
  assert.equal(before.fragments,137);assert.equal(before.chests,3);assert.equal(before.history.length,1);
  for(const [i,n,title] of [[1,5,five],[2,7,seven]]){
   assert.match(await panel(title).innerText(),/玩家碎片\s*\+20.*二級寶箱\s*×1/s);
   await button(title,'領取獎勵').tap();
   await page.getByRole('status').getByText('已領取：'+title,{exact:true}).waitFor();
   const a=await read();
   assert.equal(a.fragments,before.fragments+20*i);assert.equal(a.chests,before.chests+i);
   assert.equal(a.claims[shard(n)].key,shard(n));assert.equal(a.claims[box(n)].chestRewardKey,box(n));
   assert.deepEqual(a.story,before.story);assert.equal(a.balance,before.balance);assert.equal(a.diamonds,before.diamonds);
   assert.equal(a.defense,before.defense);assert.deepEqual(a.claims[shard(6)],before.claims[shard(6)]);
  }
  const after=await read();assert.deepEqual(after.history,[after.claims[shard(7)],after.claims[shard(5)],before.claims[shard(6)]]);
  await page.reload();await open();for(const n of [five,seven,six])await claimed(n);
  assert.deepEqual(await read(),after);
  await page.getByRole('button',{name:'領取紀錄',exact:true}).tap();
  for(const title of [five,seven,six])assert.equal(await page.getByRole('region',{name:'領取紀錄'}).getByText(new RegExp(title)).count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const afterClaim=await raw();
  await go('/主介面流程預覽.html');
  const defenseFrame=page.frameLocator('iframe#gamePage');
  await defenseFrame.locator('[data-a="rewards"]').tap();
  await defenseFrame.getByRole('tab',{name:/^成就/}).tap();
  const defenseMenu=defenseFrame.getByRole('region',{name:'任務與成就內容',exact:true});
  await defenseMenu.waitFor();
  assert.equal(await defenseMenu.getByRole('heading',{name:five,exact:true}).count(),0);
  assert.equal(await defenseMenu.getByRole('heading',{name:seven,exact:true}).count(),0);
  const defenseDone=await raw();assert.equal(defenseDone.pk,afterClaim.pk);assert.equal(defenseDone.party,afterClaim.party);
  const defenseProfile=JSON.parse(defenseDone.dk);for(const n of [5,7])assert(!Object.hasOwn(defenseProfile.rewards.claims,shard(n)));
  await go('/swallow/guide/行旅手冊.html');
  await page.getByRole('link',{name:'養成',exact:true}).click();
  await page.getByRole('link',{name:'劇情成就・已接章節與補領規則'}).click();
  const guide=page.locator('#achievement-continuity');await guide.waitFor();
  assert.match(await guide.innerText(),/北地結援.*平原驛道.*徐州易主.*白門樓/s);
  assert.equal(await guide.getByRole('button',{name:'領取獎勵',exact:true}).count(),0);
  assert.deepEqual(await raw(),defenseDone,'handbook has no authority to write either edition or the party');
  if(process.env.SGK_TEST_OFFLINE==='1'){
   await go('/swallow/主介面流程預覽.html');await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:120000});
   await context.setOffline(true);const res=await page.reload();assert(res?.fromServiceWorker());
   await open();await claimed(five);await claimed(seven);assert.equal((await read()).history.length,after.history.length);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS 390×844 touch: withdrawn/unsettled flags locked, factionless old saves, two native manual claims once, real Defense menu and handbook isolated.');
 }finally{await browser?.close();server?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
