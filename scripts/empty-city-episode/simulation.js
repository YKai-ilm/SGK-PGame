'use strict';
(()=>{
 const $=id=>document.getElementById(id),key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',D=EmptyCityData,U=JietingPlansUI,M=EmptyCityEpisode;
 const order=new URLSearchParams(location.search).get('route')==='rescue'?'rescue':'supply';
 if(!localStorage.getItem(key)){const prior={runId:'trial-qishan',accordRun:'trial-south'},wonRun='trial-jieting';localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:{jietingPlans:{prior,ping:prior.runId,blessing:prior.runId,order,wonRun,last:{runId:wonRun,outcome:'victory',order},confirmed:{runId:wonRun,order},report:wonRun,emptyCityVersion:1}},rewards:{wallet:{coins:0}}}));}
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:'街亭石口',active:null},save=()=>localStorage.setItem(city,JSON.stringify(state));
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn]of choices){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=text=>menu('提示',text,[['關閉',()=>{}]]);
 function go(scene){if(scene==='陳倉城外'){notice('西城已交接，已驗證能接陳倉原流程。可回第20章攻略接續；本頁不開始正式戰鬥。');return;}state.scene=scene;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){save();const s=U.scene(state.scene);if(!s){state.scene='街亭石口';return render();}$('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;b.style.left=x+'%';b.style.top=y+'%';const t=document.createElement('span');t.textContent=label;b.append(t);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}$('status').textContent=(M.complete()?'西城已交接，可回街亭改道陳倉':'西城安排 '+D.index(M.progress())+' / '+D.steps.length)+'；街亭：'+(U.progress().order==='supply'?'井口與撤路已護住':'前哨已接回，水線仍不穩');$('resume').hidden=!state.active;}
 const api={state,save,end,render,menu,notice,go,talk,shopTalk:(id,_city,npc)=>menu(npc,id+'沿用正式城鎮的當期供貨。本頁只預演店面入口與返回，不交易、不扣正式金幣。',[['返回店面',()=>{}]]),service:id=>menu(id,id==='客棧'?'正式住宿依隊伍報價，恢復存活武將生命與隊伍計策；本頁不扣款。':'正式遊戲在此進入編輯隊伍與軍陣；本頁保留場景往返，不改正式編隊。',[['返回室內',()=>{}]])};U.install(api);ChencangReturnUI.install(api);
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：已接正式第20章；這裡是獨立重測。':'走防：共用故事預演；正式主線仍到4-2。';$('route').value=U.progress().order;
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else if(a.action)U.finish(a.action);else{end();render();}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 const reset=route=>menu('重測西城','只清除本款空城重測進度，重新選定街亭護路結果。',[['確認重測',()=>{ClassicTrialStorage.clear();location.search='?route='+route;}],['取消',()=>{$('route').value=U.progress().order;}]]);
 $('reset').onclick=()=>reset(U.progress().order);$('route').onchange=()=>reset($('route').value);render();if(state.active)show();
})();
