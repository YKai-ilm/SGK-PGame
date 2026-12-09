'use strict';
const assert=require('node:assert/strict');
const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
process.env.PORT='42719';const server=require('./serve.cjs');
(async()=>{let browser;try{
 browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.GameAudioShell=true;});
 const base='http://127.0.0.1:42719/';
 await page.goto(base+'swallow/battle.html?campaign=1');
 const proof=await page.evaluate(()=>{
  const g=FiveVFiveGame,m=SwallowMartial,profileKey='sgk-swallow-interface-preview-v1',name='測試主將';
  const verify=(value,msg)=>{if(!value)throw Error(msg);};
  const originalProfile={};PlayerOfficer.create(originalProfile,name,'武',{requireTutorial:false});
  function fixture(style){const profile=structuredClone(originalProfile);profile.playerOfficer.style=style;localStorage.setItem(profileKey,JSON.stringify(profile));localStorage.removeItem(g.key);const s=g.read();s.scene='徐州';localStorage.setItem(g.key,JSON.stringify(s));g.sweep();const v=g.read();
   const unit=(name,hp)=>({name,hp,max:1000,rate:1,attack:100,magicAttack:100,def:0,mdef:0,support:100,rage:100,level:1,xp:0});
   v.party=[{...unit(name,650),playerCard:true},unit('張飛',350)];v.battle.enemies=[unit('敵壹',1000),unit('敵貳',1000),unit('敵參',1000),unit('敵肆',1000),unit('敵伍',1000)];
   v.battle.formation='line';v.battle.enemyFormation='line';v.battle.formationActive=false;v.battle.enemyFormationActive=false;v.battle.formationOrder=[0,1];v.battle.formationCells=[0,1];v.battle.orders={};v.battle.planners=[0,1];v.battle.planAt=0;v.battle.turn=0;v.battle.phase='planning';v.battle.mode='manual';m.ensure(v);return v;
  }
  const outcomes=[];
  for(const style of ['武','謀','統','魅','全能']){
   const s=fixture(style),u=s.party[0];const list=m.list(s,u);verify(list.length===2,style+' shows both skills');
   for(const d of list){const v=fixture(style),p=v.party[0],target=d.target==='自身'?0:d.side==='ally'?1:0;
    if(d.mode==='被動'){verify(!m.can(v,p,d.id,target),d.name+' is not castable');if(d.type==='focus'){verify(m.attackFactor(v,p,v.battle.enemies[0])===1,'focus starts at zero');for(let i=0;i<5;i++)m.afterAttack(v,p);verify(m.attackFactor(v,p,v.battle.enemies[0])===1.5&&m.effect(v,p,'defenseUp')?.power===.1,'focus builds to 50%, plus defense');verify(m.attackFactor(v,p,v.battle.enemies[1])===1,'focus resets on new target');}else{for(let i=0;i<9;i++)m.afterAttack(v,p);verify(m.state(v,p).blocks===3,'block caps at three');verify(m.reduction(v,p,100,'magic')===100,'block does not absorb magic');verify(m.reduction(v,p,100,'physical')===25&&m.state(v,p).blocks===2,'block absorbs 75% physical');v.battle.round++;verify(m.effect(v,p,'haste')?.power===.15,'block grants next-round speed');}outcomes.push(d.name);continue;}
    if(d.type==='cleansePlayer'){m.state(v,v.party[1]).effects.stun={power:1,until:9};m.state(v,v.party[1]).dots.test={amount:10,until:9};}
    verify(m.can(v,p,d.id,target),d.name+' can cast');m.beginAction(v);m.cast(v,{side:'ally',index:0},d.id,target);m.endAction(v,p,'martial');
    verify(p.rage===100-d.cost,d.name+' exact rage deduction');
    if(d.type==='cleave')verify(v.battle.enemies[0].hp<1000&&v.battle.enemies[1].hp<1000&&m.effect(v,v.battle.enemies[0],'physicalBreak')?.power===.2,'cleave hits and debuffs row');
    if(d.type==='playerMagicBreak')verify(m.effect(v,v.battle.enemies[0],'magicBreak')?.power===.30,'magic break applies after damage');
    if(d.type==='playerSlow'){verify(v.battle.enemies[0].hp===1000&&!m.effect(v,v.battle.enemies[0],'slow'),'slow delayed, no damage');v.battle.round++;verify(m.effect(v,v.battle.enemies[0],'slow')?.power===.30&&m.effect(v,v.battle.enemies[0],'attackDown')?.power===.20,'slow starts next round, attack down retained');}
    if(d.type==='shield')verify(m.state(v,v.party[1]).shield?.amount===160&&m.effect(v,v.party[1],'guard')?.power===.15,'shield plus mitigation');
    if(d.type==='heal')verify(v.party[1].hp===505&&m.effect(v,v.party[1],'guard')?.power===.15,'healing plus mitigation');
    if(d.type==='cleansePlayer')verify(!m.effect(v,v.party[1],'stun')&&m.state(v,v.party[1]).dots.test,'cleanse does not clear DoT');if(d.type==='cleansePlayer'){v.battle.round++;verify(m.effect(v,v.party[1],'haste')?.power===.2,'cleanse grants next-round speed');}
    if(d.type==='multiStrike')verify(v.battle.enemies[0].hp===745&&m.effect(v,v.battle.enemies[0],'defenseDown')?.power===.15,'three hits plus final dual-defense debuff');
    if(d.type==='guard')verify(m.reduction(v,p,100,'magic')===60&&m.effect(v,p,'attackUp')?.power===.15,'guard mitigates 40% and buffs attack');
    outcomes.push(d.name);
   }
  }
  const s=fixture('武');s.party=s.party.slice(0,1);s.battle.planners=[0];s.battle.formationOrder=[0];localStorage.setItem(g.key,JSON.stringify(s));
  return outcomes;
 });
 assert.equal(new Set(proof).size,10);console.log('PASS all five player styles and ten individual effects: '+proof.join('、'));
 await page.reload();await page.locator('[data-command=martial]').click();
 await page.getByRole('button',{name:/^破陣一擊.*怒氣 60/}).click();
 await page.locator('.unit[data-side=enemy][data-index="0"]').click();
 assert.equal(await page.evaluate(()=>FiveVFiveGame.read().battle.orders[0].kind),'martial');
 await page.locator('#executeRound').click();await page.waitForFunction(()=>FiveVFiveGame.read().battle.log.some(x=>x.includes('破陣一擊')));
 await page.goto(base+encodeURI('三哥吞食武將技能表.html'));
 const guide=page.locator('#playerStyleSkills');await guide.locator('article').first().waitFor();
 assert.equal(await guide.locator('article').count(),5);const t=await guide.innerText();for(const n of proof)assert(t.includes(n),n+' in guide');
 assert.deepEqual(errors,[]);console.log('PASS 390px existing profile battle menu targets and casts, all ten in the guide');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
