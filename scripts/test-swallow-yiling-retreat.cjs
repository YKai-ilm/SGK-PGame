'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/夷陵退路劇情.js'),'utf8');
const names=['關羽','關平','周倉'],map=x=>Object.fromEntries(x.map((v,i)=>[names[i],v]));
for(const [branch,route,f,sources,returned] of [
 ['rescue','river',['rescued','captured','rescued'],['river-guan-medical','river-ping-prison-list','river-zhou-medical'],['關平']],
 ['captives','prison',['captured','captured','rescued'],['post-guan-witness','post-ping-witness','post-zhou-return'],['關羽','關平']],
 ['loss','loss',['dead','dead','dead'],['rear-guan-fall','rear-ping-fall','rear-zhou-fall'],[]]
]){
 const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',army='sgk-swallow-party-v1',origin='閬中東征營',front='夷陵山林';
 const prior={path:route,jingzhou:branch,fates:map(f)},match={...prior,runId:'old-173',sources:map(sources)};
 const initial={storyFaction:'蜀',storyEvents:{maichengRoutes:{closed:match},chengduAccession:{runId:'old-173',jingzhou:branch},old:{keep:true}},items:{mark:1},party:['關羽','張飛']};
 const db=new Map([[key,JSON.stringify(initial)],[city,JSON.stringify({scene:origin})]]);let ready=false;
 const env={SWALLOW_CAMPAIGN:true,MaichengRoutesUI:{result:()=>prior},LangzhongWatchUI:{result:()=>ready?{subject:'張飛',status:'rescued',ticket:'old-182'}:null},SharedWallet:{init:s=>(s.wallet??={})},crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}};
 env.window=env;vm.runInNewContext(source,env);const m=env.YilingRetreat,ui=env.YilingRetreatUI;
 const go=scene=>db.set(city,JSON.stringify({scene}));
 assert.equal(ui.departurePoint(),null);ready=true;
 const poison=JSON.parse(db.get(key));poison.storyEvents.maichengRoutes.closed.sources.關平='old-unsigned';db.set(key,JSON.stringify(poison));assert.equal(ui.departurePoint(),null);db.set(key,JSON.stringify(initial));
 assert(ui.departurePoint());assert(m.arrive());go(front);
 assert(m.advance('heard'));assert(m.advance('ordered'));assert.throws(()=>m.begin());assert(m.advance('trailChecked'));let id;
 for(const outcome of ['retreat','defeat','victory']){
  go(front);id=m.begin();assert(m.matches(id));assert.equal(m.settle(id,outcome,100),false);
  db.set(army,JSON.stringify({battle:{yilingRetreat:{runId:id},kind:'story',outcome}}));
  assert(m.settle(id,outcome,100));assert(m.land(id,outcome));assert.equal(JSON.parse(db.get(city)).scene,outcome==='victory'?front:origin);assert(m.prepared());assert.equal(m.result(),null);
 }
 assert(!m.advance('recover:關平'));assert(!m.advance('rearCount'));assert(m.advance('retreatTaken'));assert(m.advance('rearCount'));assert(!m.advance('branchReport'));
 for(const n of names.filter(n=>!returned.includes(n)))assert(!m.advance('recover:'+n));
 if(returned.length)for(const n of returned)assert(m.advance('recover:'+n));else assert(m.advance('lossChecked'));
 assert(m.advance('branchReport'));assert.equal(m.result(),null);assert(m.advance('closed'));assert(m.completed());
 const expectedFates={...prior.fates};for(const n of returned)expectedFates[n]='rescued';
 assert.deepEqual(JSON.parse(JSON.stringify(ui.result())),{caseRun:'old-173',branch,wonRun:id,fates:expectedFates,inCare:returned});
 assert.deepEqual(JSON.parse(db.get(key)),{...initial,storyEvents:{...initial.storyEvents,yilingRetreat:JSON.parse(JSON.stringify(m.progress()))},wallet:{coins:100}});
}
console.log('PASS 3 exact Maicheng case outcomes, original signed links, actual S18-2 outcome, physical retreat, medical receipt only for authentic captives, separate formal end; no permanent roster/fate rewrites.');
