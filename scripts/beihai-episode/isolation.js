'use strict';
(()=>{
 const storage=window.localStorage,prefix='sgk-guide-beihai-'+window.GUIDE_EDITION+':';
 window.BeihaiTrialStorage={clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;window.PingyuanUI={completed:()=>true};
})();
