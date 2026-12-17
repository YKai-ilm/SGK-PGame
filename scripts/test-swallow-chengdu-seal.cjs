'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/成都交印劇情.js'),'utf8');
const hq='雒城軍帳',front='成都城郊';
for(const eastFirst of [false,true]){
 const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 let east=false,north=false;const prior={storyFaction:'蜀',storyEvents:{existing:{keep:true}},party:['old'],equipment:{old:true}};
 const db=new Map([[key,JSON.stringify(prior)],[city,JSON.stringify({scene:hq})]]);
 const env={SWALLOW_CAMPAIGN:true,LuochengConferenceUI:{completed:()=>true},BajunParleyUI:{completed:()=>east},MachaoLetterUI:{completed:()=>north},SharedWallet:{init:s=>(s.wallet??={})},crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}};
 env.window=env;vm.runInNewContext(src,env);const m=env.ChengduSeal,ui=env.ChengduSealUI;
 const go=scene=>db.set(city,JSON.stringify({scene}));
 assert.equal(ui.departurePoint(),null);if(eastFirst)east=true;else north=true;
 assert.equal(m.arrive(),false);assert.equal(ui.departurePoint(),null);east=north=true;
 assert(ui.departurePoint());assert(m.arrive());go(front);
 assert(m.advance('heard'));assert(m.advance('briefed'));assert.throws(()=>m.begin());
 assert(m.advance(eastFirst?'marketMarked':'granaryMarked'));assert.throws(()=>m.begin());
 assert(m.advance(eastFirst?'granaryMarked':'marketMarked'));
 for(const outcome of ['retreat','defeat','victory']){
  go(front);const id=m.begin();assert(m.matches(id));assert.equal(m.settle('wrong',outcome,999),false);assert(m.settle(id,outcome,100));assert(m.land(id,outcome));
  assert.equal(JSON.parse(db.get(city)).scene,outcome==='victory'?front:hq);assert.equal(ui.completed(),false);assert(m.prepared());
 }
 assert.equal(m.advance('sealPlaced'),false);assert.equal(m.advance('closed'),false);assert(m.advance('witnessed'));
 assert.equal(m.advance('closed'),false);go(hq);assert.equal(m.advance('sealPlaced'),false);go(front);assert(m.advance('sealPlaced'));assert.equal(ui.completed(),false);
 assert(m.advance('closed'));assert(ui.completed());assert.equal(m.advance('closed'),false);
 const final=JSON.parse(db.get(key));assert.deepEqual(final,{...prior,storyEvents:{...prior.storyEvents,chengduSeal:JSON.parse(JSON.stringify(m.progress()))},wallet:{coins:100}});
}
console.log('PASS both reports required in either order, bidirectional marking, retreat retry, distinct witness/official transfer/close and no inventory or party change.');
