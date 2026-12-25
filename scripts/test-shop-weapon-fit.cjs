'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const weapon=(name,type,id=name)=>({id,name,slot:'weapon',weaponType:type});
for(const swallow of [false,true]){
 const saves=new Map(),profileKey=(swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1',gameKey='shop-fit-test';
 const active=['劉備','關羽','周倉','馬超',null,'諸葛亮','張飛'],p={storyFaction:'蜀',unlocks:{story:{heroes:[...active.filter(Boolean),'孟坦','黃忠']}},teams:{'story:蜀':{slots:active},'story:魏':{slots:['孟坦']},battle:{slots:['孟坦']}}};
 const state=swallow?{party:active.slice(0,4).map(name=>({name})),support:{strategist:'諸葛亮',quartermaster:'張飛'},reserves:{孟坦:{name:'孟坦'},黃忠:{name:'黃忠'}}}:p;
 state.equipment={story:{items:[weapon('青銅刀','blade','strong'),weapon('新兵短木刀','blade','weak')],loadouts:{關羽:{weapon:'strong'},周倉:{weapon:'weak'}}}};
 saves.set(profileKey,JSON.stringify(p));saves.set(gameKey,JSON.stringify(state));const c={SWALLOW_CAMPAIGN:swallow,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v)},FiveVFiveGame:{read:()=>JSON.parse(saves.get(gameKey)),key:gameKey}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','武將裝備.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});
 const fit=item=>JSON.parse(JSON.stringify(c.TownItemShop.weaponFit(item,state))),blade=weapon('環首刀','blade'),before=JSON.stringify(state),saved=[...saves];
 assert.deepEqual(fit(blade),{compatible:2,improved:1});assert.deepEqual(fit(weapon('長槍','spear')),{compatible:2,improved:2});assert.deepEqual(fit(weapon('羽扇','fan')),{compatible:1,improved:1});assert.deepEqual(fit(weapon('獵弓','bow')),{compatible:0,improved:0});assert.equal(JSON.stringify(state),before);assert.deepEqual([...saves],saved,'counting may not save or mutate');
 state.equipment.story.items[1]=weapon('環首刀','blade','weak');assert.deepEqual(fit(blade),{compatible:2,improved:0},'equal and stronger weapons do not count as an upgrade');
 state.equipment.story.loadouts={};assert.deepEqual(fit(blade),{compatible:2,improved:2},'unarmed officers can benefit');
 if(swallow){state.party=state.party.filter(u=>u.name!=='周倉');state.support.quartermaster='馬超';}else{state.teams['story:蜀'].slots[2]=null;state.teams['story:蜀'].slots[6]='馬超';}
 assert.deepEqual(fit(blade),{compatible:1,improved:1});assert.deepEqual(fit(weapon('長槍','spear')),{compatible:1,improved:1},'duplicate role counts once');
 p.playerOfficer={name:'測試主角'};if(swallow){saves.set(profileKey,JSON.stringify(p));state.party.push({name:'測試主角'});}else state.teams['story:蜀'].slots[2]='測試主角';
 assert.deepEqual(fit(blade),{compatible:2,improved:2});assert.deepEqual(fit(weapon('未定裝備','blade')),{compatible:2,improved:0},'unknown power is not an upgrade');assert.deepEqual(fit({name:'布衣',slot:'armor'}),{compatible:0,improved:0});
 if(swallow){state.party=[];state.support={};}else state.teams={};assert.deepEqual(fit(blade),{compatible:0,improved:0});
 console.log('PASS '+(swallow?'swallow':'defense')+' active team weapon counts: weak/equal/strong/empty, support roles, bench exclusion, dedup, player, unknown power and read-only');
}
