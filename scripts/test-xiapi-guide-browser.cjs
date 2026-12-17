'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{chromium}=require(process.env.PLAYWRIGHT_PATH||(process.platform==='win32'?process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright':'playwright'));
process.env.PORT='42813';const server=require('./serve.cjs');
(async()=>{let browser;try{
 browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:process.platform==='win32'?{channel:'msedge'}:{})});
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url());});
 const origin=process.env.GUIDE_SITE||'http://127.0.0.1:42813';
 for(const edition of ['defense','swallow']){
  const live=edition==='swallow';
  const base=origin+(edition==='defense'?'/guide/':'/swallow/guide/');
  await p.goto(base+'行旅手冊.html');await p.getByRole('link',{name:live?'下邳城外、水門、城內與白門樓場景圖':'下邳城內、白門樓與水岸候選預覽',exact:true}).click();
  assert.match(await p.locator('main').innerText(),live?/吞食 7-2 下邳水門與 7-3 白門樓已開放。.*從城內前往白門樓交接。/s:/正式遊戲尚未接入/);
  assert.match(await p.locator('#xiapi-waterfront').innerText(),/沒有水閘/);
  for(const [id,w,h]of [['xiapi-town',1024,1536],['baimen-tower',1024,1536],['xiapi-waterfront',900,1350]]){
   const image=p.locator('#'+id+' img');await image.scrollIntoViewIfNeeded();await image.evaluate(i=>i.decode());assert.deepEqual(await image.evaluate(i=>[i.naturalWidth,i.naturalHeight]),[w,h]);
  }
  if(live)assert(await p.locator('#xiapi-watergate img').evaluate(async i=>{await i.decode();return i.naturalWidth>500&&Math.abs(i.naturalHeight/i.naturalWidth-1.5)<0.02;}));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.goto(base+'劇情場景圖鑑.html');await p.locator('[data-filter="下邳"]').click();assert.equal(await p.locator('#groups article.card').count(),live?4:3);
  const card=p.locator('article.card').filter({has:p.getByRole('heading',{name:'下邳城內',exact:true})});await card.getByRole('button',{name:'放大下邳城內',exact:true}).click();await p.locator('#zoomImage').evaluate(i=>i.decode());await p.locator('#close').click();
  await p.goto(base+'行旅手冊.html#growth');await p.getByRole('link',{name:'劇情成就・已接章節與補領規則',exact:true}).click();assert.match(await p.locator('#achievement-continuity').innerText(),live?/須軍務交接後從營門整隊離營/:/4-2/);assert.match(await p.locator('#achievement-continuity').innerText(),live?/攻略模擬都不發獎/:/攻略模擬不解鎖成就、不發獎/);
 }
 const base=origin+'/swallow/guide/';
 await p.goto(base+'副章節劇情.html?id=5-1');const article=p.locator('article[data-chapter="5-1"]');await article.waitFor({state:'visible'});assert.match(await article.innerText(),/北平城、北平軍營、白狼坡、平原城與平原驛道皆已有可走的正式場景/);assert.doesNotMatch(await article.innerText(),/需各自場景/);
 await p.goto(base+'蜀線第7章攻略.html#world-route');await p.evaluate(()=>localStorage.setItem('xiapi-guide-sentinel','same'));const before=await p.evaluate(()=>JSON.stringify({...localStorage}));
 const click=n=>p.locator('.shu-route').getByRole('button',{name:n,exact:true}).click();
 const art=async name=>{const img=p.locator('[data-route="image"]');await img.evaluate(i=>i.decode());assert((await img.getAttribute('src')).endsWith(name));};
 await click('入小沛館舍');await art('客棧-v1.webp');await click('呂布與糜竺：聽求宿與徐州消息');await click('陳登：問水門留燈');await click('離開，回小沛城');await click('往徐州—下邳轉場候選');await click('到下邳城外');await art('xiapi.webp');
 assert.equal(await p.getByRole('button',{name:'入下邳城',exact:true}).count(),0);
 await click('去下邳水門');await art('xiapi-watergate.webp');assert.match(await p.locator('[data-route="caption"]').innerText(),/水門專用底圖/);await click('陳登：確認撤離乾路');await click('模擬撤退，不結算');await click('模擬守住水門撤離口');await click('陳登：核對船與傷者');await click('回下邳城外');await click('入下邳城');await art('xiapi-town.webp');await click('查看共用室內設施');await click('離開設施，回下邳城');await art('xiapi-town.webp');await click('赴白門樓見證後續');await art('baimen-tower.webp');
 await p.locator('.shu-route').screenshot({path:'scripts/.xiapi-guide-mobile.png'});
 await click('曹操與劉備：見證白門樓處置');await click('糜竺：確認徐州交接');await click('離開，回下邳城');await art('xiapi-town.webp');assert.equal(await p.evaluate(()=>JSON.stringify({...localStorage})),before);
 const metadata=JSON.parse(fs.readFileSync('scripts/handbook-world-scenes/下邳素材來源.json'));
 for(const a of metadata.assets){const bytes=fs.readFileSync('scripts/handbook-world-scenes/'+a.original);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),a.sha256);}
 assert.doesNotMatch(fs.readFileSync('dist/offline-manifest.json','utf8'),/xiapi-watergate|下邳水門-v1|白門樓-v1/);
 assert.match(fs.readFileSync('dist/swallow/offline-manifest.json','utf8'),/下邳水門-v1\.webp/);
 assert.match(fs.readFileSync('dist/swallow/offline-manifest.json','utf8'),/白門樓-v1\.webp/);
 for(const file of ['dist/offline-manifest.json','dist/swallow/offline-manifest.json'])assert.doesNotMatch(fs.readFileSync(file,'utf8'),/baimen-tower|下邳城內-v1\.png|白門樓-v1\.png/);
 assert.deepEqual(errors,[]);console.log('PASS both catalogs and previews; preserved PNG hashes/1024x1536; no originals or planned art in game offline packs; chapter5 corrected; chapter7 water prerequisite, retreat, correct art, return, save isolation; both achievement guide links');
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
