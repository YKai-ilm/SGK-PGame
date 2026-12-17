'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
let playwright;
try { playwright=require('playwright'); } catch {
 playwright=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
}
const base=process.env.GUIDE_BASE||'http://127.0.0.1:42811/swallow/guide/';
process.env.PORT='42811';
const server=process.env.GUIDE_BASE?null:require('./serve.cjs');
const binary=process.env.BROWSER_EXECUTABLE||(['/usr/bin/chromium','/usr/bin/google-chrome'].find(f=>fs.existsSync(f)));
(async()=>{
 let browser;
 try{
  browser=await playwright.chromium.launch(binary?{executablePath:binary,args:['--no-sandbox']}:{channel:'msedge'});
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const origin=new URL(base).origin, foreign=[];
  page.on('request',r=>{if(r.url().startsWith('http')&&new URL(r.url()).origin!==origin)foreign.push(r.url());});
  const go=(n='')=>page.goto(base+n);
  const action=k=>page.locator('#choices [data-action="'+k+'"]');
  const tap=k=>action(k).tap();
  const absent=async k=>assert.equal(await action(k).count(),0,'not available: '+k);
  const body=async (key,value)=>assert.equal(await page.locator('body').getAttribute('data-'+key),String(value));
  const image=async re=>{const el=page.locator('#art');assert.match(await el.getAttribute('src'),re);assert(await el.evaluate(async i=>{await i.decode();return i.naturalWidth>0&&i.naturalHeight>0;}));};
  const snapshot=()=>page.evaluate(()=>({local:Object.fromEntries(Object.entries(localStorage)),session:Object.fromEntries(Object.entries(sessionStorage))}));
  await go();
  await page.evaluate(()=>{localStorage.setItem('sgk-swallow-interface-preview-v1',JSON.stringify({storyEvents:{dongRelief:{completed:true}},guard:'unchanged'}));localStorage.setItem('three-kingdoms-interface-preview-v1','safe');sessionStorage.setItem('guide-guard','safe');});
  const before=await snapshot();
  await go('副章節劇情.html?id=7-1');
  await page.locator('article[data-chapter="7-1"]').waitFor({state:'visible'});
  await page.locator('#xiaopei-walkthrough a[href$="start=7-1"]').tap();
  await page.waitForURL('**/*start=7-1');
  await body('scene','xuzhou');await body('seal-stage',3);await body('pei-stage',0);
  await absent('xu-pei-route');
  await tap('xu-palace');await absent('palace-seal');await tap('palace-mi');await body('scene','palace');
  await absent('xu-pei-route');await body('seal-stage',4);
  await tap('palace-exit');await tap('xu-pei-route');await body('scene','peiRoad');await image(/xiaopei-approach\.webp/);
  await tap('pei-road-xu');await body('scene','xuzhou');await tap('xu-pei-route');await tap('pei-road-town');
  await image(/xiaopei-town\.webp/);await absent('pei-town-east');
  const pinTap=k=>page.locator('#map [data-action="'+k+'"]').tap();
  for(const [id,art] of [['peiInn','客棧'],['peiOffice','役所'],['peiPost','驛站'],['peiGoods','道具店'],['peiArms','武器店'],['peiArmor','防具店']]){
   await pinTap('pei-town-'+id);await body('scene',id);await image(new RegExp(art));await tap('pei-facility-clerk');
   await body('pei-stage',0);await body('pei-count',0);
   if(id==='peiInn'){await tap('pei-rest');assert.match(await page.locator('#log').innerText(),/50 → 100.*52 金/);await tap('pei-rest');assert.match(await page.locator('#log').innerText(),/不收金/);}
   if(id==='peiGoods'){
    await tap('pei-shop-sell');assert.match(await page.locator('#log').innerText(),/沒有可售.*52/);
    await tap('pei-shop-buy');assert.match(await page.locator('#log').innerText(),/42.*1 件/);
    await tap('pei-shop-sell');assert.match(await page.locator('#log').innerText(),/47.*0 件/);
   }
   await pinTap('pei-facility-exit');await body('scene','xiaopei');await absent('pei-town-east');
  }

  await tap('pei-town-inn');await image(/客棧-v1\.webp/);await absent('pei-consent');await absent('pei-chen');
  await tap('pei-lu');await tap('pei-defer');await body('pei-stage',1);await body('pei-count',0);await absent('pei-mi');
  await tap('pei-inn-exit');await body('scene','xiaopei');await absent('pei-town-east');await tap('pei-town-road');
  await body('scene','peiRoad');await tap('pei-road-town');await tap('pei-town-inn');await body('pei-stage',1);
  const duplicate=await action('pei-consent').elementHandle();await tap('pei-consent');await duplicate.evaluate(e=>e.click());await body('pei-count',1);
  await absent('pei-chen');await tap('pei-mi');await body('pei-stage',3);await tap('pei-inn-exit');await absent('pei-town-east');
  await tap('pei-town-inn');await tap('pei-chen');await body('pei-stage',4);await body('scene','lodge');await absent('pei-consent');
  await tap('pei-revisit');assert.match(await page.locator('#log').innerText(),/一次暫借/);
  await tap('pei-inn-exit');await tap('pei-town-east');await body('scene','peiEast');await image(/xiapi\.webp/);
  await tap('pei-east-lantern');assert.match(await page.locator('#log').innerText(),/本頁未替玩家完成/);
  await absent('water');await absent('win');await tap('pei-east-return');await body('scene','xiaopei');
  await tap('pei-town-peiPost');await tap('pei-facility-exit');await body('pei-stage',4);
  await tap('pei-town-inn');await body('pei-stage',4);await body('pei-count',1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(process.env.XIAOPEI_SCREENSHOT)await page.locator('#map').screenshot({path:process.env.XIAOPEI_SCREENSHOT});
  await page.locator('#reset').tap();await body('scene','xuzhou');await body('seal-stage',3);await body('pei-stage',0);await absent('xu-pei-route');
  await go('場景重測.html');await page.evaluate(()=>SceneTest.start('shu-7-1'));await page.waitForURL('**/*start=7-1');
  await go('蜀線第7章攻略.html');await page.locator('#world-route').waitFor();await page.locator('#xiaopei-walkthrough a[href$="start=7-1"]').waitFor();
  await go('泗水撤民互動模擬.html?start=6-2');await tap('xu-palace');await absent('palace-trust');await absent('palace-mi');await tap('palace-exit');await absent('xu-pei-route');
  for(const k of ['xu-north','north-scribe','north-tao','north-mi','sishui-sign','ferry-roster','ferry-liu','ferry-vanguard','ferry-win','ferry-count','ferry-north','north-inner','xu-palace','palace-trust','palace-register','palace-seal'])await tap(k);
  await tap('palace-exit');await absent('xu-pei-route');await tap('xu-palace');await tap('palace-mi');await tap('palace-exit');await tap('xu-pei-route');await tap('pei-road-town');await body('scene','xiaopei');await body('seal-stage',4);
  assert.deepEqual(await snapshot(),before);assert.deepEqual(errors,[]);assert.deepEqual(foreign,[]);
  console.log('PASS 390×844 handbook entry, cumulative 6-2/6-3→7-1 gates, voluntary lodging/once only, archive, dedicated approach, six town services and separate event lodging, reversible exits, separate 7-2 and unchanged saves');
 }finally{await browser?.close();server?.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
