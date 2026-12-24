'use strict';
(()=>{
 const $=id=>document.getElementById(id),key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',D=HuarongClassicData,U=HuarongReliefUI,M=HuarongClassic;
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:{}}));
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:'赤壁水寨',active:null},save=()=>localStorage.setItem(city,JSON.stringify(state));
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn]of choices){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=text=>menu('提示',text,[['關閉',()=>{}]]);
 function go(scene){state.scene=scene;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){save();const s=state.scene==='赤壁水寨'?{image:'赤壁經典/戰後江岸-直版-v2.webp',points:[U.departurePoint()]}:U.scene(state.scene)||JianglingCouncilUI.scene(state.scene);if(!s){state.scene='赤壁水寨';return render();}$('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();for(const[label,x,y,fn]of s.points.filter(Boolean)){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;b.style.left=x+'%';b.style.top=y+'%';const t=document.createElement('span');t.textContent=label;b.append(t);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}$('status').textContent='民車：'+(U.completed()?'已通行':'尚待查明')+'；華容軍務 '+D.index(M.progress())+' / '+D.steps.length+(M.complete()?'，可自行赴江陵南渡':'');$('resume').hidden=!state.active;}
 const api={state,save,end,render,menu,notice,go,talk};U.install(api);JianglingCouncilUI.install(api);
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：已接正式第12章；這裡是獨立重測。':'走防：共用故事預演；正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else if(a.action){if(!U.finish(a.action))JianglingCouncilUI.finish(a.action);}else{end();render();}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 $('reset').onclick=()=>menu('重測華容道','只清除本款華容重測進度。',[['確認重測',()=>{ClassicTrialStorage.clear();location.reload();}],['取消',()=>{}]]);render();if(state.active)show();
})();
