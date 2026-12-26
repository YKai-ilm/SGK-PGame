'use strict';
(()=>{
 const $=id=>document.getElementById(id),D=LateClassicData,M=LateClassic,U=LateClassicUI,T=LateTrialStorage,e=D.get(T.id),key=M.key,city=M.city;
 if(!localStorage.getItem(key)){const f=LateClassicFixture(e.id,T.branch);localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:f.events,rewards:{wallet:{coins:0,diamonds:0}},sentinel:'isolated'}));localStorage.setItem(city,JSON.stringify({scene:e.id==='southernAccord'?e.front:e.back,active:null}));}
 const state=JSON.parse(localStorage.getItem(city)),save=()=>localStorage.setItem(city,JSON.stringify(state));
 const uis=[YilingRetreatUI,BaidiTestamentUI,SouthernDecreesUI,LushuiTriageUI,OldPostParoleUI,NanzhongReunionUI,SouthernAccordUI,QishanExpeditionUI,JietingPlansUI,ChencangReturnUI,WuduRegistersUI,WuzhangHandoverUI];
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn]of choices){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=text=>menu('提示',text,[['關閉',()=>{}]]),end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function go(n){state.scene=n;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function battle(){const m=window[e.model];menu('獨立模擬戰鬥','只驗勝退後的銜接；正式遊戲必須取得實際戰果。本頁不發獎勵。',[...['victory','retreat','defeat'].map((outcome,i)=>[['模擬勝利','模擬撤退','模擬敗北'][i],()=>{const run=m.begin();localStorage.setItem('sgk-swallow-party-v1',JSON.stringify({battle:{kind:'story',[e.id]:{runId:run},outcome}}));if(!m.settle(run,outcome,0)||!m.land(run,outcome))throw Error('模擬戰果未接入');Object.assign(state,JSON.parse(localStorage.getItem(city)));end();render();}]),['稍作整備',()=>{}]]);}
 const api={state,save,end,render,menu,notice,go,talk};for(const ui of [...uis,U])ui.install(api);
 function entry(){if(M.available(e.id))return ['返回'+e.front,50,70,()=>go(e.entry&&!M.has(e.id,'departure')?e.entry:e.front)];if(e.id==='lushuiTriage')return LushuiTriageUI.officePoints(e.back).find(p=>p[0]==='赴瀘水');return window[e.ui].departurePoint();}
 const images={'閬中東征營':'閬中東征營-v1.webp','夷陵山林':'夷陵山林-v1.webp','成都尚書臺':'成都尚書臺-v1.webp','南中舊驛':'南中舊驛-v1.webp','南中山寨':'南中山寨-v1.webp','武都山道':'武都山道-v1.webp'};
 function render(){save();let s=U.scene(state.scene);
  if(!s){if(state.scene===e.back||state.scene===e.front&&!M.required(e.id)){s={image:images[state.scene]||e.scenes.find(s=>s.name===state.scene)?.image,points:[entry()].filter(Boolean)};}else s={image:images[state.scene]||e.scenes[0].image,points:[['返回本段',50,92,()=>go(M.required(e.id)?e.front:e.back)]]};}
  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();
  for(const[label,x,y,fn]of s.points.filter(Boolean)){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;const span=document.createElement('span');span.textContent=SceneSign.label(label);b.append(span);SceneSign.apply(b,label,x,y);b.onclick=M.nativeSlot(e.id,label)?.flag==='battle'?battle:fn;$('hotspots').append(b);}
  $('status').textContent=e.title+'｜補充 '+M.index(e.id)+' / '+e.steps.length+'｜本段'+(window[e.ui].completed()?'完成':'未完');$('resume').hidden=!state.active;
 }
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：已接正式主線，這裡使用獨立重測資料。':'走防：共用故事預演，正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else if(a.action){if(!U.finish(a.action)&&!uis.some(u=>u.finish(a.action)))throw Error('未知對話');}else{end();render();}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;$('reset').onclick=()=>menu('恢復初始','只重置此案例的獨立資料。',[['確認重測',()=>{T.clear();location.reload();}],['取消',()=>{}]]);render();if(state.active)show();
})();
