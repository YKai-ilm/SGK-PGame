'use strict';
(()=>{
 const mission=window.SwallowShu,g=window.FiveVFiveGame;
 const $=id=>document.getElementById(id);
 let locked=false;
 function btn(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{if(locked)return;try{fn();}catch(e){$('status').textContent=e.message;}};return b;}
 function controls(...buttons){const spot=$('hotspot');spot.replaceChildren();const v=mission.view(),s=v.stage;if(s&&buttons.length&&$('dialogue').hidden&&['intro','battle','outro'].includes(v.phase)){
  const positions={intro:[38,53],battle:[62,31],outro:[50,68]},xy=s.point||positions[v.phase],b=buttons.shift();
  b.className='point';b.style.setProperty('--x',xy[0]+'%');b.style.setProperty('--y',xy[1]+'%');spot.append(b);
 }$('actions').replaceChildren(...buttons);}
 function setText(s){$('status').textContent=s;}
 function talk(lines,end){
  if(!lines.length){end();return;}
  let i=0;const box=$('dialogue');box.hidden=false;
  function line(){const [speaker,words]=lines[i];$('speaker').textContent=speaker;$('line').textContent=words;$('count').textContent=(i+1)+' / '+lines.length;controls(btn(i+1<lines.length?'下一句':'結束對話',()=>{if(++i<lines.length)line();else{box.hidden=true;end();}}),btn('暫收對話',render));}
  line();
 }
 function battle(stage){
   const active=g.read().battle;
   if(active){location.href='index.html?campaign=1';return;}
   const old=mission.view().pending;if(old?.id===stage.id)mission.cancelStart(old.id,old.runId);
   const runId=mission.startBattle(stage.id);
   try{g.beginShu(stage.id,runId);locked=true;location.href='index.html?campaign=1';}
   catch(e){mission.cancelStart(stage.id,runId);throw e;}
 }
 function render(){
   $('dialogue').hidden=true;setText('');
   const v=mission.view(),s=v.stage;const ready=v.start&&s;
   $('place').textContent=ready?s.place:'蜀國續篇';$('episode').textContent=ready?`第 ${s.chapter} 章・${s.chapterTitle}`:'蜀國征途';
   $('detail').textContent=ready?s.id+'　'+s.title:v.phase==='ending'?'蜀漢篇・終':'請完成接應先鋒';
   $('art').hidden=!ready||!s.art;
   if(ready&&s.art){$('art').src='shu-scenes/'+s.art+'.webp';$('art').alt=s.place+'場景';}
   $('progress').textContent=Object.keys(v.done).length+'／'+mission.stages.length+' 段';
   if(v.phase==='locked'){setText('聯軍營地的軍需吏完成傷兵交接與覆命後，才會開放續篇。');controls(btn('前往聯軍營地',()=>location.href='討董會盟.html?town='+encodeURIComponent('陳留')));return;}
   if(v.phase==='ending'){setText('蜀線已走到終章。已完成的段落與選擇都留在存檔。');controls(btn('返回主城',()=>location.href='主介面流程預覽.html'));return;}
   if(v.phase==='intro'){controls(btn(s.intro[0]?.[0]?'與'+s.intro[0][0]+'交談':'繼續劇情',()=>talk([...s.intro,...Object.entries(s.partyDialogue||{}).flatMap(([name,lines])=>g.read().party.some(u=>u.name===name&&u.hp>0)?lines:[])],()=>{mission.intro(s.id);render();})));return;}
   if(v.phase==='choice'){setText('先決定此段行動，再接續劇情。');controls(...s.choices.map(c=>btn(c.label,()=>{mission.choose(s.id,c.id);render();})));return;}
   if(v.phase==='battle'&&window.SceneTest?.active()){
     setText(s.battle.objective+' 此處是行旅手冊場景重測，不進正式戰鬥。');
     controls(btn('模擬戰鬥勝利',()=>{const run=mission.startBattle(s.id);mission.resolve(s.id,run,'victory',0);render();}),
       btn('模擬撤退',()=>{const run=mission.startBattle(s.id);mission.resolve(s.id,run,'retreat',0);render();setText('已模擬撤退。這場尚未完成，可以重試。');}));return;
   }
   if(v.phase==='battle'){setText(s.battle.objective+(v.last?.id===s.id&&v.last.outcome!=='victory'?' 上次未取勝，可整備後再戰。':''));controls(btn(g.read().battle?'返回戰場':'開始作戰',()=>battle(s)),btn('回主城整備',()=>location.href='主介面流程預覽.html'));return;}
   controls(btn(s.battle?'交接戰果':'接續劇情',()=>talk(mission.outroLines(s,v.flags),()=>{const names=mission.outro(s.id);if(names.length)window.SwallowCampaign?.syncParty();render();if(names.length)setText(names.join('、')+' 已解鎖，可在武將庫編入。');})));
 }
 $('art').onerror=()=>{$('art').hidden=true;};
 render();
})();
