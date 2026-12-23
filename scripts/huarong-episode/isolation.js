'use strict';
(()=>{
 const storage=window.localStorage,prefix='sgk-guide-huarong-'+window.GUIDE_EDITION+':';
 window.ClassicTrialStorage={clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;
 // The trial starts after the actual Red Cliffs battle and its shore tally.
 window.RedCliffsEscortUI={completed:()=>true};window.GuchengDrumsUI={completed:()=>true};
})();
