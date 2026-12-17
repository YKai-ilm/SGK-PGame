'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={SWALLOW_CAMPAIGN:true,crypto:require('node:crypto').webcrypto,localStorage:{getItem:()=>null},OFFICER_PROPOSAL:{entries:[]}};
c.window=c;vm.createContext(c);
for(const f of ['共用錢包.js','寶箱系統.js','玩家武將.js','任務成就.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
const {ProgressRewards:R,PlayerOfficer:P,ChestSystem:C}=c;
const victory=(runId)=>({wonRun:runId,last:{runId,outcome:'victory'}});
function fixture(faction='蜀',player=true){
 const s={mode:'story',storyFaction:faction,tutorial:{status:'skipped'},teams:{},storyEvents:{
  xuduPlum:{phase:'routed'},xuduPassage:{phase:'warned'},xuzhouSplit:{...victory('real-8-3'),arrived:true,briefed:true,routed:true},
  guchengLead:{phase:'warned'},guchengDrums:{...victory('real-9-2'),clerk:true,guanSeen:true,drums:3,zhangSeen:true,reunited:true,listed:true},runanSupport:{phase:'heard'}
 }};
 if(player)P.create(s,'測試將','全能');
 return s;
}
const rows=(s,id)=>R.rows(s).find(r=>r.id===id),settle=s=>(R.init(s),[P.get(s).fragments,C.init(s).boxes[2]||0,s.rewards.wallet.coins,s.rewards.wallet.diamonds]);
const clone=x=>JSON.parse(JSON.stringify(x));
const tests=[
 [8,'許都暗流','xuzhouSplit',['arrived','briefed','routed'],[['xuduPlum','heard'],['xuduPassage','passed']]],
 [9,'千里重聚','guchengDrums',['clerk','guanSeen','drums','zhangSeen','reunited','listed'],[['guchengLead','arrived'],['runanSupport','joined'],['xuduPassage','passed']]]
];
for(const [n,name,battle,flags,phases] of tests){
 const id='chapter-'+n,shards='chapter:'+n+':player-fragments-v1',chest='chapter:'+n+':tier2-chest-v1';
 const no=s=>{assert.equal(rows(s,id).value,0);const a=settle(s);assert.equal(R.claim(s,id),null);assert.deepEqual(settle(s),a);};
 for(const k of [...flags,'wonRun','last']){const s=fixture();delete s.storyEvents[battle][k];no(s);}
 for(const [k,phase] of phases){const s=fixture();s.storyEvents[k].phase=phase;no(s);}
 for(const [k,value] of [['last',{runId:'wrong',outcome:'victory'}],['last',{runId:fixture().storyEvents[battle].wonRun,outcome:'retreat'}],['last',{runId:fixture().storyEvents[battle].wonRun,outcome:'defeat'}],['pending',{runId:'still-open'}],['wonRun','  ']]){
  const s=fixture();s.storyEvents[battle][k]=value;no(s);
 }
 for(const s of [fixture('魏'),fixture('吳'),fixture('蜀',false),{...fixture(),mode:'battle'}])assert.equal(rows(s,id),undefined);
 for(const [k,value]of [['SWALLOW_CAMPAIGN',false],['GUIDE_EDITION','swallow'],['SceneTest',{active:()=>true}]]){
  const old=c[k];c[k]=value;const s=fixture();assert.equal(rows(s,id),undefined);assert.equal(R.claim(s,id),null);
  if(old===undefined)delete c[k];else c[k]=old;
 }
 let s=fixture();delete s.storyFaction;
 const before=settle(s),story=clone(s.storyEvents),other=clone(R.rows(s).filter(r=>r.id!==id));
 assert.equal(rows(s,id).name,'主章節・'+name);
 assert.equal(rows(s,id).value,1);
 assert.equal(R.rows(s).some(r=>r.id.startsWith(id+'-')),false);
 assert.deepEqual(settle(s),before,'display is not award');
 const r=R.claim(s,id);assert.equal(r.key,shards);assert.equal(r.chestRewardKey,chest);assert.equal(r.playerFragments,20);assert.equal(r.chestCount,1);
 assert.deepEqual(settle(s),[before[0]+20,before[1]+1,before[2],before[3]]);
 assert.deepEqual(s.storyEvents,story);assert.deepEqual(clone(R.rows(s).filter(x=>x.id!==id)),other);
 assert.equal(R.claim(s,id),null);
 s=clone(s);delete s.rewards.claims[shards];delete s.rewards.claims[chest];
 assert.equal(R.claim(s,id),null,'serialized history alone blocks replay');
 for(const [prior,frag,box]of [[{key:shards,playerFragments:20},0,1],[{key:chest,chestCount:1},20,0]]){
  const old=fixture();R.init(old).history.push(prior);const a=settle(old),add=R.claim(old,id);
  assert.equal(add.playerFragments,frag);assert.equal(add.chestCount,box);assert.deepEqual(settle(old),[a[0]+frag,a[1]+box,a[2],a[3]]);
  assert.equal(R.claim(old,id),null);
 }
}
const collected=fixture();collected.storyEvents.runanSupport.phase='joined';
collected.unlocks.story.heroes.push('趙雲');
assert.equal(rows(collected,'chapter-9').value,0);
const together=fixture(),a=settle(together);
assert(R.claim(together,'chapter-8'));assert(R.claim(together,'chapter-9'));assert.deepEqual(settle(together),[a[0]+40,a[1]+2,a[2],a[3]]);
console.log('PASS Swallow formal Chapters 8/9: strict persisted victories + final handovers; old factionless saves; manual grants only, history/partial award protection, no rehearsal or Defense.');
