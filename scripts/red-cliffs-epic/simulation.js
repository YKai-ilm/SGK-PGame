'use strict';
(()=>{
 const $=id=>document.getElementById(id),key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',D=RedCliffsEpicData;
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({storyEvents:{redCliffsEpic:{version:1,receipts:[]},redCliffsEscort:{arrived:true}},rewards:{wallet:{coins:0}}}));
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:D.hall,active:null};
 const save=()=>localStorage.setItem(city,JSON.stringify(state));
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn,disabled]of choices){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=()=>{$('menu').close();if(label==='開始作戰')battle();else fn();};$('menuButtons').append(b);}$('menu').showModal();}
 const notice=s=>menu('提示',s,[['關閉',()=>{}]]);
 function battle(){
  const id=RedCliffsEscort.begin();
  menu('接應戰・結果模擬','正式版在此進入原生戰鬥；重測不發正式獎勵。',['victory','retreat','defeat'].map((outcome,i)=>[['模擬勝利','模擬撤退','模擬敗北'][i],()=>{
   if(!RedCliffsEscort.settle(id,outcome,0)||!RedCliffsEscort.land(id,outcome))throw Error('模擬回條不符');
   state.scene=outcome==='victory'?'赤壁水寨':'柴桑江營';end();render();
  }]));
 }
 function go(scene){state.scene=scene;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){
  save();let s=RedCliffsEscortUI.scene(state.scene);
  if(state.scene==='柴桑江營')s={image:'柴桑江營-v1.webp',points:[['議盟廳',42,40,()=>go(D.hall)],...(RedCliffsEpic.readyForBattle()?[['接應水寨',65,65,()=>go('赤壁水寨')]]:[])]};
  if(!s){state.scene=D.hall;s=RedCliffsEscortUI.scene(state.scene);save();}
  if(state.scene==='赤壁水寨'&&RedCliffsEscortUI.completed())s.points.push(['華容道',83,86,()=>{location.href='場景重測.html?scene=shu-12-3';}]);
  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();
  for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;b.style.left=x+'%';b.style.top=y+'%';const t=document.createElement('span');t.textContent=label;b.append(t);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}
  $('status').textContent='經典橋段 '+D.index(RedCliffsEpic.progress())+' / '+D.steps.length+'；接應戰：'+(RedCliffsEscortUI.completed()?'清點及回報完成':RedCliffsEscort.won()?'勝利，待清點回報':'尚未完成');
  $('resume').hidden=!state.active;
 }
 RedCliffsEscortUI.install({state,save,end,render,menu,notice,go,talk});
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：本段已接正式主線；這裡是獨立重測。':'走防：共用故事與場景預演；本款正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else{if(a.action)RedCliffsEscortUI.finish(a.action);else{end();render();}}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 $('reset').onclick=()=>menu('恢復初始','只清除這一款赤壁重測進度。',[['確認重測',()=>{RedCliffsTrialStorage.clear();location.reload();}],['取消',()=>{}]]);
 render();if(state.active)show();
})();
