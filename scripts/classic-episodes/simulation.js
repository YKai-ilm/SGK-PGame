'use strict';
(()=>{
 const $=id=>document.getElementById(id),key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',D=ChangbanStandData;
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({storyEvents:{},rewards:{wallet:{coins:0}}}));
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:'坡下後隊',active:null};
 const save=()=>localStorage.setItem(city,JSON.stringify(state));
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn,disabled]of choices){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}$('menu').showModal();}
 const notice=s=>menu('提示',s,[['關閉',()=>{}]]);
 function go(scene){state.scene=scene;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){
  save();let s=ChangbanRollCallUI.scene(state.scene);
  if(!s){state.scene='坡下後隊';s={image:'坡下後隊接應處-v1.webp',points:[ChangbanRollCallUI.departurePoint()]};save();}
  if(state.scene==='長坂橋頭'&&ChangbanRollCallUI.completed())s.points.push(['赴柴桑',69,66,()=>menu('沿江赴柴桑','橋頭口信已記下。下一段沿江赴柴桑江營，再進議盟廳。',[['前往赤壁重測',()=>{location.href='赤壁經典互動模擬.html';}],['暫留橋頭',()=>{}]])]);
  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();
  for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;b.style.left=x+'%';b.style.top=y+'%';const t=document.createElement('span');t.textContent=label;b.append(t);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}
  const r=JSON.parse(localStorage.getItem(key)).storyEvents.changbanRollCall;
  $('status').textContent='長坂斷後 '+D.index(r)+' / '+D.steps.length+'；'+(ChangbanRollCallUI.completed()?'點名與口信已完成':'點名與口信尚未完成');$('resume').hidden=!state.active;
 }
 ChangbanRollCallUI.install({state,save,end,render,menu,notice,go,talk});
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：本段已接正式主線；這裡是獨立重測。':'走防：共用故事預演；本款正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else{if(a.action)ChangbanRollCallUI.finish(a.action);else{end();render();}}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 $('reset').onclick=()=>menu('恢復初始','只清除這一款經典橋段重測進度。',[['確認重測',()=>{ClassicTrialStorage.clear();location.reload();}],['取消',()=>{}]]);
 render();if(state.active)show();
})();
