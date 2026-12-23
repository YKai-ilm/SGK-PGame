'use strict';
(()=>{
 const $=id=>document.getElementById(id),key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',D=YuanmenStoryData;
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({storyEvents:{xiaopeiStay:{phase:"briefed",yuanmenVersion:1,yuanmenReceipts:[]}},rewards:{wallet:{coins:0}}}));
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:'小沛館舍',active:null};
 const save=()=>localStorage.setItem(city,JSON.stringify(state));
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn,disabled]of choices){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}$('menu').showModal();}
 const notice=s=>menu('提示',s,[['關閉',()=>{}]]);
 function go(scene){if(scene==='內城'){notice('本次重測以小沛轅門為範圍。正式遊戲可由此驛路回徐州；此處保留在驛路，可原路回小沛接續。');return;}state.scene=scene;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){
  save();let s=XiaopeiStayUI.scene(state.scene);
  if(!s){state.scene="小沛館舍";s=XiaopeiStayUI.scene(state.scene);save();}

  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();
  for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;b.style.left=x+'%';b.style.top=y+'%';const t=document.createElement('span');t.textContent=label;b.append(t);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}
  const r=JSON.parse(localStorage.getItem(key)).storyEvents.xiaopeiStay;
  $('status').textContent='轅門議和 '+D.index(r)+' / '+D.steps.length+'；'+(XiaopeiStayUI.completed()?'回城交代及陳登來報已完成':'回城交代及陳登來報尚未完成');$('resume').hidden=!state.active;
 }
 XiaopeiStayUI.install({state,save,end,render,menu,notice,go,talk});
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：本段已接正式主線；這裡是獨立重測。':'走防：共用故事預演；本款正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else{if(a.action)XiaopeiStayUI.finish(a.action);else{end();render();}}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 $('reset').onclick=()=>menu('恢復初始','只清除這一款經典橋段重測進度。',[['確認重測',()=>{ClassicTrialStorage.clear();location.reload();}],['取消',()=>{}]]);
 render();if(state.active)show();
})();
