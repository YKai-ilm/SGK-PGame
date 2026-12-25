'use strict';
(()=>{
 const storage=window.localStorage,ep=new URLSearchParams(location.search).get('episode')==='nightduel'?'nightduel':'jiejiang',prefix='sgk-guide-jingshu-'+window.GUIDE_EDITION+':'+ep+':';
 window.JingShuTrialStorage={episode:ep,clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;
 window.JiangkouAllianceUI={completed:()=>true};window.LuochengConferenceUI={completed:()=>true};
 window.FiveVFiveGame={key:'sgk-swallow-party-v1'};
})();
