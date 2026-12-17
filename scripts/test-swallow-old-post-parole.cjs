'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const k='sgk-swallow-interface-preview-v1',c='sgk-swallow-xuzhou-story-v1',party='sgk-swallow-party-v1',river='瀘水渡口',post='南中舊驛';
const data=new Map(),writes=[];
const get=k=>JSON.parse(data.get(k)||'null'),put=(k,v)=>data.set(k,JSON.stringify(v)),copy=x=>JSON.parse(JSON.stringify(x));
const proof={caseRun:'actual-baidi',yilingRun:'actual-yiling',succession:'劉禪'};
const ctx={SWALLOW_CAMPAIGN:true,BaidiTestamentUI:{completed:()=>true,result:()=>proof},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>{data.set(k,v);writes.push(k);}}};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['兩道詔書劇情.js','瀘水採診劇情.js','營門兩縱劇情.js'])vm.runInContext(fs.readFileSync('variants/five-v-five/'+f,'utf8'),ctx);
const ui=ctx.OldPostParoleUI,api={state:{scene:river,active:null},go(scene){this.state={scene,active:null};put(c,this.state);},talk(lines,action=null){this.state.active={lines,index:0,action};put(c,this.state);},menu(t,msg,choices){this.choices=choices;},end(){this.state.active=null;put(c,this.state);},render(){},notice(){}};
ui.install(api);ctx.LushuiTriageUI.install(api);api.go(river);
const handoff={caseRun:proof.caseRun,yilingRun:proof.yilingRun},run='actual-lushui-battle';
const southernDecrees={arrived:true,handoff,heard:true,advised:true,sent:{east:'wu-eastern-crossing',south:'nanzhong-mountain-post'},closed:'separate-dispatches-read-back-v1'};
const lushuiTriage={handoff,replies:{south:'mountain-post-escort-request'},arrived:true,medicalBrief:true,civilBrief:true,guideChecked:true,wonRun:run,last:{runId:run,outcome:'victory'},patientBoatRun:run,guideReleaseRun:run,closed:run};
const old={storyEvents:{southernDecrees,lushuiTriage,unrelated:{keep:true}},unlocks:{story:{heroes:['劉備','關羽']}},rewards:{wallet:{coins:43300}}};
put(party,{coins:43300,items:{old:1},party:['劉備']});
for(const l of [{...lushuiTriage,closed:undefined},{...lushuiTriage,guideReleaseRun:'older'},{...lushuiTriage,patientBoatRun:'wrong'},{...lushuiTriage,last:{runId:run,outcome:'retreat'}}]){
 put(k,{...old,storyEvents:{southernDecrees,lushuiTriage:l}});assert.equal(ui.departurePoint(),null);assert(!ui.completed());
}
put(k,{...old,storyFaction:'吳'});assert.equal(ui.departurePoint(),null);put(k,old);
const cards=()=>ui.scene(api.state.scene)?.points||[];
const click=n=>cards().find(r=>r[0]===n)[3](),pick=n=>api.choices.find(x=>x[0]===n)[1]();
function finish(){const a=api.state.active;a.index=a.lines.length-1;put(c,api.state);return ui.finish(a.action);}
function enter(){ui.departurePoint()[3]();pick('確認赴舊驛');assert.equal(api.state.scene,post);}
ui.departurePoint()[3]();const stale=api.choices[0][1];pick('稍後再去');stale();assert.equal(api.state.scene,river);assert.deepEqual(get(k),old);
enter();assert.deepEqual(copy(cards().map(x=>x[0])),['回瀘水','核第一冊']);
click('核第一冊');assert.throws(()=>ui.finish(api.state.active.action));finish();assert.equal(ui.result(),null);
click('第一回放行');pick('稍後放行');assert.equal(get(k).storyEvents.oldPostParole.released,undefined);
click('第一回放行');pick('確認放行');finish();assert.deepEqual(get(k).storyEvents.oldPostParole.released,{first:'first-release-to-fields'});assert.equal(ui.result(),null);
click('回瀘水');enter();click('核第二冊');finish();click('第二回放行');pick('確認放行');finish();
assert.deepEqual(get(k).storyEvents.oldPostParole.released,{first:'first-release-to-fields',second:'second-release-route-explained'});
assert.equal(ui.result(),null);click('孟獲');assert.match(api.state.active.lines[0][1],/第一次入你營.*第二次/);finish();
click('諸葛亮');assert.match(api.state.active.lines[0][1],/你不欠我/);finish();
click('孟獲');const flag=api.state.active.action;assert.throws(()=>ui.finish(flag));click('回瀘水');assert.throws(()=>ui.finish(flag));
enter();click('孟獲');assert.match(api.state.active.lines[1][1],/不帶你替我擬的降表/);finish();assert(ui.completed());
assert.deepEqual(copy(ui.result()),{lushuiRun:run,firstReleased:true,secondReleased:true,mengHuoSurrendered:false});
const final=get(k);assert.deepEqual(final,{...old,storyEvents:{...old.storyEvents,oldPostParole:final.storyEvents.oldPostParole}});
assert.deepEqual(get(party),{coins:43300,items:{old:1},party:['劉備']});
assert.deepEqual(copy(cards().map(x=>x[0])),['回瀘水','管驛人']);assert.equal(writes.length,8);
console.log('PASS Old Post Parole: verified Lushui native proof and same-run gate; two independent checks/releases, original discourse order and final line; no recruitment, stores, battles, or 19-4 route.');
