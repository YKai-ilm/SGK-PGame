
const {chromium}=require(process.env.SGK_PLAYWRIGHT || process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
process.env.PORT='42687';
const origin=process.env.SGK_SHOP_TEST_ORIGIN||'http://127.0.0.1:42687';
const server=process.env.SGK_SHOP_TEST_ORIGIN?null:require('./serve.cjs');
const locations=[['徐州','xuzhou'],['長社','changshe'],['宛城','wancheng'],['廣宗','guangzong'],['下曲陽','xiaquyang'],['陳留','chenliu']];
const shops=[['武器店','武器鋪','鐵匠','weapon'],['防具店','防具鋪','甲匠','armor'],['道具店','道具鋪','雜貨掌櫃','item']];
(async()=>{let b;try{
 b=await chromium.launch({...(process.env.SGK_CHROMIUM?{executablePath:process.env.SGK_CHROMIUM}:{channel:'msedge'}),headless:true});const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.GameAudioShell=true;delete Navigator.prototype.serviceWorker;});
 const url=s=>origin+'/swallow/'+encodeURIComponent(s)+'.html',key='sgk-swallow-xuzhou-story-v1',point=n=>p.locator('[data-name="'+n+'"]');
 await p.goto(url('主介面流程預覽'));
 await p.evaluate(()=>{localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":1}');localStorage.setItem('sgk-swallow-interface-preview-v1',JSON.stringify({mode:'story',storyFaction:'蜀',tutorial:{status:'completed'},storyEvents:{grainRoute:{armyFormed:true,completed:true,reported:true},yellowOpening:{reported:true},hanCampaign:{dispatched:true,departed:true,completed:true,southOrdered:true,luHeard:true},wancheng:{ordered:true,won:true,shown:true,settled:true,completed:true},dongCoalition:{ordered:true,registered:true},threeZhang:{ordered:true,guangzongRecovered:true,reported:true,quyangOrdered:true,quyangRecovered:true,chapterCompleted:true}}}));});
 if(process.env.SGK_SHOP_TEST_OVERRIDE)await p.route(/\/城鎮道具店\.js(?:\?.*)?$|\/%E5%9F%8E%E9%8E%AE%E9%81%93%E5%85%B7%E5%BA%97\.js(?:\?.*)?$/i,r=>r.fulfill({path:process.env.SGK_SHOP_TEST_OVERRIDE,contentType:'text/javascript'}));
 const categoryLists={};
 for(const [town,city]of locations){
  const isXu=city==='xuzhou';
  const open=async()=>{await p.evaluate(({key,town,isXu})=>{localStorage.setItem(key,JSON.stringify({scene:isXu?'內城':town,flags:{introduced:true},history:[],active:null}));const g=FiveVFiveGame,v=g.read();v.world={...v.world,current:town};v.scene=town;localStorage.setItem(g.key,JSON.stringify(v));},{key,town,isXu});await p.goto(url(isXu?'徐州劇情':city==='chenliu'?'討董會盟':'漢軍會師')+(city==='chenliu'?'?town='+encodeURIComponent(town):''));};
  for(const [title,outside,speaker,slot]of shops){
   await open();
   await point(isXu?title:outside).click({timeout:6000});await point(speaker).click({timeout:6000});
   assert(await p.locator('#dialogue').isVisible());assert(!(await p.locator('#menu[open]').count()));assert(!await p.getByRole('button',{name:'查看服務',exact:true}).count());
   if(city==='xiaquyang'&&slot==='weapon'){await p.reload();assert(await p.locator('#dialogue').isVisible(),'saved shop greeting resumes');}
   await p.locator('#nextLine').click();await p.locator('#menu[open]').waitFor();
   assert.equal(await p.locator('#menuTitle').textContent(),title);
   const expected=await p.evaluate(({city,slot})=>slot==='item'?TownItemShop.stock(city).items.map(x=>x.name):slot==='weapon'?[...new Set(TownItemShop.equipmentCatalogue(city,slot).map(x=>EquipmentSystem.weaponLabels[x.weaponType]||x.weaponType))]:TownItemShop.equipmentCatalogue(city,slot).map(x=>x.name),{city,slot});
   const buttons=await p.locator('#menuButtons button').allTextContents();assert.equal(buttons.length,expected.length+2);
   expected.forEach((name,i)=>assert(buttons[i].startsWith(name),[town,slot,name,buttons[i]].join(' ')));

   if(slot==='weapon')categoryLists[town]=expected;
   assert.equal(buttons.at(-2),'出售物品');
   if(city==='xuzhou'&&slot==='item'){
    const before=await p.evaluate(()=>FiveVFiveGame.read().coins);
    await p.getByRole('button',{name:'出售物品',exact:true}).tap();
    await p.getByRole('button',{name:/赤心丹.*可售/}).tap();
    await p.getByRole('button',{name:/確認出售 1 件/}).tap();
    assert.match(await p.locator('#menuText').innerText(),/已出售 赤心丹 ×1，收到 5 金幣/);
    await p.getByRole('button',{name:'返回道具店',exact:true}).tap();
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>{const s=FiveVFiveGame.read();return [s.coins,s.items.redHeartPill];}),[before+5,4]);
   } else if(city==='xuzhou'){
    const id='regional-drop-'+slot,name=slot==='weapon'?'短劍':'厚布衣',price=slot==='weapon'?50:60;
    const before=await p.evaluate(({id,name,slot})=>{const g=FiveVFiveGame,s=g.read();s.equipmentImported=true;s.equipment??={};s.equipment.story??={items:[],loadouts:{}};const b=s.equipment.story;b.items.push({id,name,slot,...(slot==='weapon'?{weaponType:'sword'}:{})},{id:id+'-on',name,slot,...(slot==='weapon'?{weaponType:'sword'}:{})});b.loadouts.劉備??={};b.loadouts.劉備[slot]=id+'-on';localStorage.setItem(g.key,JSON.stringify(s));return s.coins;},{id,name,slot});
    await p.getByRole('button',{name:'出售物品',exact:true}).tap();
    await p.getByRole('button',{name:new RegExp(name+'.*可售 1')}).tap();
    await p.getByRole('button',{name:/確認出售 1 件/}).tap();
    assert.match(await p.locator('#menuText').innerText(),new RegExp('已出售 '+name));
    assert.deepEqual(await p.evaluate(({id,slot})=>{const s=FiveVFiveGame.read();return [s.coins,s.equipment.story.items.some(i=>i.id===id),s.equipment.story.loadouts.劉備[slot]];},{id,slot}),[before+price,false,id+'-on']);
    await p.getByRole('button',{name:'返回'+title,exact:true}).tap();
   } else {
    await p.getByRole('button',{name:'出售物品',exact:true}).tap();
    assert.match(await p.locator('#menuTitle').innerText(),/出售物品/);
    await p.getByRole('button',{name:'返回'+title,exact:true}).tap();
    assert.equal(await p.locator('#menuTitle').innerText(),title);
   }
  }
  console.log('PASS',town,'three merchants: dialogue, direct catalogue, local stock');
 }
 assert(new Set(Object.values(categoryLists).map(x=>JSON.stringify(x))).size>1,'weapon lists must vary');
 assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),'{"sentinel":1}');
 // Shared dialogue scripts must retain defense's original service flow.
 const defenseProfile=await p.evaluate(()=>JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')));
 await p.evaluate(profile=>localStorage.setItem('three-kingdoms-interface-preview-v1',JSON.stringify(profile)),defenseProfile);
 for(const town of ['徐州','長社','下曲陽','陳留']){const isXu=town==='徐州';await p.evaluate(({town,isXu})=>localStorage.setItem('three-kingdoms-xuzhou-story-v1',JSON.stringify({scene:isXu?'內城':town,flags:{introduced:true},history:[],active:null})),{town,isXu});await p.goto(origin+'/'+encodeURIComponent(isXu?'徐州劇情':town==='陳留'?'討董會盟':'漢軍會師')+'.html'+(town==='陳留'?'?town='+encodeURIComponent(town):''));await point(isXu?'武器店':'武器鋪').click({timeout:5000});await point('鐵匠').click();if(isXu){assert(await p.locator('#dialogue').isVisible());await p.locator('#nextLine').click();}else{assert(!await p.locator('#dialogue').isVisible());assert(await p.getByRole('button',{name:'查看服務',exact:true}).isVisible());await p.getByRole('button',{name:'查看服務',exact:true}).click();}assert.equal(await p.locator('#menuTitle').innerText(),'武器店');console.log('PASS defense original shop flow',town);}
 assert.deepEqual(errors,[]);
 }finally{await b?.close();server?.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
