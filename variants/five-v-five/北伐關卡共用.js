'use strict';
window.createNorthernPass=cfg=>{
 let api,busy=false;
 const pk='sgk-swallow-interface-preview-v1', ck='sgk-swallow-xuzhou-story-v1',gk='sgk-swallow-party-v1';
 const read=k=>JSON.parse(localStorage.getItem(k)||'{}'),write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const valid=id=>typeof id==='string'&&id.trim().length>0;
 const here=name=>(window.LateClassic?.at(cfg.id,name,read(ck).scene)??read(ck).scene===name)&&(!api||api.state.scene===read(ck).scene);
 const current=s=>{if(window.SWALLOW_CAMPAIGN!==true||[s.storyFaction,s.faction].some(f=>f&&f!=='蜀'))return null;return cfg.previous();};
 const fields=(x,y)=>!!x&&!!y&&Object.keys(x).length===Object.keys(y).length&&Object.entries(y).every(([k,v])=>Object.hasOwn(x,k)&&x[k]===v);
 function progress(s=read(pk)){const p=s.storyEvents?.[cfg.id];if(!p)return null;return fields(p.prior,current(s))?p:null;}
 const edit=fn=>{const s=read(pk),p=progress(s);if(!p||fn(p,s)!==true)return false;write(pk,s);return true;};
 function won(p,run=p?.wonRun){return cfg.prepared(p)&&valid(run)&&p.wonRun===run&&p.last?.runId===run&&p.last.outcome==='victory'&&cfg.receipt(p);}
 const ownsScene=n=>(n===cfg.front||window.LateClassic?.member(cfg.id,n))&&!!progress();
 function stage(p=progress()){return p?cfg.phase(p,won(p)):null;}
 const matches=id=>{const p=progress();return stage(p)==='battle'&&valid(id)&&p.pending?.id===id&&p.pending?.order===(p.order??null);};
 function begin(){
  const p=progress();if(window.LateClassic?.allow(cfg.id,'battle',read(ck).scene)===false||!here(cfg.front)||stage(p)!=='battle')throw Error('請先完成本站整備。');
  if(matches(p.pending?.id))return p.pending.id;
  const id=crypto.randomUUID();if(!edit(q=>{q.pending={id,order:q.order??null};return true;}))throw Error('前站交接已變更。');
  return id;
 }
 const cancel=id=>edit(p=>{if(!matches(id))return false;delete p.pending;return true;});
 function settle(id,outcome,coins){
  if(!valid(id)||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p)return false;
  if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  const b=read(gk).battle;
  if(!matches(id)||b?.[cfg.id]?.runId!==id||b.kind!=='story'||b.outcome!==outcome)return false;
  return edit((q,s)=>{
   q.last={runId:id,outcome,order:q.pending.order};delete q.pending;
   if(outcome==='victory')q.wonRun=id;
   SharedWallet.init(s).coins=coins;return true;
  });
 }
 function land(id,outcome){
  const p=progress();if(!p||!valid(id)||p.last?.runId!==id||p.last.outcome!==outcome)return false;
  const c=read(ck);c.scene=outcome==='victory'?cfg.front:cfg.origin;c.active=null;write(ck,c);return true;
 }
 function departurePoint(){
  const p=read(pk),prior=current(p);
  if(!prior||p.storyEvents?.[cfg.id]&&!progress(p))return null;
  return [cfg.departLabel,...cfg.departPoint,()=>{
   if(!here(cfg.origin))return;
   api.menu(cfg.front,cfg.travel,[[cfg.departConfirm,()=>{
    const s=read(pk),r=current(s);
    if(!here(cfg.origin)||s.mode==='battle'||!fields(prior,r)||s.storyEvents?.[cfg.id]&&!progress(s))return;
    if(!progress(s)){(s.storyEvents??={})[cfg.id]={...(cfg.initial||{}),prior:r};window.LateClassic?.requireIn(s,cfg.id);write(pk,s);}
    api.go(cfg.front);
   }],['稍後再去',()=>{}]]);
  }];
 }
 const result=()=>{const p=progress();return p&&won(p)&&stage(p)==='closed'?cfg.result(p):null;};
 const action=(key,p)=>[encodeURIComponent(cfg.id),encodeURIComponent(p.prior.runId),encodeURIComponent(p.wonRun||''),key].join(':');
 function talk(key){
  const p=progress();if(window.LateClassic?.allow(cfg.id,key,read(ck).scene)===false||!here(cfg.front)||!p||!cfg.accept(p,stage(p),key))return;
  api.talk(cfg.lines(key,p),action(key,p));
 }
 const choice=(key,label,body)=>api.menu(label,body,[['確認',()=>talk(key)],['暫緩',()=>{}]]);
 function start(){
  if(busy||!here(cfg.front)||stage()!=='battle')return;
  let id;const g=window.FiveVFiveGame;
  try{
   const q=g.read();
   if(q.battle){
    const id=q.battle[cfg.id]?.runId,p=progress();
    if(id&&(matches(id)||p.last?.runId===id)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(q.journey)throw Error('請先完成目前行程。');
   id=begin();g[cfg.start](id);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(id&&!g?.read()?.battle?.[cfg.id])cancel(id);api.notice('尚未進入戰鬥：'+e.message);}
 }
 const battle=()=>api.menu(cfg.title,cfg.encounter,[['開始作戰',start],['稍作整備',()=>{}]]);
 const note=(name,text)=>api.talk([[name,text]]);
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress();
  return {image:cfg.image,points:[[cfg.back,50,91,()=>{if(here(cfg.front)&&progress())api.go(cfg.origin);}],...cfg.points(stage(p),p,{talk,choice,battle,note})]};
 }
 function finish(flag){
  if(!flag?.startsWith(cfg.id+':'))return false;
  const p=progress(),key=flag.split(':').at(-1);
  if(window.LateClassic?.allow(cfg.id,key,read(ck).scene)===false||!here(cfg.front)||!p||!cfg.accept(p,stage(p),key)||action(key,p)!==flag)throw Error('請依本站實際步驟完成。');
  const full=v=>v?.action===flag&&v.index===expected.length-1&&JSON.stringify(v.lines)===JSON.stringify(expected);
  const expected=cfg.lines(key,p);
  if(!full(api.state.active)||!full(read(ck).active)||!edit(q=>{cfg.record(q,key);return true;}))throw Error('請先讀完整段會報。');
  api.end();api.render();
  if(result())api.notice(cfg.done);
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,result,completed:()=>!!result(),progress,begin,matches,cancel,settle,land};
};
