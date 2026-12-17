'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
let pw;try{pw=require('playwright');}catch{const p=path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');pw=require(fs.existsSync(p)?p:'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');}
const url=process.env.SGK_BASE_URL||'http://127.0.0.1:'+(process.env.PORT||'42841');process.env.PORT=process.env.PORT||'42841';
const server=process.env.SGK_BASE_URL?null:require('./serve.cjs');
const guide=url+'/swallow/guide/',catalog=guide+encodeURI('場景重測.html'),home=guide+encodeURI('行旅手冊.html');
(async()=>{let browser;try{
 browser=await pw.chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE});
 for(const width of [390,1100]){
  const c=await browser.newContext({viewport:{width,height:844},isMobile:width===390,hasTouch:true,serviceWorkers:'block'});
  const p=await c.newPage(),bad=[];
  p.on('pageerror',e=>bad.push(e.message));
  p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+': '+decodeURI(r.url()));});
  await p.goto(home);await p.getByRole('link',{name:'互動劇情模擬',exact:false}).first().tap();await p.waitForURL(catalog);
  const before=await p.evaluate(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1','{ "synthetic": "must not change" }');return Object.entries(localStorage).sort();});
  await p.getByRole('link',{name:'開啟北平城門互動測試',exact:true}).tap();
  await p.waitForURL('**/*start=5-1');
  const scene=async name=>await p.locator('body[data-scene="'+name+'"]').waitFor();
  const hit=key=>p.locator('#map [data-action="'+key+'"]').tap();
  const act=key=>p.locator('#choices [data-action="'+key+'"]').tap();
  await scene('town');await hit('town-gate');await scene('gate');
  const art=p.locator('#art');assert.match(await art.getAttribute('src'),/beiping-gate\.webp$/);assert.equal(await art.evaluate(async i=>{await i.decode();return i.naturalWidth;}),1024);
  assert.equal(await p.locator('#map [data-action="gate-camp"]').innerText(),'赴軍營');await hit('gate-camp');await scene('camp');
  assert.equal(await p.locator('#choices [data-action="slope"]').count(),0);await act('letter');await hit('camp-gate');await scene('gate');await hit('gate-town');await scene('town');await hit('town-gate');await hit('gate-camp');await scene('camp');
  await act('ask');assert.equal(await p.locator('#choices [data-action="slope"]').count(),1);
  assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage).sort()), before);
  await p.locator('#reset').tap();await scene('town');
  await p.getByRole('link',{name:'返回互動模擬',exact:true}).tap();await p.waitForURL(catalog);assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage).sort()),before);
  for(const name of ['副章節劇情.html?id=5-1','蜀線第5章攻略.html']){
   await p.goto(guide+encodeURI(name));assert.equal(await p.locator('#beiping-gate-walkthrough a').count(),1);
  }
  assert.deepEqual(bad,[]);await c.close();
 }
 console.log('PASS desktop + mobile existing handbook entry, new gate touch both ways, 5-1 task gating and reset, no formal save writes, original guide detail links.');
}finally{await browser?.close();server?.close();}})().catch(e=>{console.error(e);process.exitCode=1});
