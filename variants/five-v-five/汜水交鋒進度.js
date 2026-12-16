'use strict';
window.DongSishui=(()=>{
 const key='sgk-swallow-interface-preview-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.dongSishui||{};
 const eligible=(s=read())=>window.SWALLOW_CAMPAIGN===true&&s.storyEvents?.dongRelief?.completed===true&&(!s.storyFaction||s.storyFaction==='蜀');
 function write(s){localStorage.setItem(key,JSON.stringify(s));}
 function change(fn){
  const s=read();if(!eligible(s))return false;
  const p=s.storyEvents.dongSishui??={};
  const result=fn(s,p);if(result!==false)write(s);return result;
 }
 function advance(flag){return change((s,p)=>{
  const gates={ordered:true,briefed:p.ordered===true,challenged:p.briefed===true,checked:typeof p.wonRun==='string',reported:p.checked===true};
  if(!Object.hasOwn(gates,flag)||!gates[flag]||p[flag])return false;
  p[flag]=true;return true;
 });}
 function matches(runId){
  const s=read(),p=s.storyEvents?.dongSishui;
  return !!(eligible(s)&&typeof runId==='string'&&runId&&p?.ordered&&p.briefed&&p.challenged&&!p.wonRun&&p.pending?.runId===runId);
 }
 function begin(){
  const result=change((s,p)=>{
   if(!p.ordered||!p.briefed||!p.challenged||p.wonRun)throw Error('請先向關前軍吏問訊並完成交鋒對話。');
   p.pending??={runId:crypto.randomUUID()};return p.pending.runId;
  });
  if(!result)throw Error('須先完成接應先鋒覆命。');return result;
 }
 function cancel(runId){return change((s,p)=>{if(!runId||p.pending?.runId!==runId||p.wonRun)return false;delete p.pending;return true;});}
 function settle(runId,outcome,coins){
  if(!runId||!['victory','defeat','retreat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const saved=read(),old=saved.storyEvents?.dongSishui;
  if(!eligible(saved))return false;
  if(!old?.pending&&old?.last?.runId===runId)return old.last.outcome===outcome;
  return change((s,p)=>{
   if(!matches(runId))return false;
   if(outcome==='victory')p.wonRun=runId;
   p.last={runId,outcome};delete p.pending;
   SharedWallet.init(s).coins=coins;return true;
  });
 }
 return {key,progress,eligible,advance,matches,begin,cancel,settle};
})();
