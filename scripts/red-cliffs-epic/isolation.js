'use strict';
(()=>{
 const storage=window.localStorage,prefix='sgk-guide-red-cliffs-'+window.GUIDE_EDITION+':';
 window.RedCliffsTrialStorage={clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;
 window.ChaisangCouncilUI={completed:()=>true};
 window.SharedWallet={init:s=>(s.rewards??={}).wallet??={coins:0}};
})();
