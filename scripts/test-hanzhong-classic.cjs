'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),D=require('../variants/five-v-five/漢中經典資料.js'),crypto=require('crypto');
const key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1';
function fixture(){const db=new Map([[key,JSON.stringify({storyFaction:'蜀',storyEvents:{old:{keep:1}},items:{oldHorn:2},rewards:{wallet:{coins:100}}})]]),c={console,crypto:crypto.webcrypto,SWALLOW_CAMPAIGN:true,YangpingFreightUI:{completed:()=>true},SharedWallet:{init:s=>s.rewards.wallet},localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}};c.window=c;vm.createContext(c);for(const f of ['定軍山令劇情.js','漢水迴營劇情.js','漢中經典資料.js','漢中經典劇情.js'])vm.runInContext(fs.readFileSync('variants/five-v-five/'+f,'utf8'),c);const state={scene:'漢中陽平谷口',active:null},save=()=>db.set(city,JSON.stringify(state));let current;const api={state,save,go:n=>{state.scene=n;state.active=null;save();},talk:(lines,action)=>{state.active={lines,index:0,action};save();},end:()=>{state.active=null;save();},render:()=>{current=c.HanzhongClassicUI.scene(state.scene);},menu:()=>{},notice:()=>{}};c.DingjunOrdersUI.install(api);c.HanshuiCampUI.install(api);c.HanzhongClassicUI.install(api);save();return {db,c,api,state,save};}
const {db,c,api,state,save}=fixture(),M=c.HanzhongClassic;
for(const e of D.episodes){const m=c[e.model];api.go(m.origin);assert(m.arrive());assert(M.required(e.id));api.go(e.origin);
 for(let i=0;i<e.steps.length;i++){
  const st=e.steps[i];if(i<e.steps.length-1)assert(!M.advance(e.id,e.steps.at(-1).id,e.steps.at(-1).scene));
  if(i===e.battleAfter){assert(!m.won());api.go(st.scene);assert(!M.advance(e.id,st.id,st.scene));
   for(const outcome of ['retreat','defeat','victory']){api.go(e.battleScene);const run=m.begin();assert(!m.settle(run,outcome,100));db.set(party,JSON.stringify({battle:{kind:'story',[e.progressKey]:{runId:run},outcome}}));assert(m.settle(run,outcome,100));assert(m.land(run,outcome));Object.assign(state,JSON.parse(db.get(city)));assert.equal(state.scene,outcome==='victory'?e.origin:e.back);assert.equal(M.index(e.id),e.battleAfter);assert.equal(m.won(),outcome==='victory');}
   if(e.id==='dingjun')assert(!m.confirmed());
  }
  api.go(st.scene);const s=c.HanzhongClassicUI.scene(st.scene);assert(s,s?.image);const point=s.points.find(p=>p[0]===st.label);assert(point,st.label);point[3]();assert.equal(M.index(e.id),i);
  assert.throws(()=>c.HanzhongClassicUI.finish(state.active.action));
  state.active.index=st.lines.length-1;save();const valid=state.active;state.active={...valid,lines:[['偽造','跳過']]};save();assert.throws(()=>c.HanzhongClassicUI.finish(valid.action));state.active=valid;save();assert(c.HanzhongClassicUI.finish(valid.action));assert.equal(M.index(e.id),i+1);assert(!M.advance(e.id,st.id,st.scene));
  if(i<e.battleAfter-1){api.go(e.battleScene);assert.throws(()=>m.begin());}
 }
 assert(M.complete(e.id));assert(c[e.ui].completed());
 for(const d of e.scenes){api.go(d.name);const s=c.HanzhongClassicUI.scene(d.name);assert(s);for(const[to,label]of d.links){assert(s.points.some(p=>p[0]===label));if(to!==e.back)assert(e.scenes.some(s=>s.name===to&&s.links.some(l=>l[0]===d.name)),d.name+' bidirectional');}}
}
assert.deepEqual(JSON.parse(db.get(key)).items,{oldHorn:2});assert.deepEqual(JSON.parse(db.get(key)).rewards,{wallet:{coins:100}});assert.equal(JSON.parse(db.get(key)).storyEvents.dingjunOrders.casualty.name,'夏侯淵');assert(!JSON.parse(db.get(key)).storyEvents.hanshuiCamp.casualty);
// Old in-flight chapter keeps original dialogue IDs and original scene, even with new module loaded.
const old=fixture(),os=JSON.parse(old.db.get(key));os.storyEvents.dingjunOrders={arrived:true};old.db.set(key,JSON.stringify(os));old.api.go('定軍山麓');assert(old.c.DingjunOrders.advance('observed'));assert(!old.c.HanzhongClassic.required('dingjun'));assert.equal(old.c.HanzhongClassicUI.scene('定軍山麓'),null);assert(old.c.DingjunOrders.advance('briefed'));assert(!old.c.HanzhongClassicUI.ownsScene('定軍山望臺'));
console.log('PASS Hanzhong: 18 ordered dialogues, six connected scenes, early/forged/repeated completion rejected, native battle proof, retreat/defeat/retry, death only from two same-run reports, old in-flight saves and rewards preserved.');
