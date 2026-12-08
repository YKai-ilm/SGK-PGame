
const {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
process.env.PORT='42687';
const server=require('./serve.cjs');
const locations=[['徐州','xuzhou'],['長社','changshe'],['宛城','wancheng'],['廣宗','guangzong'],['下曲陽','xiaquyang']];
const shops=[['武器店','武器鋪','鐵匠','weapon'],['防具店','防具鋪','甲匠','armor'],['道具店','道具鋪','雜貨掌櫃','item']];
(async()=>{let b;try{
 b=await chromium.launch({channel:'msedge',headless:true});const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.GameAudioShell=true;});
 const url=s=>'http://127.0.0.1:42687/swallow/'+encodeURIComponent(s)+'.html',key='sgk-swallow-xuzhou-story-v1',point=n=>p.locator('[data-name="'+n+'"]');
 await p.goto(url('主介面流程預覽'));
 await p.evaluate(()=>{localStorage.setItem('three-kingdoms-interface-preview-v1','{"sentinel":1}');localStorage.setItem('sgk-swallow-interface-preview-v1',JSON.stringify({mode:'story',storyFaction:'蜀',tutorial:{status:'completed'},storyEvents:{grainRoute:{armyFormed:true,completed:true,reported:true},yellowOpening:{reported:true},hanCampaign:{dispatched:true,departed:true,completed:true,southOrdered:true,luHeard:true},wancheng:{ordered:true,won:true,shown:true,settled:true,completed:true},threeZhang:{ordered:true,guangzongRecovered:true,reported:true,quyangOrdered:true,quyangRecovered:true,chapterCompleted:true}}}));});
 const categoryLists={};
 for(const [town,city]of locations){
  const isXu=city==='xuzhou';
  const open=async()=>{await p.evaluate(({key,town,isXu})=>{localStorage.setItem(key,JSON.stringify({scene:isXu?'內城':town,flags:{introduced:true},history:[],active:null}));const g=FiveVFiveGame,v=g.read();v.world={...v.world,current:town};v.scene=town;localStorage.setItem(g.key,JSON.stringify(v));},{key,town,isXu});await p.goto(url(isXu?'徐州劇情':'漢軍會師'));};
  for(const [title,outside,speaker,slot]of shops){
   await open();
   await point(isXu?title:outside).click({timeout:6000});await point(speaker).click({timeout:6000});
   assert(await p.locator('#dialogue').isVisible());assert(!(await p.locator('#menu[open]').count()));assert(!await p.getByRole('button',{name:'查看服務',exact:true}).count());
   if(city==='xiaquyang'&&slot==='weapon'){await p.reload();assert(await p.locator('#dialogue').isVisible(),'saved shop greeting resumes');}
   await p.locator('#nextLine').click();await p.locator('#menu[open]').waitFor();
   assert.equal(await p.locator('#menuTitle').textContent(),title);
   const expected=await p.evaluate(({city,slot})=>slot==='item'?TownItemShop.stock(city).items.map(x=>x.name):slot==='weapon'?[...new Set(TownItemShop.equipmentCatalogue(city,slot).map(x=>EquipmentSystem.weaponLabels[x.weaponType]||x.weaponType))]:TownItemShop.equipmentCatalogue(city,slot).map(x=>x.name),{city,slot});
   const buttons=await p.locator('#menuButtons button').allTextContents();assert.equal(buttons.length,expected.length+1);
   expected.forEach((name,i)=>assert(buttons[i].startsWith(name),[town,slot,name,buttons[i]].join(' ')));
   if(slot==='weapon')categoryLists[town]=expected;
  }
  console.log('PASS',town,'three merchants: dialogue, direct catalogue, local stock');
 }
 assert(new Set(Object.values(categoryLists).map(x=>JSON.stringify(x))).size>1,'weapon lists must vary');
 assert.equal(await p.evaluate(()=>localStorage.getItem('three-kingdoms-interface-preview-v1')),'{"sentinel":1}');
 assert.deepEqual(errors,[]);
 }finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
