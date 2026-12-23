'use strict';
(()=>{
 const storage=window.localStorage,prefix='sgk-guide-empty-city-'+window.GUIDE_EDITION+':';
 window.ClassicTrialStorage={clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;
 window.SharedWallet={init:s=>{s.rewards??={};return s.rewards.wallet??={coins:0};}};
 window.FiveVFiveGame={read:()=>({})};window.QishanExpeditionUI={result:()=>({runId:'trial-qishan',accordRun:'trial-south',recruit:'姜維'})};
})();
