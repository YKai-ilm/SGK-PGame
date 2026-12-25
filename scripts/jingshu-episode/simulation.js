'use strict';
(()=>{
 const $=id=>document.getElementById(id),D=JingShuClassicData,M=JingShuClassic,U=JingShuClassicUI,id=JingShuTrialStorage.episode,e=D.get(id),key=M.key,city=M.city;
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:{fuchengGarrison:{phase:'accepted'},machaoLetter:{arrived:true},jingShuClassics:{[id]:{required:true,receipts:[]}}},rewards:{wallet:{coins:0,diamonds:0}}}));
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:e.origin,active:null},save=()=>localStorage.setItem(city,JSON.stringify(state));
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn]of choices){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=text=>menu('提示',text,[['關閉',()=>{}]]),end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function go(n){if(n!==e.origin&&!e.scenes.some(s=>s.name===n))return notice('可循原劇情往返；本頁只重測'+e.title+'與後續交代。');state.scene=n;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){save();const s=U.scene(state.scene)||FuchengGarrisonUI.scene(state.scene)||MachaoLetterUI.scene(state.scene);if(!s)throw Error('重測場景未接入：'+state.scene);
 $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;const span=document.createElement('span');span.textContent=label;b.append(span);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}$('status').textContent=e.title+' '+M.index(id)+' / '+e.steps.length+(id==='nightduel'?'；馬超本人應允 '+(M.read().storyEvents.machaoLetter?.agreed?'已確認':'尚未確認'):'；交代完成後可接原葭萌援糧。');$('resume').hidden=!state.active;}
 const api={state,save,end,render,menu,notice,go,talk};FuchengGarrisonUI.install(api);MachaoLetterUI.install(api);U.install(api);
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：本段已接正式劇情；這裡獨立重測。':'走防：共用故事預演，正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else if(a.action){if(!U.finish(a.action)&&!FuchengGarrisonUI.finish(a.action)&&!MachaoLetterUI.finish(a.action))throw Error('未知對話');}else{end();render();}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;$('reset').onclick=()=>menu('恢復初始','只重置本段獨立重測。',[['確認重測',()=>{JingShuTrialStorage.clear();location.reload();}],['取消',()=>{}]]);render();if(state.active)show();
})();
