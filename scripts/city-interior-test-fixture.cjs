'use strict';
// Reuse the synthetic, previously checked chapter 18 fixture; no player save is read.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
module.exports=async function fixture(){
 const source=fs.readFileSync(require.resolve('./test-swallow-baidi-testament-browser.cjs'),'utf8');
 const start=source.indexOf(' const coal='),end=source.indexOf(' const goForest=');assert(start>0&&end>start);
 const saves={},scope={offline:false,branch:'rescue',localStorage:{setItem:(k,v)=>saves[k]=v,getItem:k=>saves[k]||null},
  main:'sgk-swallow-interface-preview-v1',city:'sgk-swallow-xuzhou-story-v1',party:'sgk-swallow-party-v1',peach:'sgk-swallow-taoyuan-dialogue-v1',defense:'three-kingdoms-interface-preview-v1'};
 scope.page={evaluate:async(fn,arg)=>fn(arg)};vm.createContext(scope);
 await vm.runInContext('(async()=>{'+source.slice(start,end)+`\nawait seed({scene:'許昌城內',storyEvents:{...old,xiangfanLetters:xiangfan,jiangkouRollCall:liaison,maichengRoutes:route,chengduAccession:ceremony,langzhongWatch:watch,yilingRetreat:yiling,baidiTestament:{caseRun:runId,yilingRun,branch}}});})()`,scope);
 return saves;
};
