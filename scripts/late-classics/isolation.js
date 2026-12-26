'use strict';
(()=>{
 const storage=window.localStorage,q=new URLSearchParams(location.search),D=LateClassicData,id=D.get(q.get('episode'))?.id||D.episodes[0].id,branch=['rescue','captives','loss'].includes(q.get('branch'))?q.get('branch'):'rescue',prefix='sgk-guide-late-classics-'+window.GUIDE_EDITION+':'+id+':'+branch+':';
 window.LateTrialStorage={id,branch,clear:()=>{for(let i=storage.length-1;i>=0;i--){const k=storage.key(i);if(k.startsWith(prefix))storage.removeItem(k);}}};
 Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.getItem(prefix+k),setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k)}});
 window.SWALLOW_CAMPAIGN=true;
 const read=()=>JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents||{};
 // Only the already-completed chapter-17/18-2 boundary is supplied by this isolated replay.
 window.MaichengRoutesUI={result:()=>read().maichengRoutes?.closed};
 window.LangzhongWatchUI={result:()=>read().langzhongWatch?.result};
})();
