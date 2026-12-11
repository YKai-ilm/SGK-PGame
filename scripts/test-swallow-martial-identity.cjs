'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const catalog=require('./build-swallow-skills.cjs')(),c={};c.window=c;vm.createContext(c);for(const f of ['武技特色.js','武技意象.js','武技演出.js'])vm.runInContext(fs.readFileSync('variants/five-v-five/'+f,'utf8'),c);
const themes=new Set(),keys=new Set();let skills=0;
for(const [hero,ds]of Object.entries(catalog))for(const d of ds){skills++;assert(d.identity?.description,hero+' '+d.name);assert(!keys.has(d.identity.reviewKey));keys.add(d.identity.reviewKey);themes.add(d.identity.theme);assert(['hit','pierce','arrow','magic'].includes(d.weaponKind),hero+' weapon');const p=c.SwallowMartialVfx.plan({presentation:{hero,name:d.name,type:d.type,identity:d.identity,strikes:[],changes:[]}});assert.equal(p.motif,d.identity.theme);assert(p.duration>=1000&&p.duration<=3000);}
assert.equal(skills,520);assert(themes.size>=50);
for(const [hero,id,theme]of [['呂布',0,'gate-halberd'],['呂布',1,'peerless-halberd'],['曹操',0,'imperial-banner'],['姜維',0,'sword-book'],['夏侯淵',0,'swift-shot'],['太史慈',0,'resolute-shot'],['關平',0,'inherited-blade'],['關興',0,'inherited-blade'],['關索',0,'inherited-blade'],['公孫瓚',0,'white-horse'],['嚴顏',0,'strong-bow'],['郭嘉',1,'scroll'],['司馬徽',0,'mirror'],['華佗',0,'medicine'],['糜竺',0,'coins'],['曹仁',0,'gate'],['呂蒙',0,'skiff']])assert.equal(catalog[hero][id].identity.theme,theme);
for(const hero of ['韓當','鮑龍','陳應','韓福','李湛'])assert.equal(catalog[hero][0].weaponKind,'arrow');
console.log('PASS 260 officers / 520 skills: '+themes.size+' reviewed visual identities, matching weapons, inherited blades, distinct archers and scholar/support imagery');

for(const [hero,skills]of Object.entries(catalog))if(skills.every(s=>s.identity.theme!=='bespoke'))assert.notEqual(skills[0].identity.theme,skills[1].identity.theme,hero+' two skills require distinct visual identities');
for(const [hero,id,theme]of [['文醜',0,'soul-chase'],['文醜',1,'rider-intercept'],['夏侯霸',1,'rider-muster'],['龐德',1,'rider-guard'],['嚴顏',1,'bow-guard'],['徐晃',1,'axe-guard'],['雷銅',0,'thunder-spear'],['華佗',1,'medicine-cleanse']])assert.equal(catalog[hero][id].identity.theme,theme);
console.log('PASS all officer pairs distinct except separately implemented bespoke skills; named cavalry, pursuit, bow/axe guards and cleanse have explicit motifs');
