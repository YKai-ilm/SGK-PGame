'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),{fixture}=require('./test-empty-city-classic.cjs');
const f=fixture(),c=f.c,gk='sgk-swallow-party-v1',pk='sgk-swallow-interface-preview-v1';
f.write(gk,{coins:20000,items:{questOre:2},equipment:{story:{items:[],loadouts:{}}},progress:{keep:true}});c.FiveVFiveGame={key:gk,read:()=>f.read(gk)};
for(const n of ['共用錢包.js','武將裝備.js'])vm.runInContext(fs.readFileSync(n,'utf8'),c);
vm.runInContext(require('./city-interior-supply.cjs')(fs.readFileSync('城鎮道具店.js','utf8')),c);
const shop=c.TownItemShop,profile=f.store.get(pk),weapons=shop.equipmentCatalogue('xicheng','weapon'),armor=shop.equipmentCatalogue('xicheng','armor'),goods=shop.catalogue('xicheng');
assert.equal(new Set(weapons.map(d=>d.weaponType)).size,4);assert.equal(weapons.length,4);assert(armor.length>=3);assert(goods.some(d=>d.id==='redHeartPill'));assert(goods.some(d=>d.name==='驛馬'));assert(goods.some(d=>d.id==='spiritPill'));
for(const d of [weapons[0],armor[0]]){const before=f.read(gk);shop.buyEquipment('xicheng',d.slot,d.id);const after=f.read(gk);assert.equal(after.coins,before.coins-d.price);assert(after.equipment.story.items.some(e=>e.name===d.name));}
const d=goods.find(d=>d.id==='redHeartPill'),before=f.read(gk);shop.buy('xicheng',d.id,1);assert.equal(f.read(gk).coins,before.coins-d.price);assert.equal(f.read(gk).items.redHeartPill,1);assert.equal(f.read(gk).items.questOre,2);assert.equal(f.store.get(pk),profile);
c.SWALLOW_CAMPAIGN=false;assert.equal(shop.shopTier('xicheng'),null);
console.log('PASS Xicheng reachable shop: four nonduplicate weapon types, ordinary armor/pills/horse, real debit and saved purchase, quest items/profile preserved, no Defense retail unlock.');
