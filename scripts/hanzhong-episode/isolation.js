'use strict';
(()=>{
 const storage=window.localStorage,param=new URLSearchParams(location.search).get('episode'),episode=['dingjun','hanshui'].includes(param)?param:'yangping',prefix='sgk-guide-hanzhong-'+window.GUIDE_EDITION+':'+episode+':';
 window.HanzhongTrialStorage={episode,clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;window.ChengduSealUI={completed:()=>true};
})();
