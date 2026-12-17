const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={SWALLOW_CAMPAIGN:true,crypto:require('node:crypto').webcrypto,localStorage:{getItem:()=>null},OFFICER_PROPOSAL:{entries:[]}};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['共用錢包.js','寶箱系統.js','玩家武將.js','任務成就.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f});
const {ProgressRewards:R,PlayerOfficer:P,ChestSystem:C}=ctx;
const id='chapter-6',shardKey='chapter:6:player-fragments-v1',chestKey='chapter:6:tier2-chest-v1';
function save(faction,player=true){
 const s={mode:'story',tutorial:{status:'skipped'},teams:{},storyEvents:{
  xuzhouEvacuation:{handed:true,placed:true,scouted:true,checked:true,wonRun:'run6',last:{runId:'run6',outcome:'victory'}},
  xuzhouSeal:{phase:'news'}
 }};
 if(faction)s.storyFaction=faction;
 if(player)P.create(s,'測試將','全能');
 return s;
}
const row=s=>R.rows(s).find(x=>x.id===id);
const amounts=s=>(R.init(s),[P.get(s).fragments,C.init(s).boxes[2]||0,s.rewards.wallet.coins,s.rewards.wallet.diamonds]);
for(const f of ['handed','placed','scouted','checked','wonRun','last']){
 const s=save('蜀');delete s.storyEvents.xuzhouEvacuation[f];
 assert.equal(row(s).value,0,f);assert.equal(R.claim(s,id),null);
}
for(const [key,value] of [['runId','other'],['outcome','retreat'],['outcome','defeat']]){
 const s=save('蜀');s.storyEvents.xuzhouEvacuation.last[key]=value;
 assert.equal(row(s).value,0,key+'='+value);assert.equal(R.claim(s,id),null);
}
for(const phase of [undefined,'entrusted','recorded','sealed']){
 const s=save('蜀');s.storyEvents.xuzhouSeal.phase=phase;
 assert.equal(row(s).value,0,phase);assert.equal(R.claim(s,id),null);
}
assert.equal(row(save('魏')),undefined);
const battle=save('蜀');battle.mode='battle';assert.equal(row(battle),undefined);
assert.equal(row(save('蜀',false)),undefined);
ctx.SWALLOW_CAMPAIGN=false;assert.equal(row(save('蜀')),undefined);ctx.SWALLOW_CAMPAIGN=true;
ctx.GUIDE_EDITION='swallow';assert.equal(row(save('蜀')),undefined);delete ctx.GUIDE_EDITION;
ctx.SceneTest={active:()=>true};assert.equal(row(save('蜀')),undefined);delete ctx.SceneTest;
let s=save(); // 舊正式存檔沒有陣營欄；實際完成事件仍可補領。
const progress=structuredClone(s.storyEvents),before=amounts(s),other=R.rows(s).filter(x=>x.id!==id);
assert.equal(R.rows(s).some(x=>/^chapter-6-/.test(x.id)),false);
assert.equal(row(s).value,1);assert.equal(row(s).name,'主章節・徐州救難');assert.deepEqual(amounts(s),before);
const record=R.claim(s,id);
assert.equal(record.playerFragments,20);assert.equal(record.chestCount,1);assert.equal(record.key,shardKey);
assert.equal(record.chestRewardKey,chestKey);assert.equal(record.mode,'story');
assert.deepEqual(amounts(s),[before[0]+20,before[1]+1,before[2],before[3]]);
assert.deepEqual(s.storyEvents,progress);assert.deepEqual(R.rows(s).filter(x=>x.id!==id),other);
s=JSON.parse(JSON.stringify(s));delete s.rewards.claims[shardKey];delete s.rewards.claims[chestKey];
assert.equal(R.claim(s,id),null,'history prevents both rewards repeating after reload');
assert.deepEqual(amounts(s),[before[0]+20,before[1]+1,before[2],before[3]]);
for(const [history,shards,chest] of [[{key:shardKey,playerFragments:20},0,1],[{key:chestKey,chestCount:1},20,0]]){
 const old=save('蜀');R.init(old).history.push(history);const a=amounts(old),r=R.claim(old,id);
 assert.equal(r.playerFragments,shards);assert.equal(r.chestCount,chest);
 assert.deepEqual(amounts(old),[a[0]+shards,a[1]+chest,a[2],a[3]]);
 assert.equal(R.claim(old,id),null);
}
console.log('PASS native manual Chapter 6 claim, complete formal flags, older saves, shard/chest isolation, no duplicate or simulation/defense rewards');
