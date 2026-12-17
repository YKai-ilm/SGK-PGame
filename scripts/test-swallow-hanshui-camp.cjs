'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/漢水迴營劇情.js'),'utf8');
for(const frontFirst of [true,false]){
 const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',army='sgk-swallow-party-v1',origin='定軍山麓',front='漢水蜀營';
 const initial={storyFaction:'蜀',storyEvents:{existing:{keep:true},prior:{closed:'a',casualty:{name:'夏侯淵',status:'deadConfirmed',runId:'a'}}},items:{oldRank:1},party:['曹操','張郃'],titles:{former:'old'}};
 const db=new Map([[key,JSON.stringify(initial)],[city,JSON.stringify({scene:origin})]]);let ready=false;
 const env={SWALLOW_CAMPAIGN:true,DingjunOrdersUI:{completed:()=>ready},SharedWallet:{init:s=>(s.wallet??={})},crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}};
 env.window=env;vm.runInNewContext(source,env);const m=env.HanshuiCamp,ui=env.HanshuiCampUI;
 const go=scene=>db.set(city,JSON.stringify({scene}));
 assert.equal(ui.departurePoint(),null);ready=true;assert(ui.departurePoint());assert(m.arrive());go(front);
 assert(m.advance('heard'));assert(m.advance('ordered'));assert.throws(()=>m.begin());
 const a=frontFirst?'frontChecked':'storesChecked',b=frontFirst?'storesChecked':'frontChecked';assert(m.advance(a));assert(!m.advance(a));assert.throws(()=>m.begin());
 assert(m.advance(b));let id;
 for(const outcome of ['retreat','defeat','victory']){
  go(front);id=m.begin();assert(m.matches(id));assert.equal(m.settle(id,outcome,100),false);
  db.set(army,JSON.stringify({battle:{hanshuiCamp:{runId:id},kind:'story',outcome}}));
  assert(m.settle(id,outcome,100));assert(m.land(id,outcome));assert.equal(JSON.parse(db.get(city)).scene,outcome==='victory'?front:origin);
  assert(m.prepared());assert.equal(m.withdrawalRecorded(),false);assert.equal(ui.completed(),false);
 }
 assert(!m.advance('jingzhouLetter'));const q=JSON.parse(db.get(key));q.storyEvents.hanshuiCamp.withdrawalReport='stale';db.set(key,JSON.stringify(q));
 assert(!m.advance('jingzhouLetter'));assert(m.advance('withdrawalReport'));assert(m.withdrawalRecorded());assert(!ui.completed());
 assert(m.advance('jingzhouLetter'));assert(ui.completed());assert(!m.advance('jingzhouLetter'));
 assert.deepEqual(JSON.parse(db.get(key)),{...initial,storyEvents:{...initial.storyEvents,hanshuiCamp:JSON.parse(JSON.stringify(m.progress()))},wallet:{coins:100}});
}
console.log('PASS exact preceding closure, both native preparations, real outcome, separate report/mandate recommendation and courier must close; no rank, roster or goods created.');
