'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const file=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/雒城雁信劇情.js'),'utf8');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
function scenario(){
 const storage=new Map([[main,JSON.stringify({storyEvents:{jiamengRelief:{closed:true}},sentinel:{item:'keep'}})],[city,'{"scene":"葭萌關道"}']]);
 const env={crypto:require('node:crypto').webcrypto,SWALLOW_CAMPAIGN:true,JiamengReliefUI:{completed:()=>true},SharedWallet:{init:s=>(s.wallet??={})},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
 env.window=env;vm.createContext(env);vm.runInContext(file,env);const route=env.LuochengSignal;
 const scene=name=>storage.set(city,JSON.stringify({scene:name}));
 const read=()=>JSON.parse(storage.get(main));
 const update=change=>{const p=read();Object.assign(p.storyEvents.luochengSignal,change);storage.set(main,JSON.stringify(p));};
 assert(route.arrive());scene('雒城山徑');assert(route.advance('briefed'));assert(route.advance('guardChecked'));
 return {route,scene,read,update,storage,env};
}
for(const lost of ['retreat','defeat']){
 const {route,scene,read,storage}=scenario(),id=route.begin();assert(route.matches(id));
 assert(route.settle(id,lost,100));assert(route.land(id,lost));
 assert.equal(JSON.parse(storage.get(city)).scene,'葭萌關道');assert.equal(route.fate(),null);assert.equal(read().storyEvents.luochengSignal.fate,undefined);assert(route.progress().guardChecked);
 scene('雒城山徑');assert.notEqual(route.begin(),id);
}
for(const choice of ['rescue','press']){
 const {route,scene,read}=scenario(),id=route.begin();
 assert.equal(route.settle('bogus','victory',9999),false);assert(route.settle(id,'victory',300));assert(route.land(id,'victory'));
 assert.equal(route.fate(),null);assert.equal(route.decision(choice),false);
 assert(route.advance('medicBriefed'));scene('葭萌關道');assert.equal(route.decision(choice),false);scene('雒城山徑');
 assert(route.decision(choice));assert.equal(route.fate(),null);
 if(choice==='rescue'){
  assert.equal(route.confirm('recovering'),false);assert.equal(route.confirm('deadConfirmed'),false);
  assert(route.confirm('treated'));assert.equal(route.fate(),null);assert(route.confirm('recovering'));
  assert.equal(route.fate(),'recovering');assert.equal(route.progress().musterRun,undefined);
 }else{
  assert.equal(route.confirm('muster'),false);assert.equal(route.confirm('deadConfirmed'),false);
  assert(route.confirm('witness'));assert.equal(route.fate(),null);assert.equal(route.confirm('deadConfirmed'),false);
  assert(route.confirm('muster'));assert.equal(route.fate(),null);assert(route.confirm('deadConfirmed'));assert.equal(route.fate(),'deadConfirmed');
 }
 assert.equal(route.decision(choice==='press'?'rescue':'press'),false);assert.equal(route.confirm('deadConfirmed'),false);
 assert.deepEqual(read().sentinel,{item:'keep'});
}
{
 const {route,update}=scenario(),id=route.begin();assert(route.settle(id,'victory',300));assert(route.land(id,'victory'));assert(route.advance('medicBriefed'));
 assert(route.decision('press'));assert(route.confirm('witness'));assert(route.confirm('muster'));assert(route.decision('rescue'));assert.equal(route.progress().witnessRun,undefined);
 assert(route.decision('press'));assert.equal(route.confirm('deadConfirmed'),false);update({witnessRun:'wrong',musterRun:'wrong'});assert.equal(route.confirm('deadConfirmed'),false);
}
console.log('PASS victory, retreat, defeat and partial, switched or mismatched evidence cannot determine Pang Tong fate; correct witness or rescue last line confirms once.');
