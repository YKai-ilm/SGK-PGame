'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const data=new Map(),c={crypto:require('crypto').webcrypto,localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},SWALLOW_CAMPAIGN:true};c.window=c;vm.createContext(c);
for(const f of ['人物評定草案.js','武將品質草案.js','共用錢包.js','寶箱系統.js','shared/grain-route.js','variants/five-v-five/game.js','variants/five-v-five/吞食寶箱.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const g=c.FiveVFiveGame,b=c.SwallowChests;let s=g.read();s.coins=800;s.diamonds=50;data.set(g.key,JSON.stringify(s));
// Real syncParty creates a partial shop before the player's first purchase.
// Old partial saves must render/open without discarding collected cards or fragments.
s.shop={heroes:['曹操'],fragments:{曹操:7},boxes:{2:2}};data.set(g.key,JSON.stringify(s));
const partial=data.get(g.key);b.init(g.read());assert.equal(data.get(g.key),partial,'display normalization must not write the save');
b.buy(1,3,0);s=g.read();assert.equal(s.coins,500);assert.equal(s.shop.boxes[1],3);assert.equal(s.shop.history.length,0);assert.equal(s.shop.fragments['曹操'],7);assert(s.shop.heroes.includes('曹操'));assert.equal(s.shop.boxes[2],2);
let before=data.get(g.key);assert.throws(()=>b.buy(1,1,0));assert.throws(()=>b.buy(1,6,1));for(const n of [0,-1,1.5,1000,NaN,Infinity])assert.throws(()=>b.open(1,'stock',1,()=>0,n));assert.equal(data.get(g.key),before);
let draws=0;assert.throws(()=>b.open(1,'stock',1,()=>++draws>5?NaN:0,3));assert.equal(data.get(g.key),before,'failed batch must not charge or partially award');
let r=b.open(1,'stock',1,()=>0,2);assert.equal(r.count,2);assert.equal(r.items.length,4);s=g.read();assert.equal(s.shop.boxes[1],1);assert.equal(s.coins,500);assert.equal(s.shop.history.length,1);assert.equal(s.shop.fragments[r.items[0].name],30);
r=b.open(1,'stock',2,()=>.9);assert.equal(r.count,1);assert.equal(g.read().shop.boxes[1],0);
b.buy(3,4,3);assert.equal(g.read().diamonds,10);assert.equal(g.read().shop.boxes[3],4);before=data.get(g.key);assert.throws(()=>b.buy(2,1));assert.throws(()=>b.buy(4,1));assert.equal(data.get(g.key),before);
s=g.read();s.shop.boxes[2]=3;data.set(g.key,JSON.stringify(s));r=b.open(2,'stock',4,()=>.9,3);assert.equal(r.items.length,6);assert.equal(g.read().shop.boxes[2],0);
// Defense uses the same controls but retains letters rather than whole officer cards.
s={mode:'story',storyFaction:'蜀',rewards:{wallet:{coins:500,diamonds:30}}};const B=c.ChestSystem;B.init(s);B.buy(s,1,3,0);assert.equal(s.rewards.wallet.coins,200);assert.equal(B.init(s).boxes[1],3);assert.equal(B.init(s).history.length,0);
r=B.openBatch(s,1,2,1,()=>0);assert.equal(r.items.length,4);assert.equal(B.init(s).boxes[1],1);assert.equal(B.init(s).history.length,1);assert(r.items.every(i=>i.kind==='letter'));B.openBatch(s,1);assert.equal(B.init(s).boxes[1],0);
assert.throws(()=>B.openBatch(s,1,1));assert.throws(()=>B.buy(s,1,3));assert.throws(()=>B.buy(s,2));assert.throws(()=>B.buy(s,4));
console.log('PASS chest purchase inventory only, batch count, default 1, stale revision, exact cost/rewards, bad input, atomic persisted failure, unchanged tier availability, both editions');
