'use strict';
(()=>{
 const storage=window.localStorage,ep=new URLSearchParams(location.search).get('episode')==='white'?'white':'flood',prefix='sgk-guide-jingzhou-'+window.GUIDE_EDITION+':'+ep+':';
 window.JingzhouTrialStorage={episode:ep,clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;
 window.HanshuiCampUI={completed:()=>true};window.SceneTest={active:()=>true};
 window.FiveVFiveGame={key:'sgk-swallow-party-v1'};
})();
