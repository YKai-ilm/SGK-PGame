'use strict';
const assert=require('node:assert/strict'),M=require('../variants/five-v-five/一統續篇資料.js');
let token=0;const uuid=()=>`unification-test-${++token}`;
const prior={wuzhangRun:'same-wuzhang-victory',ending:'withdraw',pass:'weiwater-seal-registered'};
const copy=o=>JSON.parse(JSON.stringify(o));
function reachable(p,from,target){const seen=new Set([from]),q=[from];while(q.length){const at=q.shift();if(at===target)return true;for(const e of M.scenes.find(s=>s.id===at).exits){const s=M.scenes.find(s=>s.id===e.target);if(s&&!seen.has(s.id)&&e.requires.every(k=>M.has(p,k))&&M.available(p,s)){seen.add(s.id);q.push(s.id);}}}return false;}
function run({first='west',jian='parley',life='unknown',battles=false}={}){
 const p=M.initial(prior,uuid()),ctx={life:life==='recovered'?'resting':life,pang:'resting'};let current='outer';
 const perform=id=>{const a=M.actions.find(a=>a.id===id);assert(reachable(p,current,a.scene),`cannot walk ${current} -> ${a.scene} for ${id}`);current=a.scene;assert(M.can(p,id,current,ctx),`blocked ${id}`);assert(M.apply(p,id,current,ctx,uuid()));assert(!M.can(p,id,current,ctx),'duplicate '+id);};
 const fight=id=>{const b=M.battles[id];assert(reachable(p,current,b.scene));current=b.scene;const before=copy(p.proofs);assert(M.begin(p,id,current,uuid()));assert(!M.apply(p,'orders','council',ctx,uuid()));assert(M.settle(p,id,p.pending.runId,'retreat'));assert.deepEqual(p.proofs,before);assert(!M.has(p,'battle:'+id));current=b.retreat;assert(reachable(p,current,b.scene));current=b.scene;assert(M.begin(p,id,current,uuid()));const run=p.pending.runId;assert(!M.settle(p,id,'different','victory'));assert(M.settle(p,id,run,'victory'));assert(!M.settle(p,id,run,'victory'));assert(M.has(p,'battle:'+id));};
 const stage=(chapter,route)=>{
  for(const a of M.actions.filter(a=>a.stage.startsWith(chapter+'-'))){
   if(a.depart)continue;
   if(a.id==='consent'&&life!=='recovered')continue;
   if(a.group){const b=Object.keys(M.battles).find(id=>({changan:'changan',tongguan:'tongguan',luoyang:'luoyang',ye:'ye',river:'river',ruxu:'ruxu',jianye:'jianye'})[id]===a.group);if(b&&(battles||a.group==='jianye'&&jian==='battle')){fight(b);continue;}}
   if((a.id==='tongArrange'&&M.has(p,'support:west'))||(a.id==='jiangArrange'&&M.has(p,'support:east')))continue;
   if(M.can(p,a.id,a.scene,ctx))perform(a.id);
  }
 };
 stage(21);assert(M.has(p,'orders'));
 assert.equal(p.firstDeparted,undefined,'reading orders must not depart');
 perform(first==='west'?'departWest':'departEast');stage(first==='west'?22:23);if(first==='east')stage(24);
 assert(!M.bothSeals(p));assert(!M.can(p,'reopenEntry','luoOuter',ctx));
 const old=copy(p.departed);perform(first==='west'?'departEast':'departWest');assert.deepEqual(p.departed[first],old[first]);
 stage(first==='west'?23:22);if(first==='west')stage(24);
 assert(M.bothSeals(p));const frozen=copy(p.support);stage(25);assert(M.has(p,'unified'));assert.equal(p.ending.first,first);assert.equal(p.ending.life,life);assert.deepEqual(p.support,frozen);
 for(const s of M.scenes)if(M.available(p,s)){assert(reachable(p,'outer',s.id),`unreachable ${s.name}`);assert(reachable(p,s.id,'outer'),`no return ${s.name}`);}
 const bad=copy(p);bad.seals.wu={...bad.seals.wei};assert(!M.bothSeals(bad));assert(!M.can({...bad,proofs:{...bad.proofs,reopenEntry:undefined}},'reopenEntry','luoOuter',ctx));
 const other=copy(p);other.seals.wei.caseId='different-save';assert(!M.bothSeals(other));
 const missing=copy(p);delete missing.proofs.yeMilitary;assert(!M.sealValid(missing,'wei'));
 return p;
}
for(const first of ['west','east'])for(const jian of ['parley','battle'])for(const life of ['unknown','resting','recovered','deceased'])run({first,jian,life});
run({first:'east',jian:'battle',life:'recovered',battles:true});
run({life:'alive-unsettled'});
{
 const p=M.initial(prior,uuid()),ctx={life:'resting'};
 for(const a of M.actions.filter(a=>a.stage.startsWith('21-')&&a.id!=='consent'))if(M.can(p,a.id,a.scene,ctx))assert(M.apply(p,a.id,a.scene,ctx,uuid()));
 assert(M.apply(p,'departEast','gate',ctx,uuid()));const before=copy(p.departed.east);
 assert(M.apply(p,'consent','clinic',ctx,uuid()));assert.deepEqual(p.departed.east,before);
 assert(M.apply(p,'departWest','gate',ctx,uuid()));assert.equal(p.departed.west.life,'recovered');
 assert(M.available(p,M.scenes.find(s=>s.id==='westAid')));assert.equal(p.departed.east.life,'resting');
 assert(M.has(p,'support:west'));assert(!M.apply(p,'departWest','gate',ctx,uuid()));
}
assert(!M.validPrior({}));assert(!M.has({proofs:{unified:true}},'unified'));
const ids=new Set();for(const s of M.scenes){assert(!ids.has(s.id));ids.add(s.id);for(const e of s.exits)assert(e.target.startsWith('@')||M.scenes.some(v=>v.id===e.target));}
for(const a of M.actions){const s=M.scenes.find(s=>s.id===a.scene);assert(s&&s.actors.some(n=>n.who===a.who),`missing NPC ${a.id}`);}
console.log('PASS 21-2–25-3: 16 endings plus all seven native battle routes; retreat/retry; connected roundtrips; separate same-case seals; medical states; support order; repeat rejection.');
module.exports={run,reachable,prior};
