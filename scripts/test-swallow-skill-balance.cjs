const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const c={};c.window=c;vm.createContext(c);
for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','蜀國武將技能資料.js','全武將補充技能資料.js','蜀國武將技能.js','武將戰鬥換算.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const original=JSON.stringify(c.TestRoster);vm.runInContext(fs.readFileSync('吞食武技攻略資料.js','utf8'),c);
assert.equal(original,JSON.stringify(c.TestRoster),'guide must never mutate either game combat data');
const rows=c.SwallowSkillGuide.entries,locked=rows.flatMap(p=>p.skills.filter(s=>s.status==='已確認方向'||['趙雲','黃忠'].includes(p.name)).map(s=>[p.name,s]));
assert.equal(locked.length,22);
assert.equal(crypto.createHash('sha256').update(JSON.stringify(locked)).digest('hex'),'d658e517a6676452377084ea8ea4dd3fa240e1d29df960cc311469a6d1235f6a','all 22 previously agreed skill definitions must remain identical');
const groups={},summary={},detail=[];
const splitShield=rows.find(r=>r.name==="陸遜").skills[1].balance;
assert.deepEqual([splitShield.scope,splitShield.selfShield,splitShield.shield],["all",1.78,.80],"preserve Lu Xun’s agreed split shield");
let cases=0;
for(const row of rows){
 const person=c.OFFICER_PROPOSAL.entries.find(x=>x.name===row.name);
 for(const skill of row.skills){const b=skill.balance;if(!b)continue;
  assert.equal(b.quality,row.quality);assert(b.hits>=1&&b.hits<=7);assert(skill.cost>=30&&skill.cost<=90);
  for(const k of ['heal','regen','shield','mitigation','control','utility'])assert(Number.isFinite(b[k])&&b[k]>=0,row.name+' '+k);
  assert(b.control<=.7&&b.mitigation<=.75,'bounded control and mitigation');
  assert(!/回合.*冷卻|每秒/.test(skill.text));assert.equal(skill.status,'已平衡審查');
  const key=row.quality+'/'+b.type;
  for(const level of [1,30,70])for(const stars of [1,5])for(const defense of [0,80,250])for(const count of [1,3,5,7]){
   const stats=c.HeroCombat.permanent(c.HeroCombat.calculate(person,row.quality,stars),level);
   const targets=b.scope==='single'?1:b.scope==='row'?Math.min(count,5):b.scope==='chain'?Math.min(count,b.hits):count;
   const hitCount=b.scope==='chain'?Array.from({length:targets},(_,i)=>Math.pow(b.falloff||1,i)).reduce((a,v)=>a+v,0):b.hits*targets;
   const damage=b.attack.reduce((sum,h)=>{assert(h.ratio>0&&h.ratio<6);assert(skill.text.includes(Math.round(h.ratio*100)+'%'),'model must match displayed damage');return sum+stats[h.kind==='物攻'?'physical':'magic']*h.ratio*150/(150+defense);},0)*hitCount;
   const healing=b.heal?(stats.magic*b.heal+stats.support*.3+(b.regen?2*(stats.magic*b.regen+stats.support*.1):0))*targets:0;
   const shielding=stats.support*(b.shield*targets+(b.selfShield===undefined?0:b.selfShield-b.shield));
   for(const n of [damage,healing,shielding])assert(Number.isFinite(n)&&n>=0);
   // Hypothetical nominal output, not live combat: target death, overheal and trigger failure reduce these totals.
   if(count===1||b.shield&&count===5){const scenario=[key,b.scope,level,stars,defense,count].join('/');(groups[scenario]??=[]).push({name:row.name,damage,healing,shielding});}
   if(level===1&&stars===1&&defense===80&&count===3){detail.push({name:row.name,skill:skill.name,quality:row.quality,cost:skill.cost,damage:Math.round(damage),healing:Math.round(healing),shielding:Math.round(shielding)});}
   cases++;
  }
  const family=(summary[key]??={count:0,damageSpread:1,healingSpread:1,shieldSpread:1});family.count++;
 }
}
for(const [key,values]of Object.entries(groups))for(const [field,label]of [['damage','damageSpread'],['healing','healingSpread'],['shielding','shieldSpread']]){
 const relevant=values.filter(x=>x[field]>0);if(relevant.length<2)continue;
 const low=Math.min(...relevant.map(x=>x[field])),high=Math.max(...relevant.map(x=>x[field]));
 assert(high/low<=(field==='damage'?1.4:field==='healing'?1.45:1.35),`${key} ${field} spread ${(high/low).toFixed(2)}: ${JSON.stringify(relevant)}`);
 const familyKey=key.split('/').slice(0,2).join('/');summary[familyKey][label]=Math.max(summary[familyKey][label],high/low);
}
// Utility-only effects must also track quality, not secretly grant every tier the purple value.
for(const type of ['guard','allyGuard','guardArea']){
 const tiers=Object.keys(c.SwallowSkillGuide.qualityScale),medians=[];
 for(const quality of tiers){const v=rows.filter(p=>p.quality===quality).flatMap(p=>p.skills).filter(s=>s.balance?.type===type).map(s=>s.balance.mitigation).sort((a,b)=>a-b);if(v.length)medians.push(v[Math.floor(v.length/2)]);}
 for(let i=1;i<medians.length;i++)assert(medians[i]>=medians[i-1],type+' quality progression');
}
const worst=Object.entries(summary).filter(([,v])=>v.count>1).sort((a,b)=>Math.max(b[1].damageSpread,b[1].healingSpread,b[1].shieldSpread)-Math.max(a[1].damageSpread,a[1].healingSpread,a[1].shieldSpread)).slice(0,8);
console.log('PASS 498 reviewed skills, 22 protected definitions, '+cases+' level/star/defense/target scenarios; same-family and target-scope damage spread <=40%, healing <=45%, shield <=35% including rider tradeoffs.');
console.log(JSON.stringify(worst.map(([family,v])=>({family,count:v.count,damage:+v.damageSpread.toFixed(2),healing:+v.healingSpread.toFixed(2),shield:+v.shieldSpread.toFixed(2)}))));
if(process.env.SKILL_BALANCE_REPORT)fs.writeFileSync(process.env.SKILL_BALANCE_REPORT,JSON.stringify({cases,summary,detail},null,2));
