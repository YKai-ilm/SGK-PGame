const assert=require('node:assert/strict'), {chromium}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
process.env.PORT='42791';const server=require('./serve.cjs');
(async()=>{let b;try{
 b=await chromium.launch({channel:'msedge',headless:true});const url='http://127.0.0.1:42791/';
 const cases=[['吞食舊勸降書已通關',true,true,{ordered:true,letter:true,won:true,shown:true,settled:true,completed:true},1],['吞食舊勸降書未通關',true,true,{ordered:true,hanWon:true,hanShown:true},1],['吞食新流程未受委任',true,false,{},0],['吞食新流程已受委任',true,true,{ordered:true,mineBriefed:true},0],['走防舊進度不變',false,false,{ordered:true,letter:true,won:true,shown:true,settled:true,completed:true},1]];
 for (const [label,swallow,expect,wan,letter] of cases){
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 const key=(swallow?'sgk-swallow-':'three-kingdoms-'), prior=wan.completed?{ordered:true,guangzongRecovered:true,quyangOrdered:true}:{};
 await p.addInitScript(({key,swallow,wan,letter,prior})=>{window.GameAudioShell=true;if(localStorage.getItem('cave-revisit-fixture'))return;localStorage.setItem('cave-revisit-fixture','1');localStorage.setItem(key+'interface-preview-v1',JSON.stringify({version:1,tutorial:{status:'skipped'},mode:'story',storyFaction:'蜀',teams:{'story:蜀':{slots:['劉備','關羽','張飛']}},unlocks:{story:{heroes:['劉備','關羽','張飛'],letters:['劉','備','關','羽','張','飛']},battle:{heroes:[],letters:[]}},storyItems:{surrenderLetter:letter,redGoldOre:5},storyEvents:{grainRoute:{armyFormed:true,completed:true},yellowOpening:{completed:true},hanCampaign:{departed:true,southOrdered:true,completed:true},wancheng:wan,threeZhang:prior},rewards:{wallet:{coins:721,diamonds:0}}}));localStorage.setItem(key+'xuzhou-story-v1',JSON.stringify({scene:swallow?'南陽軍前':'宛城外圍',flags:{},history:[],active:null}));if(swallow)localStorage.setItem(key+'taoyuan-dialogue-v1',JSON.stringify({party:['關羽','張飛'],seen:['oath']}));},{key,swallow,wan,letter,prior});
 const base=url+(swallow?'swallow/':''); if(swallow){await p.goto(base+'主介面流程預覽.html');await p.waitForFunction(()=>!!window.FiveVFiveGame);await p.evaluate(()=>{const g=FiveVFiveGame,s=g.read();s.world={current:'長社'};s.coins=721;s.villageCoinsReceived=721;s.caveWard=2;localStorage.setItem(g.key,JSON.stringify(s));});}
 await p.goto(base+'漢軍會師.html');await p.waitForFunction(()=>!!window.WanQuestUI);p.setDefaultTimeout(12000);
 const scene=async name=>{try{await p.waitForFunction(n=>document.querySelector('#place')?.innerText===n,name);}catch(e){console.error({label,wanted:name,url:p.url(),place:await p.locator('#place').allTextContents(),cards:(await p.locator('[data-name]').evaluateAll(a=>a.map(x=>x.dataset.name))).slice(0,15),errs});throw e;}};
 const card=name=>p.locator('[data-name="'+name+'"]');
 if(swallow){await scene('南陽軍前');await card(wan.ordered?'前往宛城':'宛城軍情').tap();}await scene('宛城外圍');
 assert.equal(await card('城外礦洞').count(),expect?1:0);if(expect){await card('城外礦洞').tap();await scene('礦洞入口');await p.locator('#backdrop').evaluate(i=>i.decode());await card('宛城外圍').tap();await scene('宛城外圍');await p.reload();await scene('宛城外圍');assert(await card('城外礦洞').isVisible());}
 if(swallow){await card('離開').tap();await scene('南陽軍前');}
 const state=await p.evaluate(k=>JSON.parse(localStorage.getItem(k+'interface-preview-v1')),key);
 assert.equal(state.storyItems.surrenderLetter,letter);assert.equal(state.storyItems.redGoldOre,5);assert.equal(!!state.storyEvents.wancheng.won,!!wan.won);
 assert.deepEqual(state.storyEvents.threeZhang,prior);assert.deepEqual(errs,[]);console.log('PASS '+label+'：'+(swallow?'南陽 ↔ 宛城外圍，':'宛城外圍，')+'入口 '+(expect?'可點、畫面可載入、可返回和重載':'保持關閉')+'，舊道具／章節保留');await ctx.close();}
 }finally{await b?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});