'use strict';
(()=>{
 const $=id=>document.getElementById(id),D=XinyeClassicData,M=XinyeClassic,U=XinyeClassicUI,key=M.key,city=M.city;
 if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:{xinyeRelief:{phase:'heard'},xinyeClassicRequired:true},rewards:{wallet:{coins:0,diamonds:0}}}));
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:D.road,active:null},save=()=>localStorage.setItem(city,JSON.stringify(state));
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn]of choices){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('menu').close();fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=text=>menu('提示',text,[['關閉',()=>{}]]);
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function go(n){if(n==='汝南營地')return notice('沿原路可回汝南；本頁從新野安民完成開始重測。');state.scene=n;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function render(){save();const s=U.scene(state.scene)||LongzhongVisitsUI.scene(state.scene)||XinyeRetreatUI.scene(state.scene)||XinyeReliefUI.scene(state.scene);if(!s){state.scene=D.road;return render();}
  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;const span=document.createElement('span');span.textContent=label;b.append(span);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}$('status').textContent=D.episodes.map(e=>e.title+' '+M.index(e.id)+' / '+e.steps.length).join('；')+'；三顧 '+(LongzhongVisitsUI.completed()?'已成':'未成')+'；南道 '+(XinyeRetreatUI.completed()?'已護送收隊':'未收隊');$('resume').hidden=!state.active;
 }
 function simulateBattle(){const bowang=state.scene===D.slope,model=bowang?M:XinyeRetreat,run=model.begin();menu('模擬戰果','這裡只測試劇情分支；正式遊戲需實際進行五對五戰鬥。',['victory','defeat','retreat'].map((outcome,i)=>[['模擬勝利','模擬戰敗','模擬撤退'][i],()=>{localStorage.setItem(M.party,JSON.stringify({battle:{kind:'story',outcome,...(bowang?{bowangClassic:{runId:run}}:{xinyeRetreat:{runId:run}})}}));if(!model.settle(run,outcome,0)||!model.land(run,outcome))throw Error('模擬結算不符');localStorage.removeItem(M.party);go(JSON.parse(localStorage.getItem(city)).scene);}]));}
 const api={state,save,end,render,menu,notice,go,talk,simulateBattle,shopTalk:(_id,_city,npc)=>talk([[npc,'本頁核對店面與往返。正式遊戲沿用本章供貨與價格；這裡不扣款、不改正式背包。']]),service:id=>notice(id==='客棧'?'正式住宿可恢復存活武將與計策值，本頁不扣正式金幣。':'正式編輯所可調整編制，本頁只檢查出入。')};
 XinyeReliefUI.install(api);LongzhongVisitsUI.install(api);XinyeRetreatUI.install(api);CityInteriorUI.install(api);U.install(api);
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：已接正式第10章；這裡是獨立重測。':'走防：共用故事預演，正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else if(a.action){if(!U.finish(a.action)&&!LongzhongVisitsUI.finish(a.action)&&!XinyeRetreatUI.finish(a.action)&&!XinyeReliefUI.finish(a.action))throw Error('未知對話');}else{end();render();}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 $('reset').onclick=()=>menu('恢復初始','只重置本款新野重測資料。',[['確認重測',()=>{XinyeTrialStorage.clear();location.reload();}],['取消',()=>{}]]);render();if(state.active)show();
})();
