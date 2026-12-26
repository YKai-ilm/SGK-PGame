'use strict';
(()=>{
 const $=id=>document.getElementById(id),D=HanzhongClassicData,M=HanzhongClassic,U=HanzhongClassicUI,key=M.key,city=M.city,ep=HanzhongTrialStorage.episode;
 if(!localStorage.getItem(key)){
  const ev={},run='trial-prior';let scene='成都城郊';
  if(ep!=='yangping'){ev.yangpingFreight={arrived:true,heard:true,scouted:true,wonRun:run,last:{runId:run,outcome:'victory'},convoyChecked:true,lampChecked:true,closed:true};scene='漢中陽平谷口';}
  if(ep==='hanshui'){ev.dingjunOrders={arrived:true,observed:true,briefed:true,leftOrder:true,rightOrder:true,wonRun:run,last:{runId:run,outcome:'victory'},leftReport:run,rightReport:run,deathReport:run,closed:run,casualty:{name:'夏侯淵',status:'deadConfirmed',runId:run}};scene='定軍山麓';}
  localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:ev,rewards:{wallet:{coins:0,diamonds:0}}}));localStorage.setItem(city,JSON.stringify({scene,active:null}));
 }
 const state=JSON.parse(localStorage.getItem(city)),save=()=>localStorage.setItem(city,JSON.stringify(state));
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn]of choices){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=text=>menu('提示',text,[['關閉',()=>{}]]),end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function go(n){state.scene=n;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function battle(m,progressKey){menu('獨立模擬戰鬥','這裡只驗證勝退後的劇情銜接，不會寫入正式遊戲或給予獎勵。',[
  ...[['模擬勝利','victory'],['模擬撤退','retreat'],['模擬敗北','defeat']].map(([label,outcome])=>[label,()=>{const run=m.begin();localStorage.setItem('sgk-swallow-party-v1',JSON.stringify({battle:{kind:'story',[progressKey]:{runId:run},outcome}}));if(!m.settle(run,outcome,0)||!m.land(run,outcome))throw Error('重測戰果未接入');Object.assign(state,JSON.parse(localStorage.getItem(city)));end();render();}]),['稍作整備',()=>{}]
 ]);}
 const api={state,save,end,render,menu,notice,go,talk};
 window.XiangfanLettersUI={departurePoint:()=>HanshuiCampUI.completed()?['赴襄樊',68,22,()=>notice('漢水來信已完成，正式遊戲可接第17章；本頁重測到此。')]:null};
 for(const ui of [YangpingFreightUI,DingjunOrdersUI,HanshuiCampUI,U])ui.install(api);
 function render(){save();const s=U.scene(state.scene)||YangpingFreightUI.scene(state.scene)||DingjunOrdersUI.scene(state.scene)||HanshuiCampUI.scene(state.scene)||(state.scene==='成都城郊'?{image:'成都城郊-v1.webp',points:[YangpingFreightUI.departurePoint()]}:null);if(!s)throw Error('重測場景未接入：'+state.scene);
  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();
  for(const point of s.points.filter(Boolean)){const[label,x,y,fn]=point,b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;const span=document.createElement('span');span.textContent=SceneSign.label(label);b.append(span);SceneSign.apply(b,label,x,y);b.onclick=label==='迎敵'?()=>{const model=state.scene==='漢中陽平谷口'?YangpingFreight:state.scene==='定軍山麓'?DingjunOrders:HanshuiCamp;battle(model,model===YangpingFreight?'yangpingFreight':model===DingjunOrders?'dingjunOrders':'hanshuiCamp');}:fn;$('hotspots').append(b);}
  $('status').textContent='陽平覆命：'+(YangpingFreightUI.completed()?'完成':'未完')+'｜定軍山：'+M.index('dingjun')+'/'+D.get('dingjun').steps.length+'｜漢水：'+M.index('hanshui')+'/'+D.get('hanshui').steps.length;$('resume').hidden=!state.active;
 }
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：本章已接正式劇情；這裡獨立重測。':'走防：共用故事預演，正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else if(a.action){if(!U.finish(a.action)&&!YangpingFreightUI.finish(a.action)&&!DingjunOrdersUI.finish(a.action)&&!HanshuiCampUI.finish(a.action))throw Error('未知對話');}else{end();render();}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;$('reset').onclick=()=>menu('恢復初始','只重置本段獨立重測。',[['確認重測',()=>{HanzhongTrialStorage.clear();location.reload();}],['取消',()=>{}]]);render();if(state.active)show();
})();
