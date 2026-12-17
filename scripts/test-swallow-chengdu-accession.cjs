'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const main='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',origin='麥城外・夜渡',altar='成都郊壇';
const db=new Map(),writes=[];
const get=k=>JSON.parse(db.get(k)||'null'),put=(k,v)=>db.set(k,JSON.stringify(v));
const names=['關羽','關平','周倉'];
const via=[
 ['river','rescue',['rescued','captured','rescued'],['river-guan-medical','river-ping-prison-list','river-zhou-medical'],['尚書','關羽與周倉生還，關平仍在吳營；以收復荊州兼救俘為名，不發虛假的喪報。']],
 ['prison','captives',['captured','captured','rescued'],['post-guan-witness','post-ping-witness','post-zhou-return'],['尚書','關羽、關平均在人質冊上。先議交俘，再看荊州的疆界；文書不稱兩人已死。']],
 ['loss','loss',['dead','dead','dead'],['rear-guan-fall','rear-ping-fall','rear-zhou-fall'],['劉備','三名亡者都有姓名。東征為雪哀兼追討失地，但軍令不得擅殺降兵。']]
];
function load(){
 const ctx={SWALLOW_CAMPAIGN:true,JiangkouRollCallUI:{completed:()=>true},localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>{db.set(k,v);writes.push(k);}}};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of ['麥城三路劇情.js','成都即位劇情.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../variants/five-v-five',f),'utf8'),ctx,{filename:f});
 return ctx;
}
const map=values=>Object.fromEntries(names.map((n,i)=>[n,values[i]]));
const api={state:{scene:origin,active:null},go(scene){this.state={scene,active:null};put(city,this.state);},menu(t,m,choices){this.choices=choices;},talk(lines,action=null){this.state.active={lines,action,index:0};put(city,this.state);},end(){this.state.active=null;put(city,this.state);},render(){},notice(){}};
put(party,{owned:names,coins:43210,items:{old:1}});
let ctx=load(),ui=ctx.ChengduAccessionUI;ui.install(api);
const click=n=>ui.scene(api.state.scene).points.find(r=>r[0]===n)[3]();
const pick=n=>api.choices.find(r=>r[0]===n)[1]();
const visit=()=>{ui.departurePoint()[3]();pick('確認赴郊壇');assert.equal(api.state.scene,altar);};
const shape=(path,jingzhou,fates,sources,runId)=>({arrived:true,ferrymanHeard:true,liaisonHeard:true,reported:true,wonRun:runId,last:{runId,outcome:'victory'},closed:{runId,path,jingzhou,fates:map(fates),sources:map(sources)}});
for(const [path,jingzhou,fates,sources,spoken] of via){
 const runId='legit-'+path,route=shape(path,jingzhou,fates,sources,runId);
 const old={jingzhou:'legacy guess',storyEvents:{maichengRoutes:route,prior:{preserve:true}},rewards:{coins:43210},unlocks:{story:{heroes:names}}};
 api.go(origin);
 for(const s of [{...old,mode:'battle'},{...old,storyFaction:'魏'},{...old,storyEvents:{maichengRoutes:{...route,closed:true}}},{...old,storyEvents:{maichengRoutes:{...route,closed:{...route.closed,runId:'earlier'}}}},{...old,storyEvents:{maichengRoutes:{...route,closed:{...route.closed,sources:{關羽:sources[0]}}}}},{...old,storyEvents:{maichengRoutes:{...route,closed:{...route.closed,fates:{...map(fates),關平:'unknown'}}}}}]){
  put(main,s);assert.equal(ui.departurePoint(),null);assert(!ui.ownsScene(altar));assert(!ui.completed());
 }
 put(main,old);ui.departurePoint()[3]();const oldMenu=api.choices[0][1];pick('暫留麥城外');oldMenu();assert.equal(api.state.scene,origin);
 visit();for(const n of ['尚書','劉備','麥城分案']){click(n);assert.equal(api.state.active.action,null);api.end();}
 click('行即位禮');pick('稍後再行');assert(!ui.completed());assert.deepEqual(get(main),old);
 click('行即位禮');pick('確認行禮');const a=api.state.active;
 assert.deepEqual(JSON.parse(JSON.stringify(a.lines[4])),spoken);
 assert.throws(()=>ui.finish(a.action));assert(!ui.completed());
 click('回麥城外');assert.throws(()=>ui.finish(a.action));visit();
 click('行即位禮');pick('確認行禮');const active=api.state.active;
 active.index=active.lines.length-1;put(city,api.state);
 ctx=load();ui=ctx.ChengduAccessionUI;api.state=get(city);ui.install(api);
 assert.deepEqual(get(main),old);assert(!ui.completed());const legitimate=get(city);
 const forged=JSON.parse(JSON.stringify(legitimate));forged.active.lines[4][1]='偽造回報';api.state=forged;put(city,forged);
 assert.throws(()=>ui.finish(active.action));assert.deepEqual(get(main),old);
 api.state=legitimate;put(city,legitimate);assert(ui.finish(active.action));assert(ui.completed());
 assert.deepEqual(get(main),{...old,storyEvents:{...old.storyEvents,chengduAccession:{status:'ceremonyRecorded',runId,jingzhou}}});
 click('回麥城外');visit();assert.deepEqual(Array.from(ui.scene(altar).points,r=>r[0]),['尚書','劉備','麥城分案','回麥城外','典禮已畢']);
 click('典禮已畢');assert.equal(api.state.active.action,null);api.end();
}
assert.deepEqual(writes,[main,main,main]);assert.deepEqual(get(party),{owned:names,coins:43210,items:{old:1}});
console.log('PASS Chengdu accession: actual Maicheng validator, all original exact branch messages, no guessed/forged records, prior/back/reload safe, one ceremony receipt and no side effects.');
