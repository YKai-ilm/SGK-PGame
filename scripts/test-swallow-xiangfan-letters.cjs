'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/襄樊軍報劇情.js'),'utf8');
for(const frontFirst of [true,false]){
 const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',army='sgk-swallow-party-v1',origin='漢水蜀營',front='襄樊外圍';
 const initial={storyFaction:'蜀',storyEvents:{existing:{keep:true},prior:{closed:'a',casualty:{name:'夏侯淵',status:'deadConfirmed',runId:'a'}}},items:{oldRank:1},party:['曹操','張郃'],titles:{former:'old'}};
 const db=new Map([[key,JSON.stringify(initial)],[city,JSON.stringify({scene:origin})]]);let ready=false;
 const env={SWALLOW_CAMPAIGN:true,HanshuiCampUI:{completed:()=>ready},SharedWallet:{init:s=>(s.wallet??={})},crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}};
 env.window=env;vm.runInNewContext(source,env);const m=env.XiangfanLetters,ui=env.XiangfanLettersUI;
 const go=scene=>db.set(city,JSON.stringify({scene}));
 assert.equal(ui.departurePoint(),null);ready=true;assert(ui.departurePoint());assert(m.arrive());go(front);
 assert(m.advance('heard'));assert(m.advance('instructed'));assert.throws(()=>m.begin());
 const a=frontFirst?'cityLetter':'ferryLetter',b=frontFirst?'ferryLetter':'cityLetter';assert(m.advance(a));assert(!m.advance(a));assert.throws(()=>m.begin());
 assert(m.advance(b));let id;
 for(const outcome of ['retreat','defeat','victory']){
  go(front);id=m.begin();assert(m.matches(id));assert.equal(m.settle(id,outcome,100),false);
  db.set(army,JSON.stringify({battle:{xiangfanLetters:{runId:id},kind:'story',outcome}}));
  assert(m.settle(id,outcome,100));assert(m.land(id,outcome));assert.equal(JSON.parse(db.get(city)).scene,outcome==='victory'?front:origin);
  assert(m.prepared());assert.equal(m.routeVerified(),false);assert.equal(ui.completed(),false);
 }
 assert(!m.advance('jingzhouReport'));const q=JSON.parse(db.get(key));q.storyEvents.xiangfanLetters.routeReport='stale';db.set(key,JSON.stringify(q));
 assert(!m.advance('jingzhouReport'));assert(m.advance('routeReport'));assert(m.routeVerified());assert(!ui.completed());
 assert(m.advance('jingzhouReport'));assert(ui.completed());assert(!m.advance('jingzhouReport'));
 assert.deepEqual(JSON.parse(db.get(key)),{...initial,storyEvents:{...initial.storyEvents,xiangfanLetters:JSON.parse(JSON.stringify(m.progress()))},wallet:{coins:100}});
}
console.log('PASS true preceding courier, independent letters, real retreat/victory, verified route and exact final courier; no city capture, secured ferry, roster or goods.');
