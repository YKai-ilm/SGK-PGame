'use strict';
(()=>{
 if(new URLSearchParams(location.search).get('storyTeam')!=='1')return;
 const swallow=window.SWALLOW_CAMPAIGN===true,key=swallow?'sgk-swallow-story-return':'three-kingdoms-story-return',back=sessionStorage.getItem(key),id=back?.match(/^周邊城池\.html\?city=([a-z]+)$/)?.[1],d=window.PeripheralTownData?.byId(id);
 if(!d)return;const p=JSON.parse(localStorage.getItem((swallow?'sgk-swallow-':'three-kingdoms-')+'interface-preview-v1')||'{}');
 if(p.peripheralTown?.cityId!==id||p.peripheralTown.room!=='編輯所')return;
 const link=document.createElement('a');link.href=back;link.textContent='返回'+d.name+'編輯所';link.id='peripheralReturn';link.style.cssText='display:block;padding:14px;color:inherit;background:#f3eddc;text-align:center';document.body.prepend(link);
})();
