const assert=require('assert/strict'),{chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');process.env.PORT='42749';const server=require('./serve.cjs');
(async()=>{let b;try{b=await chromium.launch({channel:'msedge',headless:true});const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>(errors.push(e.message),console.log('PAGE ERROR',e.message)));await p.addInitScript(()=>{delete Navigator.prototype.serviceWorker;});await p.route(u=>decodeURIComponent(u.pathname).endsWith('背景音樂.js'),r=>r.fulfill({body:'',contentType:'application/javascript'}));const base='http://127.0.0.1:42749/';await p.goto(base+'guide/宛城討伐攻略.html');await p.waitForSelector('[data-node]');const graph=await p.evaluate(()=>{const expected=new Set();for(const [n,s]of Object.entries(WanMineScenes))for(const [to]of s.exits)expected.add([n,to].sort().join('|'));return {expected:[...expected].sort(),actual:[...document.querySelectorAll('[data-edge]')].map(e=>e.dataset.edge).sort(),nodes:document.querySelectorAll('[data-node]').length,overflow:document.documentElement.scrollWidth>innerWidth};});assert.deepEqual(graph.actual,graph.expected);assert.equal(graph.nodes,20);assert(!graph.overflow);await p.getByRole('button',{name:'縮放至全圖'}).click();await p.screenshot({path:'.mine-route-guide.png',fullPage:true});await p.goto(base+'guide/劇情場景圖鑑.html');await p.waitForSelector('.card');assert(await p.evaluate(()=>Object.entries(WanMineScenes).every(([n,s])=>StoryGuidePoints['宛城礦洞・'+n].slice(0,s.exits.length).every((r,i)=>r[0]===s.exits[i][0]))));assert(!(await p.evaluate(()=>StorySceneGuide.places.find(x=>x.id==='南陽軍前').guide)).includes('回來請書'));
await p.evaluate(()=>localStorage.setItem('mine-guide-sentinel','keep'));await p.goto(base+'場景重測.html?scene='+encodeURIComponent('wan-mine-廢棄採掘場'));await p.waitForSelector('#sceneTestStage',{state:'attached',timeout:5000});assert.equal(await p.locator('#place').textContent(),'廢棄採掘場');await p.locator('#sceneTestBar details').evaluate(e=>e.open=true);for(const stage of ['mineRequested','mineCollected','letter','hanWonLetter','surrendered']){await p.locator('#sceneTestBar details').evaluate(e=>e.open=true);await p.locator('#sceneTestStage').selectOption('wan-'+stage);await Promise.all([p.waitForNavigation(),p.locator('#sceneTestApply').click()]);const d=await p.evaluate(()=>JSON.parse(localStorage.getItem('three-kingdoms-interface-preview-v1')));assert.equal(d.storyItems.stoneMilk,stage==='mineCollected'?1:0);assert.equal(d.storyItems.surrenderLetter,['letter','hanWonLetter'].includes(stage)?1:0);if(stage==='letter')assert.equal(d.storyEvents.wancheng.letterAuthor,'陳太爺');if(stage==='surrendered')assert(d.storyEvents.wancheng.surrendered);}
await p.goto(base+'場景重測.html?scene=wan-surrender');
await p.locator('#wanSurrenderArt').waitFor({state:'visible',timeout:10000});
await p.locator('#wanSurrenderArt img').evaluate(i=>i.decode());
assert.equal(await p.locator('#sceneTestStage').inputValue(),'wan-hanWonLetter');
assert(!(await p.evaluate(()=>WanQuest.progress().surrendered)));
await p.locator('#wanSurrenderArt button').click();
const lines=[];
for(let i=0;i<20&&await p.locator('#dialogue').isVisible();i++){
 lines.push(await p.locator('#dialogue').innerText());
 await p.locator('#nextLine').click();
}
assert(lines.join(' ').includes('陳太爺親筆'));
assert(lines.join(' ').includes('救命之恩'));
assert(await p.evaluate(()=>WanQuest.progress().surrendered));
const result=await p.evaluate(()=>JSON.parse(localStorage.getItem('three-kingdoms-interface-preview-v1')));
assert.equal(result.storyItems.surrenderLetter,0);
assert(result.unlocks.story.heroes.includes('韓忠'));
assert.equal(result.rewards.wallet.coins,500);
await p.evaluate(()=>WanQuest.surrender());
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('three-kingdoms-interface-preview-v1')).rewards.wallet.coins),500);
if(await p.locator('#menu[open]').count())await p.locator('#menuButtons button').last().click();
await p.locator('#sceneTestExit').click();await p.waitForURL(u=>decodeURIComponent(u.pathname).endsWith('劇情場景圖鑑.html')); await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>localStorage.getItem('mine-guide-sentinel')),'keep');assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),null);assert.deepEqual(errors,[]);console.log('PASS route edges match game, mobile diagram, catalogue exits, mine interaction stages and real-save isolation');}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
