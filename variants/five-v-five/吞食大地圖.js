'use strict';
(()=>{
 const g=FiveVFiveGame,network=g.worldNetwork();
 // Road topology is static. Read the save once per UI refresh, not once per road.
 const neighbors=new Map();
 function addNeighbor(a,b){if(!neighbors.has(a))neighbors.set(a,new Set());neighbors.get(a).add(b);}
 for(const [a,b] of network.roads){addNeighbor(a,b);addNeighbor(b,a);}
 const current=()=>g.worldCurrent();
 function mapSnapshot(){
  const state=g.read(),here=g.worldCurrent(state),adjacent=neighbors.get(here);
  return {here,canWalk:name=>!state.journey&&!state.battle&&!!adjacent?.has(name),status:name=>name===here?'目前所在':adjacent?.has(name)?'相鄰可前往':'需沿道路移動'};
 }
 window.WorldTravel={enabled:()=>true,current,mapSnapshot,fareNetwork:()=>network,hasScene:name=>!!window.PeripheralTownData?.byId(name)||name==='陳留'&&!!JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.dongCoalition?.ordered||name==='下曲陽'&&!!JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang?.quyangOrdered||name==='廣宗'&&!!JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang?.ordered||name==='宛城'&&!!JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.wancheng?.shown||['桃源村','徐州'].includes(name)||name==='長社'&&!!JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.hanCampaign?.dispatched,cityBlocked:()=>false,canWalk:name=>mapSnapshot().canWalk(name),status:name=>mapSnapshot().status(name),back:()=>SwallowField.arrive(),travel:name=>{g.beginWorldMove(name);update();}};
 let panel,label,cancel,finishing=false;
 function update(){const s=g.read();if(s.battle){location.replace('index.html?campaign=1');return;}if(!panel)return;const j=s.journey;panel.hidden=!j;if(!j)return;const seconds=Math.max(0,Math.ceil((j.endsAt-Date.now())/1000));label.textContent=j.from+' → '+j.to+'｜剩餘 '+seconds+' 秒'+(j.shrink?' · 縮地生效':'')+(j.smoke?' · 煙遁生效':'');cancel.disabled=seconds===0;if(!seconds&&!finishing){finishing=true;try{g.finishWorldMove();if(g.read().battle)location.replace('index.html?campaign=1');else location.reload();}catch(e){finishing=false;label.textContent=e.message;}}}
 document.addEventListener('DOMContentLoaded',()=>{panel=document.createElement('section');panel.style.cssText='padding:12px;background:#e9edd9;color:#294236';label=document.createElement('p');label.setAttribute('role','status');cancel=document.createElement('button');cancel.textContent='取消行程';cancel.onclick=()=>{try{g.cancelWorldMove();location.reload();}catch(e){label.textContent=e.message;}};panel.append(label,cancel);document.querySelector('.location').before(panel);const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;padding:12px';for(const [name,fn]of [['返回主城',()=>location.href='主介面流程預覽.html']]){const button=document.createElement('button');button.textContent=name;button.onclick=fn;actions.append(button);}SwallowField.mountActions(actions);document.getElementById('returnTown').after(actions);update();setInterval(update,500);});
})();
