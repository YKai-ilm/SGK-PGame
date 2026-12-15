'use strict';
window.SwallowShu=(()=>{
 const key='sgk-swallow-interface-preview-v1';
 const profile=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const chapters=window.SWALLOW_SHU_CHAPTERS||[];
 const stages=chapters.flatMap(c=>c.stages.map(s=>({...s,chapter:c.chapter,chapterTitle:c.title})));
 const allowedFlags=new Set(stages.flatMap(s=>[...(s.choices||[]).flatMap(c=>Object.keys(c.set||{})),...Object.values(s.outroSetByFlag||{}).flatMap(row=>Object.values(row).flatMap(set=>Object.keys(set||{})))]).filter(k=>/^[a-zA-Z][a-zA-Z0-9]{0,39}$/.test(k)&&!['constructor','prototype'].includes(k)));
 function view(p=profile()){
   const q=p.storyEvents?.shuContinuation||{}, done=q.done||{}, start=(p.storyFaction||p.faction||'蜀')==='蜀'&&!!p.storyEvents?.dongRelief?.completed;
   const index=stages.findIndex(s=>!done[s.id]);
   const stage=index>=0?stages[index]:null;
   const phase=!start?'locked':!stage?'ending':!q.opened?.[stage.id]?'intro':
     stage.choices?.length&&!q.choices?.[stage.id]?'choice':
     stage.battle&&!q.victories?.[stage.id]?'battle':'outro';
   return {start,stage,phase,done,flags:q.flags||{},pending:q.pending||null,choices:q.choices||{},last:q.last||null};
 }
 function update(action,change=()=>{}){
   const p=profile(),v=view(p);
   if(!v.start)throw Error('請先完成聯軍營地的接應先鋒，向軍需吏覆命。');
   p.storyEvents??={};const q=p.storyEvents.shuContinuation??={version:1,opened:{},choices:{},flags:{},victories:{},done:{}};
   for(const k of ['opened','choices','flags','victories','done'])q[k]??={};
   const result=change(q,v,p);
   localStorage.setItem(key,JSON.stringify(p));
   return result;
 }
 const requirePhase=(v,id,phase)=>{if(v.stage?.id!==id||v.phase!==phase)throw Error('章節或段落已改變，請重新開啟續篇。');};
 function intro(id){update('intro',(q,v,p)=>{requirePhase(v,id,'intro');q.opened[id]=true;
   const phase=({'9-2':'guanJourney','11-2':'changbanRescue'})[id];
   if(phase)window.SwallowStoryRoster?.transition(p,phase);
 });}
 function choose(id,option){return update('choice',(q,v)=>{requirePhase(v,id,'choice');const c=v.stage.choices.find(a=>a.id===option);if(!c)throw Error('未知抉擇。');q.choices[id]=option;return c.id;});}
 function pending(id,runId){const v=view();return v.stage?.id===id&&v.phase==='battle'&&v.pending?.runId===runId;}
 function startBattle(id){return update('battle',(q,v)=>{requirePhase(v,id,'battle');if(v.pending)throw Error('已有戰鬥紀錄，請先回到戰場。');const runId=crypto.randomUUID();q.pending={id,runId};return runId;});}
 function cancelStart(id,runId){if(!pending(id,runId))return false;return update('cancel',q=>{delete q.pending;return true;});}
 function resolve(id,runId,outcome,coins){
   if(!['victory','defeat','retreat'].includes(outcome))return false;
   const p=profile(),q=p.storyEvents?.shuContinuation;
   if(q?.last?.runId===runId&&q.last.id===id&&q.last.outcome===outcome)return true;
   if(!pending(id,runId))return false;
   return update('resolve',(q,v,p)=>{if(outcome==='victory')q.victories[id]=runId;q.last={id,runId,outcome};delete q.pending;
    p.rewards??={};p.rewards.wallet??={coins:0,diamonds:0};p.rewards.wallet.coins=coins;
    return true;
   });
 }
 function outro(id){return update('outro',(q,v,p)=>{requirePhase(v,id,'outro');q.done[id]=true;const chosen=v.stage.choices?.find(c=>c.id===q.choices[id]);for(const [k,value]of Object.entries(chosen?.set||{}))if(allowedFlags.has(k)&&typeof value==='string')q.flags[k]=value;for(const [source,row] of Object.entries(v.stage.outroSetByFlag||{})){const value=v.flags[source];if(!Object.hasOwn(row,value))continue;for(const [k,val] of Object.entries(row[value]))if(allowedFlags.has(k)&&typeof val==='string')q.flags[k]=val;}const recruits=(v.stage.recruit||[]).filter(name=>window.HERO_COMBAT_DATA?.[name]);if(recruits.length){p.unlocks??={};p.unlocks.story??={heroes:[],letters:[]};p.unlocks.story.heroes=[...new Set([...(p.unlocks.story.heroes||[]),...recruits])];}const phase=({'8-3':'separated','9-2':'reunion','11-2':'reunion','18-4':'postBaidi'})[id];if(phase)window.SwallowStoryRoster?.transition(p,phase);
 if(stages.at(-1)?.id===id)q.completed=true;return recruits;});}
 function outroLines(stage,flags){const selected=stage.choices?.find(c=>c.id===view().choices[stage.id]);return [...(selected?.reply||[]),...stage.outro,...Object.entries(stage.outroByFlag||{}).flatMap(([key,byValue])=>Object.hasOwn(byValue,flags[key])?byValue[flags[key]]:[])];}
 return {key,stages,chapters,view,intro,choose,pending,startBattle,cancelStart,resolve,outro,outroLines};
})();
