'use strict';
window.ReleaseCaptiveUI=(()=>{
 let api;
 const pending=()=>ThreeZhangQuest.progress().releasePending;
 const action=hero=>'three:release:'+hero;
 function resume(){
  const p=pending();if(!p||!['張梁','張寶'].includes(p.hero))return false;
  if(api.state.active?.action===action(p.hero))return false;
  if(p.phase==='dialogue'){dialogue(p.hero);return true;}
  if(document.getElementById('releaseCaptiveArt'))return true;
  api.end();api.setBusy(true);
  const d=document.createElement('dialog');d.id='releaseCaptiveArt';d.setAttribute('aria-label','釋放'+p.hero+'・鬆綁插畫');d.style.cssText='padding:0;border:1px solid #7b6a4c;background:#171812;width:min(94vw,450px);max-width:94vw;max-height:94dvh;overflow:hidden';
  const img=document.createElement('img');img.src='黃巾將領鬆綁插畫-v1.png';img.alt='漢軍替'+p.hero+'鬆綁，劉備示意放行';img.style.cssText='display:block;width:100%;height:78dvh;object-fit:contain';
  const b=document.createElement('button');b.textContent='繼續';b.style.cssText='display:block;margin:8px auto;min-height:42px;width:70%';
  b.onclick=()=>{try{if(!ThreeZhangQuest.releaseDialogue(p.hero))return;d.close();d.remove();api.setBusy(false);dialogue(p.hero);}catch(e){api.notice('進度尚未保存，請重試。');}};
  d.oncancel=e=>e.preventDefault();d.append(img,b);document.body.append(d);d.showModal();b.focus();return true;
 }
 function dialogue(hero){api.talk([['劉備','替他鬆綁，放他離去。往後莫再使百姓受苦。'],[hero,hero==='張梁'?'……今日之事，我記下了。':'今日放我離去，這份情我記下了。'],['軍士','繩索已解，放行！']],action(hero));}
 function finish(value){if(!value?.startsWith('three:release:'))return false;const hero=value.slice('three:release:'.length);if(!['張梁','張寶'].includes(hero))return false;const p=pending();if(p&&!ThreeZhangQuest.releaseDone(hero))throw Error('釋放對話紀錄不符');api.end();api.render();window.SwallowCampaign?.syncParty();api.notice(hero==='張梁'?'收復廣宗：金幣＋500、張梁武將卡。':'收復下曲陽：金幣＋600、張寶武將卡。城門已開，可進城整備；接著回廣宗軍前向皇甫嵩覆命。');return true;}
 return {install:c=>api=c,resume,finish,pending:()=>!!pending()&&api.state.active?.action!==action(pending().hero)};
})();
