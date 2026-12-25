'use strict';
(()=>{
 const $=id=>document.getElementById(id),D=FivePassesData,M=FivePasses,U=FivePassesUI,key=M.key,city='sgk-swallow-xuzhou-story-v1';
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:{xuzhouSplit:{routed:true,fivePassesVersion:1}}}));
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:D.origin,active:null},save=()=>localStorage.setItem(city,JSON.stringify(state));
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn]of choices){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=text=>menu('提示',text,[['關閉',()=>{}]]);
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function go(n){state.scene=n;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){save();let s=U.scene(state.scene);if(state.scene===D.origin){s={image:'平原驛道-v1.webp',points:[]};const departure=U.departurePoint();if(departure)s.points.push(departure);if(M.readyForGucheng())s.points.push(['古城去向',64,21,()=>go('古城驛道')]);}if(state.scene==='古城驛道')s={image:'古城驛道-v1.webp',points:[['離開',50,92,()=>go(D.origin)],['驛卒',17,54,()=>notice('接續原第9章古城驛道與三鼓；本次重測完成五關行跡。')]]};if(!s){state.scene=D.origin;return render();}
  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;const span=document.createElement('span');span.textContent=label;b.append(span);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}$('status').textContent='五關交代 '+D.index(M.progress())+' / '+D.steps.length+'；阻截已破 '+Object.keys(M.progress()?.wins||{}).length+' / 5';$('resume').hidden=!state.active;
 }
 function simulateBattle(){const run=M.begin();menu('模擬戰果','只供重測；正式版由玩家進行五對五戰鬥，不會由這裡發獎。',['victory','defeat','retreat'].map((outcome,i)=>[['模擬勝利','模擬戰敗','模擬撤退'][i],()=>{M.settle(run,outcome,0);M.land(run,outcome);go(JSON.parse(localStorage.getItem(city)).scene);}]));}
 const api={state,save,end,render,menu,notice,go,talk,simulateBattle,shopTalk:(_id,_city,npc)=>talk([[npc,'本頁可核對店鋪位置及返回；購買請到本款非劇情城池試走或正式遊戲。']]),service:id=>notice(id==='客棧'?'正式五關客棧按本城價格住宿；此頁不扣款或恢復正式隊伍。':'正式編輯所可調整編制；此頁只檢查出入。')};U.install(api);
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：正式第8章至第9章承接；這裡是獨立重測。':'走防：共用故事預演，正式進度仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else if(a.action)U.finish(a.action);else{end();render();}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 $('reset').onclick=()=>menu('恢復初始','只重置本款五關重測資料。',[['確認重測',()=>{FivePassesTrialStorage.clear();location.reload();}],['取消',()=>{}]]);render();if(state.active)show();
})();
