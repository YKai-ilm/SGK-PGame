const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');process.env.PORT='42688';const server=require('./serve.cjs');
(async()=>{let browser;try{
 browser=await chromium.launch({channel:'msedge',headless:true});
 for(const swallow of [false,true]){
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(swallow=>{
   delete Navigator.prototype.serviceWorker;window.GameAudioShell=true;
   if(localStorage.getItem('thunder-fixture'))return;localStorage.setItem('thunder-fixture','1');
   const prefix=swallow?'sgk-swallow-':'three-kingdoms-';
   localStorage.setItem(prefix+'interface-preview-v1',JSON.stringify({version:1,mode:'story',storyFaction:'蜀',tutorial:{status:'skipped'},teams:{'story:蜀':{slots:['劉備','關羽','張飛']}},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:[]},battle:{heroes:[],letters:[]}},rewards:{wallet:{coins:100,diamonds:0}},storyEvents:{grainRoute:{armyFormed:true,completed:true},hanCampaign:{departed:true}}}));
   localStorage.setItem(prefix+'xuzhou-story-v1',JSON.stringify({scene:'盧植軍營',flags:{},history:[],active:null}));
   if(swallow)localStorage.setItem(prefix+'taoyuan-dialogue-v1',JSON.stringify({party:['關羽','張飛'],seen:['oath']}));
  },swallow);
  const base='http://127.0.0.1:42688/'+(swallow?'swallow/':''),prefix=swallow?'sgk-swallow-':'three-kingdoms-',key=prefix+'xuzhou-story-v1',profileKey=prefix+'interface-preview-v1';
  if(swallow){await p.goto(base+'主介面流程預覽.html');await p.waitForFunction(()=>!!window.FiveVFiveGame);await p.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.world={current:'廣宗'};s.coins=100;s.villageCoinsReceived=100;localStorage.setItem(g.key,JSON.stringify(s));});}
  await p.goto(base+'漢軍會師.html');await p.locator('[data-name="盧植"]').click();
  for(let i=0;i<15&&!await p.locator('#zhangThunderArt').count();i++)await p.locator('#nextLine').click();
  await p.locator('#zhangThunderArt').waitFor({state:'visible'});
  assert(!await p.locator('#dialogue').isVisible());assert(!await p.evaluate(()=>HanQuest.progress().enemySeen));
  await p.locator('#zhangThunderArt img').evaluate(i=>i.decode());await p.reload();assert(await p.locator('#zhangThunderArt').isVisible());
  await p.screenshot({path:'.thunder-'+(swallow?'swallow':'defense')+'.png'});
  await p.locator('#zhangThunderArt button').click();assert.equal(await p.locator('#speaker').innerText(),'張角');assert((await p.locator('#line').innerText()).includes('雷霆聽令'));
  await p.locator('#nextLine').click();await p.locator('#closeTalk').click();await p.locator('#resume').click();assert.equal(await p.locator('#zhangThunderArt').count(),0);
  await p.reload();assert.equal(await p.locator('#speaker').innerText(),'軍士');assert.equal(await p.locator('#zhangThunderArt').count(),0);
  for(let i=0;i<10&&!await p.evaluate(()=>HanQuest.progress().enemySeen);i++)await p.locator('#nextLine').click();
  assert(await p.evaluate(()=>HanQuest.progress().enemySeen));assert.equal(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)).scene,key),'盧植軍營');
  await p.reload();assert.equal(await p.locator('#zhangThunderArt').count(),0);
  // Legacy active dialogue must retain its saved text/index, with no surprise insertion.
  await p.evaluate(({key,profileKey})=>{const s=JSON.parse(localStorage.getItem(profileKey));delete s.storyEvents.hanCampaign.enemySeen;localStorage.setItem(profileKey,JSON.stringify(s));localStorage.setItem(key,JSON.stringify({scene:'廣宗敵陣',flags:{},history:[],active:{lines:[['張角','舊版退守對話'],['張梁','城門交給我。']],index:1,action:'han:enemySeen',recorded:[]}}));},{key,profileKey});
  await p.reload();assert.equal(await p.locator('#zhangThunderArt').count(),0);assert.equal(await p.locator('#line').innerText(),'城門交給我。');
  assert.deepEqual(errors,[]);console.log('PASS',swallow?'swallow':'defense','thunder art, reload, dialogue, return to camp, legacy save');await context.close();
 }
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
