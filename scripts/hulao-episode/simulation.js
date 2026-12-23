'use strict';
(()=>{
 const $=id=>document.getElementById(id),key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1',D=HulaoClassicData,camp='聯軍營地',front='虎牢關前陣';
 if(!localStorage.getItem(key)){
  localStorage.setItem(key,JSON.stringify({storyFaction:'蜀',storyEvents:{dongRelief:{completed:true},dongSishui:{reported:true}},rewards:{wallet:{coins:0}}}));
  localStorage.setItem('sgk-swallow-taoyuan-dialogue-v1',JSON.stringify({party:['關羽','張飛']}));
 }
 const state=JSON.parse(localStorage.getItem(city)||'null')||{scene:camp,active:null};
 const save=()=>localStorage.setItem(city,JSON.stringify(state));
 const end=()=>{state.active=null;save();$('dialogue').hidden=true;$('resume').hidden=true;$('hotspots').inert=false;};
 function menu(title,text,choices){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const[label,fn,disabled]of choices){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=()=>{$('menu').close();if(label==='開始作戰')begin();else fn();};$('menuButtons').append(b);}if(!$('menu').open)$('menu').showModal();}
 const notice=s=>menu('提示',s,[['關閉',()=>{}]]);
 function go(scene){state.scene=scene;end();render();}
 function talk(lines,action=null){state.active={lines,index:0,action};save();show();}
 function show(){const a=state.active;if(!a)return;$('dialogue').hidden=false;$('hotspots').inert=true;$('resume').hidden=true;$('speaker').textContent=a.lines[a.index][0];$('line').textContent=a.lines[a.index][1];$('lineCount').textContent=(a.index+1)+' / '+a.lines.length;}
 function battleMenu(){menu('戰鬥結果模擬','正式遊戲會進入原生五對五戰鬥。這裡只選結果測試接續，不發金幣、經驗或武將卡。',[['模擬勝利',()=>settle('victory')],['模擬敗退',()=>settle('defeat')],['模擬撤退',()=>settle('retreat')]]);}
 function begin(){DongHulao.begin();end();save();battleMenu();}
 function settle(outcome){const run=DongHulao.progress().pending?.runId;if(!DongHulao.settle(run,outcome,0))throw Error('重測戰鬥回條不符');go(front);}
 function render(){
  save();const p=DongHulao.progress();let s=state.scene===camp?{image:'討董聯軍營地-v1.webp',points:[['袁紹',53,30,()=>DongHulaoUI.yuan()],['離開',50,91,()=>menu('離開聯軍營地','沿原路往返關前。',[[...(DongHulaoUI.campOption()||['虎牢軍令尚未領取',()=>{},true])],['留下',()=>{}]])]]}:DongHulaoUI.scene(state.scene);
  if(!s){state.scene=camp;save();return render();}
  $('place').textContent=state.scene;$('backdrop').src=s.image;$('backdrop').alt=state.scene;$('hotspots').replaceChildren();
  for(const[label,x,y,fn]of s.points){const b=document.createElement('button');b.className='hotspot scene-sign '+(CharacterCardStyle.isHistorical(label)?'sign-story':SceneSign.isExit(label)?'sign-exit':'sign-common');b.dataset.name=label;b.style.left=x+'%';b.style.top=y+'%';const t=document.createElement('span');t.textContent=label;b.append(t);SceneSign.apply(b,label,x,y);b.onclick=fn;$('hotspots').append(b);}
  $('status').textContent=p.reported?'虎牢關內勘查、回營覆命完成':p.checked?'關內已勘查，尚待回營覆命':p.wonRun?'實戰已勝，確認戰況後入關勘查':'關前對陣 '+D.index(p)+' / '+D.steps(p).length+'；勝後還須入關交接';$('resume').hidden=!state.active;
 }
 DongHulaoUI.install({state,save,end,render,menu,notice,go,talk});
 $('edition').textContent=window.GUIDE_EDITION==='swallow'?'吞食：已接正式4-4；這裡是獨立重測。':'走防：共用故事預演；本款正式主線仍到4-2。';
 $('nextLine').onclick=()=>{const a=state.active;if(!a)return;if(a.index<a.lines.length-1){a.index++;save();show();}else{if(a.action)DongHulaoUI.finish(a.action);else{end();render();}}};
 $('closeTalk').onclick=()=>{$('dialogue').hidden=true;$('hotspots').inert=false;$('resume').hidden=false;};$('resume').onclick=show;
 $('reset').onclick=()=>menu('恢復初始','只清除本款虎牢重測進度。',[['確認重測',()=>{ClassicTrialStorage.clear();location.reload();}],['取消',()=>{}]]);
 render();if(state.active)show();if(DongHulao.progress().pending)battleMenu();
})();
