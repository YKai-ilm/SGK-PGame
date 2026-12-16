const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const deps=['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','shared/grain-route.js','共用錢包.js','宛城礦洞場景.js','遭遇敵軍規則.js','宛城進度.js','宛城對話.js','礦洞行旅.js','variants/five-v-five/game.js','內洞水神.js','宛城劇情.js'];
const root=process.argv[2]||path.resolve(__dirname,'..');
function make(swallow,wan,items={},previousLoot={}){
 const key=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1', memory=new Map();
 const base={storyEvents:{hanCampaign:{completed:true},wancheng:{...wan,loot:previousLoot},threeZhang:{ordered:true,guangzongRecovered:true,quyangOrdered:true}},storyItems:items,rewards:{wallet:{coins:721,diamonds:0},history:[{key:'wan-old'}]}};
 memory.set(key,JSON.stringify(base));
 const load=k=>JSON.parse(memory.get(k)||'{}'),save=(k,v)=>memory.set(k,JSON.stringify(v));
 const c={SWALLOW_CAMPAIGN:swallow,SwallowCampaign:{syncParty(){}},StrategyPoints:{canAppoint:()=>true},structuredClone,crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}};
 c.window=c;vm.createContext(c);
 for(const f of deps){let t=fs.readFileSync(path.join(root,f),'utf8');if(swallow&&!f.startsWith('variants/'))t=t.replaceAll('three-kingdoms-','sgk-swallow-').replaceAll('.png','.webp');vm.runInContext(t,c,{filename:f});}
 const W=c.WanQuest,U=c.WanQuestUI,g=c.FiveVFiveGame;let last={},notices=[],scene='';
 U.install({state:{},talk:(lines,action)=>{last={lines,action}},end(){},render(){},notice:s=>notices.push(s),go:s=>scene=s});
 const click=(s,n)=>{const point=U.scene(s).points.find(p=>p[0]===n);assert(point,n+' missing at '+s);last={};point[3]();return last.action;};
 const has=(s,n)=>U.scene(s).points.some(p=>p[0]===n);
 const state=()=>load(key);
 const gameState=()=>g.read(), setGame=s=>save(g.key,s);
 return {W,U,g,c,click,has,state,gameState,setGame,scene:()=>scene,last:()=>last};
}
const completed={ordered:true,letter:true,won:true,shown:true,settled:true,completed:true,surrendered:true};
{
 const x=make(true,completed,{surrenderLetter:1,redGoldOre:5,letterXPBook120:2},{mineCartBarrel:true});
 const {W,U,g,c,click,has,state,gameState,setGame}=x;
 const before=state();
 assert.equal(W.revisitStage(),'available');assert(has('宛城外圍','城外礦洞'));click('宛城外圍','城外礦洞');assert.equal(x.scene(),'礦洞入口');
 for(const name of Object.keys(c.WanMineScenes))assert(W.canEnter(name),name);
 assert.equal(Object.keys(c.WanMineScenes).length,19);assert(!has('石乳深窟','趙弘'));
 assert.deepEqual(state(),before,'opening map must not write/normalize the old save');
 assert(!W.collect('mineCartBarrel'));assert(W.collect('mineOpenBarrel'));assert(!W.collect('mineOpenBarrel'));
 assert(W.collect('deepBlackOre'));assert(!W.identifyBlackOre());assert(W.minerClue());assert(W.collect('goldenRat'));
 assert.equal(click('廢棄採掘場','陳太爺'),'wan:revisitRequest');assert(U.finish('wan:revisitRequest'));assert(U.finish('wan:revisitRequest'));
 assert.equal(W.revisitStage(),'requested');assert(!W.revisit('revisitCollect'));assert(has('石乳深窟','趙弘'));
 assert.equal(click('石乳深窟','趙弘'),'wan:zhaoBattle');
 let s=gameState();s.caveWard=2;setGame(s);g.beginMineMove('礦洞入口','舊礦道');assert.equal(gameState().mineArrival.to,'舊礦道');g.ackMineArrival(gameState().mineArrival.id);
 g.beginMineMove('石乳深窟','石乳深窟',false,false,true);
 s=gameState();assert(s.battle.zhaoCave);assert.equal(s.battle.enemies.length,5);assert(!s.battle.enemies.some(e=>e.name==='韓忠'));
 g.retreat();g.returnFromBattle();c.MineTravel.resume({},()=>{});assert(!W.progress().zhaoCaveWon);
 g.beginMineMove('石乳深窟','石乳深窟',false,false,true);
 s=gameState();s.battle.enemies.forEach(e=>e.hp=0);setGame(s);g.setMode('charge');for(let i=0;i<40&&!gameState().battle.outcome;i++)g.step();assert.equal(gameState().battle.outcome,'victory');assert.equal(gameState().items.criticalPill,1);
 g.returnFromBattle();const arrival={};c.MineTravel.resume(arrival,()=>{});assert.equal(arrival.scene,'石乳深窟');assert(W.progress().zhaoCaveWon);
 assert.throws(()=>g.beginMineMove('石乳深窟','石乳深窟',false,false,true));
 assert.equal(click('石乳深窟','萬年石乳'),'wan:revisitCollect');assert(U.finish('wan:revisitCollect'));assert(U.finish('wan:revisitCollect'));assert.equal(state().storyItems.stoneMilk,1);
 assert.equal(click('廢棄採掘場','陳太爺'),'wan:revisitDeliver');assert(U.finish('wan:revisitDeliver'));assert(U.finish('wan:revisitDeliver'));assert.equal(state().storyItems.stoneMilk,0);assert.equal(W.revisitStage(),'delivered');
 assert.equal(click('廢棄採掘場','陳太爺'),'wan:identifyBlackOre');assert(U.finish('wan:identifyBlackOre'));assert(W.canBefriendRat());assert.equal(click('地下溪谷','老鼠'),'wan:befriendRat');assert(U.finish('wan:befriendRat'));assert(W.progress().goldenRatFollowing);
 for(const k of Object.keys(completed))assert.equal(state().storyEvents.wancheng[k],completed[k]);
 assert.deepEqual(state().storyEvents.threeZhang,before.storyEvents.threeZhang);
 assert.equal(state().storyItems.surrenderLetter,1);assert.equal(state().storyItems.letterXPBook120,2);assert.equal(state().rewards.wallet.coins,721);
 assert.throws(()=>W.begin());
 console.log('PASS legacy letter -> 19 cave rooms -> travel -> Zhao retreat/retry/victory -> stone milk -> basalt & rat (no duplicate receipt/reward or chapter rollback)');
}
{
 const x=make(true,{...completed,mineCollected:true},{surrenderLetter:0,stoneMilk:1});
 assert(x.W.revisit('revisitRequest'));assert.equal(x.W.revisitStage(),'collected');assert(!x.W.canChallengeZhao());
 assert(x.W.revisit('revisitDeliver'));assert(!x.W.revisit('revisitDeliver'));assert.equal(x.state().storyItems.surrenderLetter,0);
 const y=make(true,{...completed,milkDelivered:true,mineCollected:true});
 assert(y.has('宛城外圍','城外礦洞'));assert.equal(y.W.revisitStage(),'delivered');assert(!y.W.revisit('revisitRequest'));
 const z=make(true,{...completed,ordered:false});
 assert(z.has('宛城外圍','城外礦洞'));assert(z.W.canEnter('石乳深窟'));
 console.log('PASS historical carried milk, prior delivery, and direct-victory completed save');
}
{
 const x=make(true,{ordered:true,mineBriefed:true,hanWon:false,zhaoCaveWon:true});
 assert(x.has('宛城外圍','城外礦洞'));assert.equal(x.W.revisitStage(),null);assert(!x.W.revisit('revisitRequest'));
 assert.equal(x.click('廢棄採掘場','陳太爺'),'wan:mineFound');assert(x.U.finish('wan:mineFound'));
 assert.equal(x.last().action,'wan:mineRequested');assert(x.U.finish('wan:mineRequested'));
 assert.equal(x.click('石乳深窟','萬年石乳'),'wan:mineCollected');assert(x.U.finish('wan:mineCollected'));
 assert.equal(x.click('廢棄採掘場','陳太爺'),'wan:letter');assert(x.U.finish('wan:letter'));assert.equal(x.state().storyItems.surrenderLetter,1);
 const y=make(false,completed);
 assert(!y.W.canEnter('礦洞入口'));assert(!y.has('宛城外圍','城外礦洞'));assert.equal(y.W.revisitStage(),null);
 const z=make(true,{ordered:true,letter:true});assert(!z.W.canEnter('礦洞入口'));assert(!z.W.revisit('revisitRequest'));
 const w=make(true,{ordered:true,won:true,shown:true});assert(w.has('宛城外圍','城外礦洞'),'won but not yet reported');
 const old=make(true,{ordered:true,hanWon:true,zhaoCaveWon:true},{surrenderLetter:1});
 assert(old.has('宛城外圍','城外礦洞'));assert.equal(old.click('廢棄採掘場','陳太爺'),'wan:revisitRequest');assert(old.last().lines.some(([,line])=>line.includes('不必再寫')));assert(old.U.finish('wan:revisitRequest'));
 assert.equal(old.click('石乳深窟','萬年石乳'),'wan:revisitCollect');assert(old.U.finish('wan:revisitCollect'));
 assert.equal(old.click('廢棄採掘場','陳太爺'),'wan:revisitDeliver');assert(old.U.finish('wan:revisitDeliver'));assert.equal(old.state().storyItems.surrenderLetter,1);assert.equal(old.state().storyEvents.wancheng.won,undefined);assert(old.state().storyEvents.wancheng.hanWon);
 const current=make(true,{ordered:true,mineBriefed:true,milkDelivered:true,letter:true},{surrenderLetter:1});assert.equal(current.W.revisitStage(),null,'modern obtained letter is not a legacy side-quest trigger');
 console.log('PASS current story route still grants its original letter; uncompleted and defense saves do not get post-war unlock');
}
{
 const x=make(true,completed);
 const s=x.gameState();s.items.protectionSmoke=1;x.setGame(s);
 const pond=x.c.CaveWaterGod;
 for(const action of ['rest','ward','offer','honest','accept'])assert(pond.act(action),action);
 assert.equal(x.gameState().caveWard,3);
 assert.equal(x.gameState().items.strengthPill,1);
 assert(!pond.act('accept'));
 assert.equal(x.gameState().items.strengthPill,1);
 assert(x.state().storyEvents.threeZhang.quyangOrdered);
 console.log('PASS post-war wishing pond reaches the final branch once without changing campaign progress');
}
