'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
function context(full){const c={};c.window=c;vm.createContext(c);for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js',...(full?['蜀國武將技能資料.js','全武將補充技能資料.js','蜀國武將技能.js']:[]),'武將裝備.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c,{filename:f});return c;}
const defense=context(true),swallow=context(false);swallow.SwallowMartialCatalog=require('./build-swallow-skills.cjs')();
const lightweight={};lightweight.window=lightweight;vm.runInNewContext(fs.readFileSync('武將裝備.js','utf8'),lightweight);
const all=defense.OFFICER_PROPOSAL.entries.filter(p=>!p.holdingOnly&&!p.playerCard),weapons=[...defense.EquipmentSystem.weaponCatalog,...defense.EquipmentSystem.namedWeaponCatalog].map((w,i)=>({id:'w'+i,name:w.name,slot:'weapon',weaponType:w.type}));
for(const p of all){const a=defense.EquipmentSystem,b=swallow.EquipmentSystem;assert(a.weaponType(p.name),p.name+' missing weapon');assert.equal(b.weaponType(p.name),a.weaponType(p.name),p.name+' edition mismatch');assert.equal(b.weaponLabel(p.name),a.weaponLabel(p.name),p.name+' label mismatch');assert(!/未設定|undefined/.test(b.weaponText(p.name,true)));assert(weapons.some(w=>b.compatible(w,p.name,'weapon')),p.name+' no usable equipment');}
const E=swallow.EquipmentSystem;assert.equal(E.weaponType('周倉'),'blade');assert.equal(E.weaponLabel('周倉'),'長刀');assert.equal(E.weaponType('孟坦'),'blade');assert.equal(E.weaponType('馬元義'),'staff');assert.equal(E.weaponType('凌統'),'sword');assert.equal(E.weaponType('未定義人物'),null);
for(const p of all){assert.equal(lightweight.EquipmentSystem.weaponLabel(p.name),E.weaponLabel(p.name),p.name+' lightweight label');assert.equal(lightweight.EquipmentSystem.weaponType(p.name),E.weaponType(p.name),p.name+' lightweight type');}
assert.equal(E.weaponType('張飛'),'lance');assert.equal(E.weaponType('諸葛亮'),'fan');
for(const type of ['spear','lance','halberd'])assert(E.compatible({name:'舊裝備',slot:'weapon',weaponType:type},'張飛','weapon'));
for(const type of ['staff','fan'])assert(E.compatible({name:'舊裝備',slot:'weapon',weaponType:type},'諸葛亮','weapon'));
const state={unlocks:{story:{heroes:['周倉']}},equipment:{story:{items:[{id:'dao',name:'青銅刀',slot:'weapon',weaponType:'blade'}],loadouts:{}}}};
E.equip(state,'story','周倉','weapon','dao');assert.equal(E.equipped(JSON.parse(JSON.stringify(state)),'story','周倉','weapon').id,'dao');assert.equal(E.items(state,'story').length,1);
console.log('PASS '+all.length+' combat officers: shared weapon definitions, usable gear, unchanged existing compatibility, ZhouCang persistence and unknown-name rejection');
