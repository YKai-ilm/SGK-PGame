'use strict';
(()=>{
 const edition=window.GUIDE_EDITION||'defense',config=GuideEditions[edition],base=new URL('./',location.href),file=decodeURIComponent(location.pathname.split('/').pop());
 window.GuideProduct={edition,config,base};
 const isPlan=s=>/規劃|待實裝|未接入|候選|備用|提案|待定|建議圖/.test(s||'');
 window.GuideSceneStatus=s=>{
  if(['陳留','討董會盟'].includes(s.group))return '已實裝';
  if(s.group==='保留備用')return '保留素材／未實裝';
  if(s.group==='共用室內')return '共用素材預覽／非獨立場景';
  if(isPlan(s.status))return '素材或規劃／未實裝';
  return '已實裝';
 };
 const ready=()=>{
  document.documentElement.dataset.guideEdition=edition;
  const banner=document.createElement('nav');banner.id='guideProductNav';banner.style.cssText='padding:12px 16px;background:#294739;color:#fff;display:flex;gap:16px;flex-wrap:wrap;position:relative;z-index:101';
  const title=document.createElement('strong');title.textContent=config.name+'・行旅手冊';banner.append(title);
  for(const [label,url]of [['手冊首頁','行旅手冊.html'],['場景圖鑑','劇情場景圖鑑.html'],['互動模擬','場景重測.html'],['返回本款遊戲','../主介面流程預覽.html']]){const a=document.createElement('a');a.textContent=label;a.href=new URL(url,base).href;a.style.color='#fff';banner.append(a);}document.body.prepend(banner);
  if(file==='行旅手冊.html'||file==='行旅手冊'){
   const select=()=>{const id=location.hash.slice(1),current=['scenes','heroes','items','growth','battle','archive'].includes(id)?id:'scenes';document.querySelectorAll('main>section[id]').forEach(s=>s.hidden=s.id!==current);document.querySelectorAll('main>nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+current?'page':'false'));};
   select();addEventListener('hashchange',select);
  }
  document.title=config.name+'｜'+document.title.replace(/三國行旅手冊|三國走圖塔防|三哥吞食/g,'');
  if(window.GUIDE_PAGE_STATUS){const note=document.createElement('p');note.id='guidePageStatus';note.textContent=GUIDE_PAGE_STATUS;note.style.cssText='padding:12px 20px;background:#f4e6c6';banner.after(note);}
  // 所有篇章連結限制在該產品已發行的攻略集合；不靠另一款手冊補頁。
  const allowed=new Set(window.GUIDE_PAGES||[]);
  const fix=()=>{for(const a of document.querySelectorAll('a[href]')){if(a.closest('#guideProductNav')||a.dataset.guideChecked)continue;a.dataset.guideChecked='1';const raw=a.getAttribute('href');if(raw?.startsWith('#')){const own=new URL(location.href);own.hash=raw;a.href=own.href;continue;}const u=new URL(a.href,location.href);if(u.origin!==location.origin||!u.pathname.endsWith('.html'))continue;const name=decodeURIComponent(u.pathname.split('/').pop());if(edition==='defense'&&name.startsWith('三哥吞食')){a.remove();continue;}if(allowed.has(name)){a.href=new URL(encodeURIComponent(name)+u.search+u.hash,base).href;}else{const span=document.createElement('span');span.textContent=a.textContent+'（本款攻略未開放）';span.className=a.className;span.style.opacity='.65';a.replaceWith(span);}}};fix();new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
 };
 document.addEventListener('DOMContentLoaded',ready);
 // Independent guide scope: no game download banner, and no game update locks.
 if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)){
  const worker=new URL('sw.js',base).href;let reloaded=false;
  const idle=()=>!document.querySelector('dialog[open],#dialogue:not([hidden]),#fade.busy');
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!reloaded&&navigator.serviceWorker.controller?.scriptURL===worker&&idle()){reloaded=true;location.reload();}});
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='CAN_UPDATE')e.source?.postMessage({type:'UPDATE_READY',nonce:e.data.nonce,ready:idle()});});
  navigator.serviceWorker.register(worker,{scope:base.href,updateViaCache:'none'}).catch(()=>{});
  let remoteVersion;setInterval(async()=>{if(document.hidden||!idle()||window.SceneTest?.active())return;try{const info=await(await fetch(new URL('version.json',base),{cache:'no-store'})).json();if(typeof info.version!=='string'||!info.version)return;if(remoteVersion&&remoteVersion!==info.version){remoteVersion=info.version;location.reload();return;}remoteVersion=info.version;}catch{}},15000);
 }
})();
