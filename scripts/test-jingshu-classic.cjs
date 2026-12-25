'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),db=new Map(),c={SWALLOW_CAMPAIGN:true,localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},JiangkouAllianceUI:{completed:()=>true},LuochengConferenceUI:{completed:()=>true},FiveVFiveGame:{key:'party'}};c.window=c;vm.createContext(c);
for(const f of ['涪城接印劇情.js','馬超來書劇情.js','荊蜀經典資料.js','荊蜀經典劇情.js'])vm.runInContext(fs.readFileSync('variants/five-v-five/'+f,'utf8'),c);
const D=c.JingShuClassicData,M=c.JingShuClassic,U=c.JingShuClassicUI,state={scene:'',active:null},save=()=>db.set(M.city,JSON.stringify(state)),api={state,save,end:()=>{state.active=null;save()},render:()=>{},notice:()=>{},go:n=>{state.scene=n;save()},menu:(_t,_x,choices)=>choices[0][1]()};c.FuchengGarrisonUI.install(api);c.MachaoLetterUI.install(api);U.install(api);
const seed=events=>db.set(M.key,JSON.stringify({storyFaction:'蜀',storyEvents:events,rewards:{wallet:{coins:123}},sentinel:'keep'}));
for(const e of D.episodes){
 seed({fuchengGarrison:{phase:'accepted'},machaoLetter:{arrived:true},jingShuClassics:{[e.id]:{required:true,receipts:[]}}});assert(!M.ready(e.id));assert(!M.advance(e.id,e.steps[2].id,e.steps[2].scene));assert(!U.ownsScene(e.entryScene));
 if(e.id==='nightduel'){const s=c.MachaoLetterUI.scene(e.origin);assert(!s.points.some(p=>p[0]==='守卒'));}
 for(const d of e.steps){state.scene=d.scene;if(e.id==='nightduel')state.jingShuPassContext='nightduel';state.active={action:'jing-shu:'+e.id+':'+d.id,lines:d.lines,index:0};save();assert.throws(()=>U.finish(state.active.action));state.active.index=d.lines.length-1;save();db.set(M.city,JSON.stringify({...state,scene:'wrong'}));assert.throws(()=>U.finish(state.active.action));save();assert(U.finish(state.active.action));assert(!M.advance(e.id,d.id,d.scene));}
 assert(M.complete(e.id));assert(M.ready(e.id));assert.equal(M.read().sentinel,'keep');assert.equal(M.read().rewards.wallet.coins,123);
 for(const s of e.scenes){assert(U.ownsScene(s.name),s.name);assert(s.links.some(l=>l[1]==='離開'));}
 if(e.id==='nightduel'){assert(c.MachaoLetterUI.scene(e.origin).points.some(p=>p[0]==='守卒'));assert(!M.read().storyEvents.machaoLetter.agreed);U.scene('葭萌關道');assert(!U.ownsScene('葭萌關關內'),'old chapter14 pass route must remain available');state.scene=e.origin;save();const pts=[];U.augment(e.origin,pts);pts.find(p=>p[0]===e.entry)[3]();assert(U.ownsScene('葭萌關關內'),'night entry selects night return context');}
}
for(const ev of [{fuchengGarrison:{phase:'accepted'},jiamengRelief:{arrived:true}},{machaoLetter:{arrived:true,briefed:true}},{machaoLetter:{arrived:true,briefed:true,signed:true,agreed:true}}]){seed(ev);assert(M.ready('jiejiang'));assert(M.ready('nightduel'));}
seed({});assert(!M.available('invalid'));assert(!M.complete('invalid'));assert(!M.advance('invalid','x','x'));c.SWALLOW_CAMPAIGN=false;assert(!M.available('jiejiang'));
console.log('PASS JingShu: 14 ordered location/last-line receipts, no skipped stages/repeat rewards, old save compatibility, shared pass context, optional old MaChao consent unchanged.');
