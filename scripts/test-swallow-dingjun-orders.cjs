'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/定軍山令劇情.js'),'utf8');
for(const leftFirst of [true,false]){
 const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',army='sgk-swallow-party-v1',origin='漢中陽平谷口',front='定軍山麓';
 const initial={storyFaction:'蜀',storyEvents:{existing:{keep:true},prior:{closed:true}},items:{oldHorn:1},party:['夏侯淵','張郃']};
 const db=new Map([[key,JSON.stringify(initial)],[city,JSON.stringify({scene:origin})]]);let ready=false;
 const env={SWALLOW_CAMPAIGN:true,YangpingFreightUI:{completed:()=>ready},SharedWallet:{init:s=>(s.wallet??={})},crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}};
 env.window=env;vm.runInNewContext(source,env);const m=env.DingjunOrders,ui=env.DingjunOrdersUI;
 const go=scene=>db.set(city,JSON.stringify({scene}));
 assert.equal(ui.departurePoint(),null);ready=true;assert(ui.departurePoint());assert(m.arrive());go(front);
 assert(m.advance('observed'));assert(m.advance('briefed'));assert.throws(()=>m.begin());
 const a=leftFirst?'left':'right',b=leftFirst?'right':'left';assert(m.advance(a+'Order'));assert(!m.advance(a+'Order'));assert.throws(()=>m.begin());
 assert(m.advance(b+'Order'));let id;
 for(const outcome of ['retreat','defeat','victory']){
  go(front);id=m.begin();assert(m.matches(id));assert.equal(m.settle(id,outcome,100),false);
  db.set(army,JSON.stringify({battle:{dingjunOrders:{runId:id},kind:'story',outcome}}));
  assert(m.settle(id,outcome,100));assert(m.land(id,outcome));assert.equal(JSON.parse(db.get(city)).scene,outcome==='victory'?front:origin);
  assert(m.prepared());assert.equal(m.confirmed(),false);
 }
 assert(!m.advance('deathReport'));assert(!m.advance('closed'));go(front);
 assert(m.advance(a+'Report'));assert(!m.advance(a+'Report'));assert(!m.advance('deathReport'));
 const q=JSON.parse(db.get(key));q.storyEvents.dingjunOrders[b+'Report']='old-wrong-run';db.set(key,JSON.stringify(q));
 assert(!m.advance('deathReport'));assert(m.advance(b+'Report'));assert(m.matchingReports());assert(!m.confirmed());
 assert(m.advance('deathReport'));assert(m.confirmed());assert.equal(m.progress().deathReport,id);assert.equal(m.progress().casualty.name,'夏侯淵');assert.equal(m.progress().casualty.status,'deadConfirmed');assert(!ui.completed());
 assert(m.advance('closed'));assert(ui.completed());assert(!m.advance('closed'));
 assert.deepEqual(JSON.parse(db.get(key)),{...initial,storyEvents:{...initial.storyEvents,dingjunOrders:JSON.parse(JSON.stringify(m.progress()))},wallet:{coins:100}});
}
console.log('PASS actual preceding freight, two independent and identical orders, native settle receipt check, both separately verified same-run reports, scoped death then closure; never touch cards or supplies.');
