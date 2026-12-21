'use strict';
// Replay the established route assertions against rendered buttons, then decode every node.
// Test instrumentation lives only in the intercepted browser response, never in the release.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),os=require('node:os'),assert=require('node:assert/strict');
const pw=require(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
const dir=path.resolve(__dirname,'../dist/swallow/guide'),source=fs.readFileSync(path.join(__dirname,'apply-handbook-world-journey.cjs'),'utf8');
const pages={},rounds={};let functions;
for(let n=5;n<=20;n++){
 const html=pages[n]=fs.readFileSync(path.join(dir,'蜀線第'+n+'章攻略.html'),'utf8');
 const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.startsWith('(()=>{const rounds='));assert(inline,n);
 const data=inline.match(/const rounds=(.*?);const xuzhouPins=/);Object.assign(rounds,JSON.parse(data[1]));
 if(!functions)functions=inline.slice(inline.indexOf('function newState'),inline.indexOf('const assert={ok(){}};'));
}
const start=source.indexOf('function selfTest(){'),end=source.indexOf('\nselfTest();',start);assert(end>start);
const formalIds=new Set(JSON.parse(fs.readFileSync(path.join(dir,'product-manifest.json'))).chapters.filter(d=>d.status==='已實裝').map(d=>d.id));
const trace=[],c={assert,trace,rounds,formalIds};vm.createContext(c);
vm.runInContext(functions.replace('function perform(','function originalPerform(')+`
 function perform(n,s,verb,key){const before={...s,flags:[...s.flags]},result=originalPerform(n,s,verb,key);trace.push({n,verb,key,before,after:{...s,flags:[...s.flags]},result});return result;}
 `+source.slice(start,end)+`\nselfTest();
 // Later chapters use their own prerequisite predicates. Follow a valid available branch.
 for(const n of [19,20]){
  const state=newState(n),performed=new Set();let count=0;
  while(count++<200){
   const reachable=new Map([[state.place,{state:{...state,flags:new Set(state.flags)},path:[]}]]),queue=[state.place];
   while(queue.length){const key=queue.shift(),entry=reachable.get(key);for(const edge of visible(n,entry.state)){if(reachable.has(edge[1]))continue;const next={...entry.state,flags:new Set(entry.state.flags)};if(originalPerform(n,next,'route',edge[1])){reachable.set(next.place,{state:next,path:[...entry.path,edge[1]]});queue.push(next.place);}}}
   let choice;for(const action of rounds[n].actions){if(performed.has(action[1]))continue;const entry=reachable.get(action[0]);if(!entry)continue;const trial={...entry.state,flags:new Set(entry.state.flags)};if(originalPerform(n,trial,'act',action[1])){choice={entry,action};break;}}
   if(!choice)break;for(const key of choice.entry.path)perform(n,state,'route',key);perform(n,state,'act',choice.action[1]);performed.add(choice.action[1]);
  }
  assert(count<200,'later chapter action loop');assert(state.flags.size>5,'later chapter did not advance');
 }
 `,c);
process.env.PORT='43485';const server=require('./serve.cjs'),base='http://127.0.0.1:43485/swallow/guide/';
(async()=>{const browser=await pw.chromium.launch({channel:'msedge',headless:true}),results=[];try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8000);
 await p.route('**/*',async route=>{
  const name=decodeURIComponent(new URL(route.request().url()).pathname).split('/').pop(),m=name.match(/^蜀線第(\d+)章攻略.html$/);
  if(!m)return route.continue();let html=pages[Number(m[1])];
  html=html.replace('b.type="button";b.textContent=label;if(verb', 'b.type="button";b.dataset.auditVerb=verb;b.dataset.auditKey=key||"";b.textContent=label;if(verb');
  const hook='window.RouteAudit={show(state){s={...state,flags:new Set(state.flags)};render();},state(){return {...s,flags:[...s.flags]};}};';
  assert(html.includes('}render();})();'));html=html.replace('}render();})();','}'+hook+'render();})();');
  return route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html});
 });
 for(let n=5;n<=20;n++){
  await p.goto(base+encodeURI('蜀線第'+n+'章攻略.html'));await p.locator('.shu-route').waitFor();const saved=await p.evaluate(()=>JSON.stringify({...localStorage}));
  const actions=trace.filter(t=>t.n===n&&t.result);
  for(const t of actions){
   await p.evaluate(s=>RouteAudit.show(s),t.before);
   const button=p.locator('[data-route="choices"] button[data-audit-verb="'+t.verb+'"][data-audit-key="'+(t.key||'')+'"]');
   assert.equal(await button.count(),1,`${n} ${t.before.place} ${t.verb} ${t.key} missing rendered action`);await button.click();
   assert.deepEqual(await p.evaluate(()=>RouteAudit.state()),JSON.parse(JSON.stringify(t.after)),`${n} ${t.verb} ${t.key}`);
  }
  let images=0;for(const [key,node]of Object.entries(rounds[n].nodes)){
   assert(node[4],`${n}/${key} missing scene image`);for(const edge of node[2])assert(rounds[n].nodes[edge[1]],`${n}/${key} broken edge ${edge[1]}`);
   await p.evaluate(place=>RouteAudit.show({place,origin:null,flags:[]}),key);await p.locator('[data-route="image"]').evaluate(i=>i.decode());images++;
   assert(!(await p.locator('.shu-route').innerText()).includes('undefined'),`${n}/${key}`);
  }
  assert.equal(await p.evaluate(()=>JSON.stringify({...localStorage})),saved);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  results.push({chapter:n,renderedActions:actions.length,sceneImages:images,modelAssertions:trace.filter(t=>t.n===n).length});console.log('PASS chapter',n,actions.length,'rendered actions,',images,'scene/room images');
 }
 assert.deepEqual(errors,[]);fs.writeFileSync('.tmp-full-routes-results.json',JSON.stringify({results,errors,scope:'Independent guide route models and rendered controls; not real battles or an end-to-end formal game run'},null,2));
 }finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
