'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');const data=new Map(),c={crypto:require('crypto').webcrypto,localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},SWALLOW_CAMPAIGN:true,PingyuanUI:{completed:()=>true}};c.window=c;vm.createContext(c);
for(const f of ['variants/five-v-five/北海經典資料.js','variants/five-v-five/北海經典劇情.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const M=c.BeihaiRescue,D=c.BeihaiClassicData,key=M.key;const seed=v=>data.set(key,JSON.stringify({storyEvents:v}));seed({pingyuanFarewell:{phase:'heard'}});assert(M.readyForXuzhou(),'old saves retain passage');seed({pingyuanFarewell:{phase:'heard',beihaiVersion:1}});assert(!M.readyForXuzhou());assert.throws(()=>M.begin());assert(!M.advance(D.hall,'kong'));
for(const id of ['plea','aid','scout']){const d=D.steps.find(s=>s.id===id);assert(M.advance(d.scene,id));assert(!M.advance(d.scene,id));}
assert(!M.advance(D.gate,'gate'));let run=M.begin();assert(!M.settle('other','victory',10));assert(M.settle(run,'retreat',10));M.land(run,'retreat');assert.equal(JSON.parse(data.get('sgk-swallow-xuzhou-story-v1')).scene,D.road);assert(!M.advance(D.gate,'gate'));
run=M.begin();assert(M.settle(run,'victory',15));assert(M.settle(run,'victory',15));assert(!M.settle(run,'retreat',15));M.land(run,'victory');assert.equal(JSON.parse(data.get('sgk-swallow-xuzhou-story-v1')).scene,D.gate);
for(const d of D.steps.slice(3)){assert(M.advance(d.scene,d.id));assert(!M.advance(d.scene,d.id));}assert(M.complete());assert(M.readyForXuzhou());assert.throws(()=>M.begin());
seed({pingyuanFarewell:{phase:'heard'},xuzhouRelief:{phase:'accepted'}});assert(!M.available());assert(M.readyForXuzhou());c.PingyuanUI.completed=()=>false;assert(!M.available());assert(!M.advance(D.road,'plea'));
console.log('PASS Beihai prerequisites, ordered receipts, retreat retry, real victory identity, no duplicate settlement, old-save passage and later-chapter preservation');
