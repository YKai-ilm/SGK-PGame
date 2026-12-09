'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
process.env.PORT='42706';
const server=require('./serve.cjs');
(async()=>{
 let browser;
 try {
  browser=await chromium.launch({channel:'msedge',headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  page.setDefaultTimeout(8000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.GameAudioShell=true;});
  await page.goto('http://127.0.0.1:42706/swallow/battle.html?campaign=1');
  await page.evaluate(()=>{
   const g=FiveVFiveGame,s=g.read();s.scene='徐州';localStorage.setItem(g.key,JSON.stringify(s));g.sweep();
   const v=g.read();
   v.party=[{...v.party[0],name:'劉備',hp:100,max:1000,rage:39,magicAttack:100,support:100,speed:10000}];
   v.sp=v.spMax=30;v.support={};v.battle.formationOrder=[0];v.battle.orders={};v.battle.planners=[0];v.battle.planAt=0;v.battle.turn=0;v.battle.enemies.forEach(e=>{e.attack=1;e.magicAttack=1;});
   localStorage.setItem(g.key,JSON.stringify(v));
  });
  await page.reload();
  const command=page.locator('[data-command=martial]'),heal=page.getByRole('button',{name:/^仁德.*怒氣 40/});
  await command.click();assert(await heal.isDisabled());
  await page.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.party[0].rage=40;localStorage.setItem(g.key,JSON.stringify(s));});
  await page.reload();await command.click();assert(await heal.isEnabled());await heal.click();
  await page.locator('.unit[data-side=ally][data-index="0"]').click();
  const audit=()=>page.evaluate(()=>{const s=FiveVFiveGame.read();return [s.party[0].rage,s.party[0].hp,s.sp,s.battle.orders[0]?.kind];});
  assert.deepEqual(await audit(),[40,100,30,'martial']);
  await page.reload();assert.deepEqual(await audit(),[40,100,30,'martial']);
  await page.locator('#executeRound').click();
  await page.waitForFunction(()=>FiveVFiveGame.read().battle.log.some(x=>x.includes('仁德')));
  const [rage,hp,sp]=await audit();assert(rage<40,'spend rage during execution');assert(hp>100,'heal succeeded');assert.equal(sp,30,'martial action uses no SP');
  await page.evaluate(()=>{
   const g=FiveVFiveGame,s=g.read(),b=s.battle;
   Object.assign(s.party[0],{name:'呂蒙',hp:100,max:1000,rage:60,attack:100,magicAttack:100,speed:10000});
   Object.assign(b,{phase:'planning',mode:'manual',outcome:null,orders:{},planners:[0],planAt:0,turn:0});
   Object.assign(b.enemies[0],{hp:1000,max:1000,def:0,mdef:0});
   localStorage.setItem(g.key,JSON.stringify(s));
  });
  await page.reload();await command.click();await page.getByRole('button',{name:/^白衣渡江.*怒氣 60/}).click();
  await page.locator('.unit[data-side=enemy][data-index="0"]').click();
  assert.equal(await page.evaluate(()=>FiveVFiveGame.read().battle.orders[0].index),0);
  await page.locator('#executeRound').click();
  await page.waitForFunction(()=>FiveVFiveGame.read().battle.log.some(x=>x.includes('白衣渡江')));
  assert(await page.evaluate(()=>FiveVFiveGame.read().battle.enemies[0].hp<1000));
  assert.deepEqual(errors,[]);
  console.log('PASS 390px campaign: insufficient rage, weapon menu, target, queue survives reload, execution heals and spends rage only');
 } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

