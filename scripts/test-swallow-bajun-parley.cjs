'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/巴郡釋嚴顏劇情.js'),'utf8');
for(const legacy of [false,true]){
 const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',army='army',origin='雒城軍帳',camp='巴郡江營',front='巴郡江岸';
 let ready=false;const original={storyFaction:'蜀',storyEvents:{prior:{northSent:true,eastSent:true,closed:true}},unlocks:{story:{heroes:[]}}};
 const party={party:[{name:legacy?'嚴顏':'劉備',hp:79}],shop:{heroes:[]}};
 const db=new Map([[key,JSON.stringify(original)],[city,JSON.stringify({scene:origin})],[army,JSON.stringify(party)]]);
 const env={SWALLOW_CAMPAIGN:true,LuochengConferenceUI:{completed:()=>ready},FiveVFiveGame:{key:army},SharedWallet:{init:s=>(s.wallet??={})},crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}};
 env.window=env;vm.runInNewContext(src,env);
 const m=env.BajunParley,ui=env.BajunParleyUI;
 const go=scene=>db.set(city,JSON.stringify({scene}));
 assert.equal(ui.departurePoint(),null);ready=true;assert(ui.departurePoint());assert(m.arrive());
 go(camp);assert(m.reach());go(front);
 assert.equal(m.advance('prepared'),false);assert(m.advance('briefed'));assert(m.advance('warned'));assert(m.advance('prepared'));
 for(const outcome of ['retreat','defeat','victory']){
  go(front);const id=m.begin();assert(m.matches(id));assert.equal(m.settle('wrong',outcome,999),false);assert(m.settle(id,outcome,50));assert(m.land(id,outcome));
  assert.equal(JSON.parse(db.get(city)).scene,outcome==='victory'?front:camp);assert.equal(ui.completed(),false);assert(m.progress().prepared);
 }
 assert.equal(m.advance('assured'),false);assert(m.advance('released'));assert.equal(m.advance('agreed'),false);assert(m.advance('assured'));assert(m.advance('agreed'));
 assert.equal(!!m.progress().alreadyRostered,legacy);assert.equal(m.advance('reported'),false);go(camp);assert(m.advance('reported'));assert(ui.completed());assert.equal(m.advance('reported'),false);
 const final=JSON.parse(db.get(key));assert.deepEqual(final.storyEvents.prior,original.storyEvents.prior);assert.deepEqual(final.unlocks,original.unlocks);assert.deepEqual(JSON.parse(db.get(army)),party);
}
console.log('PASS true prior, safe failure retry, exact release/assurance/consent and east-only camp close; no roster or permanent collection writes.');
