'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),M=require('../variants/five-v-five/渭水驛路資料.js');
const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1';
function fixture(ending='withdraw'){
 const store=new Map(),read=k=>JSON.parse(store.get(k)||'{}'),write=(k,v)=>store.set(k,JSON.stringify(v));
 const prior={runId:'wudu',chencangRun:'chencang',registers:'separate-wudu-and-yinping',orders:'wuzhang-message-filed'};
 const raw={prior,jiang:'wudu',kongming:'wudu',last:{runId:'z',outcome:'victory',order:null},wonRun:'z',historian:'z',decision:ending,proof:Object.fromEntries((ending==='withdraw'?['wounded','households']:['receive','watch']).map(k=>[k,{runId:'z',decision:ending}])),closed:{runId:'z',decision:ending}};
 write(pk,{storyFaction:'蜀',wallet:{coins:234},storyEvents:{wuzhangHandover:raw,legacy:{keep:true}}});write(ck,{scene:M.origin,active:null});
 const c={SWALLOW_CAMPAIGN:true,console,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},FiveVFiveGame:{read:()=>({})},WuduRegistersUI:{result:()=>prior}};c.window=c;vm.createContext(c);
 for(const f of ['北伐關卡共用.js','五丈原燈劇情.js','渭水驛路資料.js','渭水驛路劇情.js'])vm.runInContext(fs.readFileSync('variants/five-v-five/'+f,'utf8'),c);
 let state=read(ck),choices=[];
 const api={state,talk(lines,action){state.active={lines,index:0,action};write(ck,state);},end(){state.active=null;write(ck,state);},go(n){state.scene=n;this.end();},menu(a,b,v){choices=v;},render(){},notice(){}};
 c.WuzhangHandoverUI.install(api);c.WeiwaterUI.install(api);
 const ui=c.WeiwaterUI;
 function pick(label){const d=state.scene===M.origin?c.WuzhangHandoverUI.scene(M.origin):ui.scene(state.scene);const p=d.points.find(x=>x[0]===label);assert(p,'missing '+state.scene+':'+label);p[3]();}
 function select(label){const option=choices.find(x=>x[0]===label);assert(option,'missing choice '+label);option[1]();}
 function finish(){const a=state.active;assert(a,'no dialogue');if(!a.action){api.end();return;}if(a.lines.length>1)assert.throws(()=>ui.finish(a.action));a.index=a.lines.length-1;write(ck,state);assert.equal(ui.finish(a.action),true);}
 function depart(){pick('赴渭水驛路');select('確認啟程');finish();}
 function register(){pick('沿路交接軍吏');finish();pick('往渭水驛站');pick('簿房');pick('驛丞');finish();assert(ui.completed());}
 function ward(){if(state.scene===M.office)pick('回驛站院落');pick('西廊醫棚');}
 function office(){if(state.scene===M.ward)pick('回驛站院落');pick('簿房');}
 return {store,read,write,c,ui,state,api,pick,select,finish,depart,register,ward,office,raw};
}
assert.equal(M.has(null,'depart'),false);assert.equal(M.completed(null),false);
for(const ending of ['withdraw','hold']){
 const f=fixture(ending),old=JSON.stringify(f.read(pk).storyEvents.wuzhangHandover);
 f.depart();assert.equal(f.state.scene,M.road);f.pick('往渭水驛站');f.pick('長安外關');assert(!f.ui.completed());f.pick('門卒');assert.match(f.state.active.lines[0][1],/只認/);f.finish();f.pick('回渭水驛站');f.pick('回渭水驛路');f.register();
 f.ward();f.pick('軍醫');f.finish();assert.equal(M.life(f.ui.progress()),'alive-unsettled');f.pick('照料人');f.finish();f.office();f.pick('驛丞');f.finish();f.ward();f.pick('軍醫');f.finish();assert.equal(M.life(f.ui.progress()),'resting');
 f.office();f.pick('史官');assert.match(f.state.active.lines[0][1],/已見本人存活/);f.finish();assert.equal(M.can(f.ui.progress(),'deathRoute',M.office),false);
 f.pick('回驛站院落');f.pick('回渭水驛路');f.pick('渭水民居');f.pick('驛卒家屬');f.select(ending==='withdraw'?'帶話到驛站接應':'讓家人原地等候');f.finish();f.pick('回渭水驛路');f.pick('往渭水驛站');f.pick('驛卒');f.finish();assert(M.has(f.ui.progress(),'familyClose'));
 f.pick('回渭水驛路');f.pick('回五丈原秋營');f.pick('赴渭水驛路');f.select('回到渭水驛路');assert.equal(M.life(f.ui.progress()),'resting');
 assert.equal(JSON.stringify(f.read(pk).storyEvents.wuzhangHandover),old);assert.deepEqual(f.read(pk).wallet,{coins:234});assert.deepEqual(f.read(pk).storyEvents.legacy,{keep:true});
}
{
 const f=fixture();f.depart();f.register();f.pick('史官');f.select('暫緩');assert.equal(M.life(f.ui.progress()),'unknown');
 f.pick('史官');f.select('查閱病逝軍報（可暫緩封存）');f.finish();f.ward();f.pick('軍醫');f.select('核實病逝軍報');f.finish();assert.equal(M.life(f.ui.progress()),'unknown');f.office();f.pick('史官');f.select('核對本人身分');f.finish();assert.equal(M.life(f.ui.progress()),'unknown');f.pick('史官');f.select('讀完病逝軍報並封存');f.finish();assert.equal(M.life(f.ui.progress()),'deceased');f.ward();assert(!M.can(f.ui.progress(),'examine',M.ward));
}
{
 const f=fixture();f.depart();f.register();f.pick('史官');f.select('查閱病逝軍報（可暫緩封存）');f.finish();f.ward();f.pick('軍醫');f.select('先當面探診');f.finish();assert.equal(M.life(f.ui.progress()),'alive-unsettled');assert(!M.can(f.ui.progress(),'deathDoctor',M.ward));
}
for(const mutation of [p=>delete p.closed,p=>delete p.proof.wounded,p=>p.proof.wounded.runId='other',p=>p.last.outcome='retreat',p=>p.closed.decision='hold']){
 const f=fixture(),s=f.read(pk);mutation(s.storyEvents.wuzhangHandover);f.write(pk,s);assert.equal(f.c.WuzhangHandoverUI.result(),null);assert.equal(f.ui.departurePoint(),null);
}
{
 const f=fixture();f.pick('赴渭水驛路');f.select('確認啟程');const flag=f.state.active.action;assert.throws(()=>f.ui.finish(flag));const saved=f.read(ck);saved.active.index=saved.active.lines.length-1;saved.active.lines[0][1]='偽造';f.write(ck,saved);assert.throws(()=>f.ui.finish(flag));f.write(ck,f.state);f.finish();
 const old=f.read(pk);old.storyEvents.wuzhangHandover.closed.runId='other-save';f.write(pk,old);assert.equal(f.ui.progress(),null);assert.equal(f.ui.scene(M.road),null);
}
{
 const f=fixture(),s=f.read(pk);s.storyFaction='魏';f.write(pk,s);assert.equal(f.ui.departurePoint(),null);
}
for(const d of M.scenes)for(const p of d.points)assert([M.origin,...M.scenes.map(s=>s.name)].includes(p[3]),d.name+' dangling exit');
console.log('PASS 21-1: real 20-5 result gate, both old routes, optional medical/death/refusal paths, full dialogue proof, return visits, no rewards or previous-save mutation.');
