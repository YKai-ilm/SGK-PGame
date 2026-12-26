'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),D=require('../variants/five-v-five/後段經典資料.js'),fixture=require('./late-classics/fixture-data.js');
const files=['後段經典資料.js','夷陵退路劇情.js','白帝夜燈劇情.js','兩道詔書劇情.js','瀘水採診劇情.js','營門兩縱劇情.js','山寨再會劇情.js','七縱定盟劇情.js','出師與祁山劇情.js','北伐關卡共用.js','街亭兩策劇情.js','陳倉回策劇情.js','武都陰平劇情.js','五丈原燈劇情.js','後段經典劇情.js'];
const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',ak='sgk-swallow-party-v1';
function context(e,branch,loss){const f=fixture(e.id,branch,loss),db=new Map([[pk,JSON.stringify({storyFaction:'蜀',storyEvents:f.events,storyItems:{keep:1},wallet:{coins:9},sentinel:'keep'})],[ck,JSON.stringify({scene:e.id==='southernAccord'?e.front:e.back,active:null})]]),read=k=>JSON.parse(db.get(k)||'{}');
 const env={console,SWALLOW_CAMPAIGN:true,crypto:require('crypto').webcrypto,SharedWallet:{init:s=>(s.wallet??={coins:9})},localStorage:{getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)},MaichengRoutesUI:{result:()=>read(pk).storyEvents.maichengRoutes.closed},LangzhongWatchUI:{result:()=>read(pk).storyEvents.langzhongWatch.result}};env.window=env;vm.createContext(env);for(const file of files)vm.runInContext(fs.readFileSync(path.join(__dirname,'../variants/five-v-five',file),'utf8'),env,{filename:file});
 let choice;const state=read(ck),save=()=>db.set(ck,JSON.stringify(state)),api={state,save,render(){},notice(){},end(){state.active=null;save();},go(n){state.scene=n;state.active=null;save();},talk(lines,action){state.active={lines,index:0,action};save();},menu(t,b,c){choice=c;}};
 for(const n of ['YilingRetreatUI','BaidiTestamentUI','SouthernDecreesUI','LushuiTriageUI','OldPostParoleUI','NanzhongReunionUI','SouthernAccordUI','QishanExpeditionUI','JietingPlansUI','ChencangReturnUI','WuduRegistersUI','WuzhangHandoverUI','LateClassicUI'])env[n].install(api);
 const pick=()=>{if(choice){const c=choice;choice=null;c[0][1]();}},enter=()=>{const p=e.id==='lushuiTriage'?env.LushuiTriageUI.officePoints(e.back).find(p=>p[0]==='赴瀘水'):env[e.ui].departurePoint();assert(p,e.id+' entry missing');p[3]();pick();};
 return {env,db,read,state,api,save,pick,enter};
}
for(const e of D.episodes)for(const branch of e.id==='yilingRetreat'?['rescue','captives','loss']:['rescue'])for(const decision of e.id==='wuzhangHandover'?['withdraw','hold']:['withdraw']){
 const c=context(e,branch,branch==='loss'),{env,db,read,state,api,save,pick,enter}=c,M=env.LateClassic,U=env.LateClassicUI,native=env[e.model];enter();assert(M.required(e.id),e.id+' not required');
 assert.equal(M.advance(e.id,e.steps[0].id,'wrong-place'),false);let battleSeen=false,guard=0;
 function finish(){const a=state.active;if(!a)return;const action=a.action;if(action?.startsWith('late-classic:')){assert.throws(()=>U.finish(action));a.index=a.lines.length-1;save();const saved=JSON.parse(db.get(ck));saved.active.lines=[['偽造','未讀']];db.set(ck,JSON.stringify(saved));assert.throws(()=>U.finish(action));save();}else{a.index=a.lines.length-1;save();}if(action){assert(U.finish(action)||env[e.ui].finish(action),e.id+' finish');}else api.end();}
 while(!env[e.ui].completed()&&guard++<100){
  const st=M.next(e.id);if(M.ready(e.id)){api.go(st.scene);const p=U.scene(st.scene).points.find(p=>p[0]===st.label);assert(p,e.id+' extra '+st.id);p[3]();finish();continue;}
  let found;for(const s of e.scenes){api.go(s.name);const scene=U.scene(s.name);assert(scene,e.id+' missing '+s.name);for(const p of scene.points){const slot=M.nativeSlot(e.id,p[0]);if(!slot||M.done(e.id,slot.flag)||slot.scene!==s.name||!M.allow(e.id,slot.flag,s.name))continue;if(['withdraw','hold'].includes(slot.flag)&&slot.flag!==decision)continue;found={p,slot,s};break;}if(found)break;}
  assert(found,e.id+' stalled '+JSON.stringify(read(pk).storyEvents[e.id]));const {p,slot,s}=found;api.go(s.name);
  if(slot.flag==='battle'){
   for(const outcome of battleSeen?['victory']:['retreat','victory']){if(state.scene!==s.name){if(e.id!=='southernAccord'){api.go(e.back);enter();}api.go(s.name);}const id=native.begin();assert(!native.settle(id,outcome,9));db.set(ak,JSON.stringify({battle:{kind:'story',[e.id]:{runId:id},outcome}}));assert(native.settle(id,outcome,9));assert(native.land(id,outcome));Object.assign(state,read(ck));}battleSeen=true;
  }else{p[3]();pick();assert(state.active,e.id+' no dialog '+p[0]);finish();}
 }
 assert(env[e.ui].completed(),e.id+' not completed');assert.equal(M.index(e.id),e.steps.length);assert.deepEqual(read(pk).storyItems,{keep:1});assert.equal(read(pk).wallet.coins,9);assert.equal(read(pk).sentinel,'keep');
 if(e.id==='wuzhangHandover'){assert.equal(env[e.ui].result().ending,decision);assert(!('zhugeLiang' in read(pk).storyEvents));}
 for(const s of e.scenes){api.go(s.name);assert(U.scene(s.name));for(const l of s.links.filter(l=>l[1]==='離開')){const p=U.scene(s.name).points.find(p=>p[0]==='離開');p[3]();assert.equal(state.scene,l[0]);api.go(s.name);}}
 console.log('PASS',e.stage,branch,decision,'native gates, authenticated dialogue, retreat retry, completed and return paths');
}
// Saves already inside a segment remain on their original scene and order.
for(const e of D.episodes){const {env,db,read,state,api,save,pick,enter}=context(e,'rescue',false);enter();const s=read(pk);delete s.storyEvents.lateClassics;db.set(pk,JSON.stringify(s));api.go(e.front);assert(!env.LateClassic.required(e.id));assert.equal(env.LateClassicUI.scene(e.front),null);const sc=env[e.ui].scene(e.front),flag=e.native[0],pt=sc.points.find(p=>flag.labels.includes(p[0]));assert(pt,e.id+' legacy first label');pt[3]();pick();assert(state.active);state.active.index=state.active.lines.length-1;save();assert(env[e.ui].finish(state.active.action));assert(!read(pk).storyEvents.lateClassics);assert.deepEqual(read(pk).storyItems,{keep:1});console.log('PASS legacy in-progress',e.id);}
