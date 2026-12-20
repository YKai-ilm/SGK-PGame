'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {towns,all}=require('./city-interior-catalog.cjs');
const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',db=new Map(),read=k=>JSON.parse(db.get(k)||'{}'),write=(k,v)=>db.set(k,JSON.stringify(v));
// Real current-stage model; the immediately preceding chapter result is the boundary fixture.
const prior={runId:'chencang-check',jietingRun:'jieting-check',field:'withdrawn-no-seal',supplyRecord:'water-route-holds'};
const c={SWALLOW_CAMPAIGN:true,CityInteriorData:towns,ChencangReturnUI:{result:()=>prior},localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)}};c.window=c;vm.createContext(c);
for(const f of ['共用室內場景資料.js','variants/five-v-five/北伐關卡共用.js','variants/five-v-five/武都陰平劇情.js','variants/five-v-five/城內增補.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
let state={scene:'武都山道'};const api={state,go:n=>{state.scene=n;write(ck,state);},talk(){},menu(){},render(){},notice(){}};c.WuduRegistersUI.install(api);c.CityInteriorUI.install(api);
const progress={prior:{runId:prior.runId,jietingRun:prior.jietingRun,supplyRecord:prior.supplyRecord},guide:prior.runId,officer:prior.runId,wonRun:'wudu-check',last:{runId:'wudu-check',outcome:'victory',order:null},wudu:'wudu-check',yinping:'wudu-check'};
write(pk,{storyFaction:'蜀',storyEvents:{legacy:{keep:true},wuduRegisters:progress},coins:123});
assert.equal(c.CityInteriorUI.ownsScene('武都城內'),false);assert.equal(c.CityInteriorUI.ownsScene('陰平城內'),false);
const profile=read(pk);profile.storyEvents.wuduRegisters.report='wudu-check';write(pk,profile);const before=db.get(pk);
for(const name of ['武都城內','陰平城內']){assert(c.CityInteriorUI.ownsScene(name));const entry=c.WuduRegistersUI.scene('武都山道').points.find(x=>x[0]==='往'+name);assert(entry);entry[3]();assert.equal(state.scene,name);const scene=c.WuduRegistersUI.scene(name);for(const [label,,,target]of towns.find(d=>d.name===name).points){const p=scene.points.find(x=>x[0]===label);p[3]();if(target==='@front')assert.equal(state.scene,'武都山道');else{assert(c.CityInteriorUI.ownsScene(state.scene));assert(c.WuduRegistersUI.scene(state.scene));}assert.equal(db.get(pk),before);}}
profile.storyFaction='魏';write(pk,profile);assert.equal(c.CityInteriorUI.ownsScene('武都城內'),false);
console.log('PASS 武都/陰平 actual model: two ledgers and final report required, separate city roundtrips, no quest/reward writes, faction gate');
const manifest=JSON.parse(fs.readFileSync('dist/swallow/offline-manifest.json')),defense=JSON.parse(fs.readFileSync('dist/offline-manifest.json'));
for(const d of all){const file=path.join('dist/swallow',d.image),b=fs.readFileSync(file),a=manifest.assets.find(x=>x.file===d.image);assert(a,d.name);assert.equal(a.hash,crypto.createHash('sha256').update(b).digest('hex'));assert.equal(a.bytes,b.length);assert(b.equals(fs.readFileSync(path.join('scripts/handbook-world-scenes',d.image))),d.name+' game/guide artwork mismatch');assert(!defense.assets.some(x=>x.file===d.image));assert(fs.existsSync(path.join('scripts/handbook-world-scenes/originals',d.original)));}
assert(!manifest.assets.some(x=>/scripts\/handoff|城內-v1\.png|關內-v1\.png/.test(x.file)));
console.log('PASS 23 original PNGs retained; same-size WebP scene assets hashed in Swallow offline package; Defense and handoff excluded');
