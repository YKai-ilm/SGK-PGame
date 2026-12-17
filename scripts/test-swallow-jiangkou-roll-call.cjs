'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../variants/five-v-five/江口失守劇情.js'),'utf8');
for(const reverse of [false,true]){
 let eligible=false,opened,notices=0;
 const origin='襄樊外圍',front='江口荒渡';
 const old={... (reverse?{arrived:true,entries:{關羽:{state:'舊傳聞',match:'誤記',checked:true}},closed:true}:{}),historical:'留存'};
 const secret={storyFaction:'蜀',storyEvents:{xiangfanLetters:{prior:true},jiangkouRollCall:old},wallet:{coins:901},party:['關羽','周倉']};
 let saved=JSON.stringify(secret);
 const env={SWALLOW_CAMPAIGN:true,XiangfanLettersUI:{completed:()=>eligible},localStorage:{getItem:()=>saved,setItem:(_,v)=>saved=v}};
 env.window=env;
 const api={state:{scene:origin,active:null},talk:(lines,action)=>api.state.active={lines,action,index:0},menu:(a,b,choices)=>opened=Object.fromEntries(choices),go:place=>{api.state.scene=place;api.end();},end:()=>api.state.active=null,render:()=>{},notice:()=>notices++};
 vm.runInNewContext(src,env);const ui=env.JiangkouRollCallUI;ui.install(api);
 const flags=()=>JSON.parse(saved).storyEvents.jiangkouRollCall;
 const click=label=>{const p=ui.scene(api.state.scene).points.find(([name])=>name===label);assert(p,label);p[3]();};
 const absent=label=>assert(!ui.scene(api.state.scene).points.some(([n])=>n===label),label);
 const last=()=>{const a=api.state.active;a.index=a.lines.length-1;return ui.finish(a.action);};
 assert.equal(ui.departurePoint(),null);eligible=true;
 ui.departurePoint()[3]();opened['稍後再去']();assert.deepEqual(flags(),old);
 ui.departurePoint()[3]();opened['確認赴荒渡']();absent('查舊冊');click('守渡人');last();
 click('聯絡官');last();absent('聯絡官');click('查舊冊');opened['返回渡邊']();
 const names=reverse?['周倉','關平','關羽']:['關羽','關平','周倉'];
 for(const [i,name] of names.entries()){
  click('查舊冊');opened[name+'・查冊']();assert.throws(()=>ui.finish(api.state.active.action));last();
  assert.deepEqual(flags().entries[name],{state:'待查',match:'未合',checked:true});assert(!ui.completed());
  if(i<2)absent('聯絡官');
  click('查舊冊');opened[name+'・已查']();assert.equal(api.state.active.action,undefined);api.end();
 }
 click('聯絡官');assert.throws(()=>ui.finish(api.state.active.action));last();assert(ui.completed());assert.equal(notices,1);
 click('回襄樊');assert.equal(api.state.scene,origin);ui.departurePoint()[3]();opened['確認赴荒渡']();
 click('聯絡官');assert.equal(api.state.active.action,undefined);assert.equal(notices,1);
 const final=JSON.parse(saved);
 assert.deepEqual(final,{...secret,storyEvents:{...secret.storyEvents,jiangkouRollCall:{arrived:true,ferrymanHeard:true,listAsked:true,historical:'留存',entries:Object.fromEntries(names.map(n=>[n,{state:'待查',match:'未合',checked:true}])),closed:'ferry-liaison-readback-v1'}}});
}
console.log('PASS true Xiangfan previous, old misleading partial flags corrected by real checks only, three separate pending names and one liaison closure; no fate, vessel, combat or goods.');
