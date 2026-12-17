'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/閬中更鼓劇情.js'),'utf8');
for(const keep of [false,true]){
 let completed=false,opened,notices=0;
 const origin='成都郊壇',camp='閬中東征營';
 const intact={storyFaction:'蜀',storyEvents:{chengduAccession:{status:'ceremonyRecorded',runId:'old-173',jingzhou:keep?'loss':'rescue'},maichengRoutes:{unmodified:true}},wallet:{coins:901},party:['張飛']};
 let saved=JSON.stringify(intact),settlement={scene:origin,active:null};
 const env={SWALLOW_CAMPAIGN:true,crypto:require('node:crypto').webcrypto,ChengduAccessionUI:{completed:()=>completed},localStorage:{getItem:k=>k==='sgk-swallow-xuzhou-story-v1'?JSON.stringify(settlement):saved,setItem:(_,v)=>saved=v}};
 env.window=env;
 const api={state:settlement,talk:(lines,action)=>settlement.active={lines,action,index:0},menu:(a,b,choices)=>opened=Object.fromEntries(choices),go:place=>{settlement.scene=place;api.end();},end:()=>settlement.active=null,render:()=>{},notice:()=>notices++};
 vm.runInNewContext(src,env);const ui=env.LangzhongWatchUI;ui.install(api);
 const flags=()=>JSON.parse(saved).storyEvents.langzhongWatch;
 const click=label=>{const p=ui.scene(settlement.scene).points.find(([name])=>name===label);assert(p,label);p[3]();};
 const no=label=>assert(!ui.scene(settlement.scene).points.some(([n])=>n===label),label);
 const last=()=>{const a=settlement.active;a.index=a.lines.length-1;return ui.finish(a.action);};
 const choose=label=>{click('議整備');opened[label]();};
 assert.equal(ui.departurePoint(),null);completed=true;
 ui.departurePoint()[3]();opened['稍後再去']();assert.equal(flags(),undefined);
 ui.departurePoint()[3]();opened['確認赴閬中']();no('參軍');
 click('守營官');assert.throws(()=>ui.finish(settlement.active.action));last();
 click('參軍');last();choose('稍後再議');assert.equal(flags().route,undefined);
 choose('維持整備先送軍糧');const stale=flags().ticket;
 click('鼓樓值更');assert.throws(()=>ui.finish(settlement.active.action));api.end();
 assert.equal(flags().watchFirst,undefined);no('參軍');
 choose('換守衛緩發白甲');assert.notEqual(flags().ticket,stale);assert.equal(flags().watchFirst,undefined);
 no('醫官');
 if(keep){
  choose('維持整備先送軍糧');click('右帳值更');last();no('參軍');no('議整備');
  click('鼓樓值更');last();click('參軍');
 }else{click('查轉帳');last();no('議整備');click('醫官');last();click('參軍');}
 assert.equal(ui.result(),null);assert.throws(()=>ui.finish(settlement.active.action));last();
 assert.equal(ui.result(),null);assert.equal(flags().result.status,keep?'deadConfirmed':'rescued');assert.equal(flags().result.subject,'張飛');no('議整備');
 click('回郊壇');ui.departurePoint()[3]();opened['確認赴閬中']();assert.equal(ui.result(),null);
 click('參軍');assert.throws(()=>ui.finish(settlement.active.action));last();assert(ui.completed());assert.equal(ui.result().status,keep?'deadConfirmed':'rescued');
 click('參軍');assert.equal(settlement.active.action,undefined);assert.equal(notices,1);
 assert.deepEqual(JSON.parse(saved),{...intact,storyEvents:{...intact.storyEvents,langzhongWatch:flags()}});
}
console.log('PASS real ceremony binding, branch revision and same-ticket witnesses or alive + medical, final scoped Zhang Fei result, separate camp close, no old roster or fate changes.');
