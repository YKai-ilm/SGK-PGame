'use strict';
window.OfficerBondUI=(()=>{
 const key=()=>window.SWALLOW_CAMPAIGN?'sgk-swallow-interface-preview-v1':'three-kingdoms-interface-preview-v1';
 const read=()=>JSON.parse(localStorage.getItem(key())||'{}');let active=false;
 function show(id){if(active)return;const name=EncounterRules.pending(read(),id)[0];if(!name)return;active=true;const d=document.createElement('dialog');d.id='officerBondDialog';d.style.cssText='max-width:340px;background:#f6f0dd;color:#294236;border:2px solid #a38e55;border-radius:12px;padding:20px;font:18px/1.7 serif';const title=document.createElement('h2'),line=document.createElement('p'),buttons=document.createElement('div');title.textContent=name;line.textContent='今日一戰，佩服將軍的本領。往後可願與我結交，一同效力？';buttons.style.cssText='display:flex;gap:16px;justify-content:space-between';d.append(title,line,buttons);d.addEventListener('cancel',e=>e.preventDefault());
 for(const [label,accept]of [['是，結交',true],['否，婉拒',false]]){const b=document.createElement('button');b.textContent=label;b.style.cssText='font:inherit;padding:6px 12px';b.onclick=()=>{try{const p=read(),s=window.SWALLOW_CAMPAIGN?FiveVFiveGame.read():null,owned=!!s&&(s.shop?.heroes?.includes(name)||s.party.some(u=>u.name===name)||!!s.reserves?.[name]),r=EncounterRules.resolve(p,id,name,accept,owned);localStorage.setItem(key(),JSON.stringify(p));window.SwallowCampaign?.syncParty();line.textContent=accept?(r.converted?'已持有'+name+'，重複武將卡轉為同名碎片 ×'+r.count+'。':'與'+name+'結交，取得武將卡！'):'你婉拒了'+name+'的邀請。';buttons.replaceChildren();const next=document.createElement('button');next.textContent='繼續';next.style.cssText=b.style.cssText;next.onclick=()=>{d.close();d.remove();active=false;show(id);resume();};buttons.append(next);}catch(e){line.textContent='尚未保存：'+e.message+'。請重試。';}};buttons.append(b);}document.body.append(d);d.showModal();
 }
 function resume(){if(active)return;const p=read(),id=Object.keys(p.officerEncounterReceipts||{}).find(id=>EncounterRules.pending(p,id).length);if(id)show(id);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',resume);else queueMicrotask(resume);
 return {show,resume};
})();
