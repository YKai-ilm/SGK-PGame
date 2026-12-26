'use strict';
(()=>{const g=FiveVFiveGame,$=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let page=window.SwallowRoster?.canEdit()?'armory':'home';
 let homeFlagObserver;
 function continuationScene(s){
  if(s.battle||s.journey)return null;
  try{const c=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}'),ep=window.JingzhouClassicData?.episodes.find(e=>(e.origin===c.scene||e.scenes.some(d=>d.name===c.scene))&&window.JingzhouClassic?.available(e.id)&&JingzhouClassic.index(e.id)>0);if(ep)return ep.scenes.find(d=>d.name===c.scene)||{name:ep.origin,image:ep.originImage};}catch{}
  try{const c=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}'),late=window.LateClassicData?.episodes.find(e=>e.scenes.some(d=>d.name===c.scene)&&window.LateClassic?.required(e.id)&&LateClassic.read().storyEvents?.[e.id]);if(late)return late.scenes.find(d=>d.name===c.scene);const hz=window.HanzhongClassicData?.episodes.find(e=>e.scenes.some(d=>d.name===c.scene)&&window.HanzhongClassic?.required(e.id)&&HanzhongClassic.read().storyEvents?.[e.progressKey]?.arrived);if(hz)return hz.scenes.find(d=>d.name===c.scene);const ep=window.JingShuClassicData?.episodes.find(e=>(e.origin===c.scene||(e.scenes.some(d=>d.name===c.scene)&&(!['葭萌關關內','葭萌關守備署'].includes(c.scene)||c.jingShuPassContext==='nightduel')))&&window.JingShuClassic?.available(e.id)&&JingShuClassic.index(e.id)>0);if(ep)return ep.scenes.find(d=>d.name===c.scene)||{name:ep.origin,image:ep.originImage};}catch{}
  try{const c=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}'),d=window.GanluClassicData?.scenes.find(v=>v.name===c.scene);if(d&&window.GanluClassicUI?.ownsScene(c.scene))return d;if(c.scene===window.GanluClassicData?.pavilion&&window.GanluClassic?.has('invite'))return {name:c.scene,image:'江口迎使亭-v1.webp'};}catch{}
  try{const c=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}'),d=window.XinyeClassicData?.scenes.find(v=>v.name===c.scene);if(d&&window.XinyeClassicUI?.ownsScene(c.scene))return d;}catch{}
  try{const e=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents,c=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}'),d=window.FivePassesData,n=d?.scenes.find(v=>v.name===c.scene),p=e?.fivePasses;if(n&&e?.xuzhouSplit?.routed&&p&&(!n.requires||p.receipts?.slice(0,d.index(p)).includes(n.requires)))return n;}catch{}
  try{const m=window.UnificationStory,p=JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.unification,c=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}');const scene=m?.scenes.find(v=>v.name===c.scene);return scene&&m.available(p,scene)?scene:null;}catch{return null;}
 }
 function fitHomeFlag(hero){
  homeFlagObserver?.disconnect();
  if(!hero)return;
  const flag=hero.querySelector('.flag');
  // 與走防相同：旗桿底端跟隨底圖屋脊 (1200,548)，不可使用固定百分比。
  const fit=()=>{const w=hero.clientWidth,h=hero.clientHeight,scale=Math.max(w/1536,h/1024);flag.style.left=((w-1536*scale)/2+1200*scale)+'px';flag.style.bottom=((1024-548)*scale)+'px';flag.style.transform='scale('+scale+')';};
  fit();homeFlagObserver=new ResizeObserver(fit);homeFlagObserver.observe(hero);
 }
 let achievementTab='list';
 const ready=row=>!row.claimed&&row.value>=row.goal;
 const rank=row=>row.claimed?2:ready(row)?0:1;
 const rewardLabels=[['coins','金幣','+'],['diamonds','鑽石','+'],['playerFragments','玩家碎片','+'],['chestCount','二級寶箱','×'],['attributeCardLow','自由屬性卡（低）','×'],['attributeCard','自由屬性分配卡','×']];
 function rewardDescription(row){
  return [...rewardLabels.map(([key,label,sign])=>row[key]?label+' '+sign+row[key]:''),(row.letterCount||row.letters?.length)?'字卡 ×'+(row.letterCount||row.letters.length):''].filter(Boolean).join(' · ');
 }
 function renderAchievements(state){
  const content=$('content'),p=SwallowCampaign.achievementProfile(state),rows=ProgressRewards.rows(p).filter(row=>row.kind==='achievement'),pending=rows.filter(ready);
  const achievementKeys=new Set(rows.flatMap(row=>[row.key,row.rewardKey,row.chestRewardKey,row.key.replace(/:diamonds-v1$/,'')]).filter(Boolean));
  const history=(p.rewards?.history||[]).filter(record=>record.mode==='story'&&achievementKeys.has(record.key));
  const total=Object.fromEntries(rewardLabels.map(([key])=>[key,pending.reduce((sum,row)=>sum+(row[key]||0),0)]));
  const list=achievementTab==='list';
  content.innerHTML='<div class="rewards-heading"><div class="row"><h2>劇情成就</h2><button type="button" data-page="home">返回主城</button></div><p class="notice">只顯示三哥吞食的成就與領獎紀錄。</p><div class="subtabs reward-tabs" role="group" aria-label="成就頁面"><button type="button" data-achievement-tab="list" aria-pressed="'+list+'" class="'+(list?'active':'')+'">成就'+(pending.length?' · '+pending.length:'')+'</button><button type="button" data-achievement-tab="history" aria-pressed="'+!list+'" class="'+(!list?'active':'')+'">領取紀錄</button></div>'+(list?'<section class="panel"><b>劇情 · '+pending.length+' 項可領</b><p>'+esc(rewardDescription(total)||'目前無可領獎勵。')+'</p></section>':'')+'<p id="achievementNotice" role="status" tabindex="-1" hidden></p></div><div class="rewards-scroll" tabindex="0" role="region" aria-label="'+(list?'成就內容':'領取紀錄')+'"></div>';
  const scroll=content.querySelector('.rewards-scroll');
  content.querySelectorAll('[data-achievement-tab]').forEach(button=>button.onclick=()=>{achievementTab=button.dataset.achievementTab;renderAchievements();content.querySelector('[data-achievement-tab="'+achievementTab+'"]').focus();});
  if(!list){
   scroll.innerHTML='<h3>領取紀錄</h3>'+(history.length?history.map(record=>'<div class="panel">'+esc(record.name)+' · 劇情<br>'+esc(rewardDescription(record)||'舊版成就紀錄')+'<br><small>'+esc(record.at?new Date(record.at).toLocaleString('zh-TW'):'')+'</small></div>').join(''):'<p>尚無領取紀錄。</p>');
   return;
  }
  if(!rows.length)scroll.innerHTML='<p>尚無成就。</p>';
  if(p.storyEvents?.huatuoMedicine?.started)scroll.insertAdjacentHTML('beforeend','<section class="panel" data-quest="huatuoMedicine"><h3>華陀製藥</h3><p>支線任務・進行中</p><p>在水火融洞採得奇異花草，先妥善保留，日後尋華陀辨識。已收集 '+(p.storyEvents.huatuoMedicine.herbs?.length||0)+'/3 種。</p></section>');
  if(p.storyEvents?.goldenRatIdentity?.started)scroll.insertAdjacentHTML('beforeend','<section class="panel" data-quest="goldenRatIdentity"><h3>黃金鼠身份</h3><p>'+(p.storyEvents?.wancheng?.goldenRatFollowing?'支線任務・已完成，噬金鼠跟隨中':'支線任務・進行中')+'</p><p>'+(p.storyEvents?.wancheng?.goldenRatFollowing?'噬金鼠被隊伍攜帶的玄武岩與赤金礦吸引，已跟隨隊伍。':p.storyEvents?.wancheng?.basaltIdentified?'陳太爺認出黑礦為玄武岩，並提到噬金鼠喜食礦石。帶著玄武岩與赤金礦回地下溪谷找老鼠。':p.storyEvents?.wancheng?.blackOreElderHint?'年輕礦工也不認得這種礦石；完成石乳交付後，再問熟悉礦區的陳太爺。':p.storyEvents?.wancheng?.loot?.deepBlackOre?'已從地下層礦場再取得一顆黑色礦石，硬度非常高。回去問問年輕礦工。':'地下溪谷出現一隻金色、胖嘟嘟的老鼠，在牠身邊發現了黑色礦石。牠究竟是誰家的寵物鼠？')+'</p>'+'</section>');
  for(const row of rows.sort((a,b)=>rank(a)-rank(b))){
   const panel=document.createElement('section'),value=Math.min(row.value,row.goal);panel.className='panel';
   panel.innerHTML='<div class="row"><h3>'+esc(row.name)+'</h3><span>'+value+'／'+row.goal+'</span></div><p>'+esc(row.desc)+'</p><progress aria-label="'+esc(row.name)+'進度" max="'+row.goal+'" value="'+value+'"></progress><p>獎勵：'+esc(rewardDescription(row))+'</p>';
   const button=document.createElement('button');button.type='button';button.className='confirm';button.disabled=!ready(row);button.textContent=row.claimed?'已領取':ready(row)?'領取獎勵':'未達成';
   button.onclick=()=>{
    let message;const position=scroll.scrollTop;
    try{const result=SwallowCampaign.claimAchievement(row.id);message=result?'已領取：'+result.name:'目前無可領獎勵。';draw();$('content').querySelector('.rewards-scroll').scrollTop=position;}
    catch(e){message=e.message;}
    const status=$('achievementNotice');status.hidden=false;status.textContent=message;status.focus({preventScroll:true});
   };
   panel.append(button);scroll.append(panel);
  }
 }
 function draw(){$('content').classList.toggle('rewards-content',page==='achievements');homeFlagObserver?.disconnect();const s=SwallowCampaign.syncParty(),story=page==='journey'?SwallowCampaign.story():null;$('coins').textContent=s.coins;$('diamonds').textContent=s.diamonds||0;$('partyCount').textContent=s.party.length+' / 5';document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 if(page==='home')$('content').innerHTML='<div class="home-grid"><section class="hero"><span class="eyebrow">蜀國序章</span><h2>桃園起兵<br>同心護民</h2><p>從桃源村出發，結識同伴，列陣迎敵。</p><div class="flag"><span>蜀</span></div><small>三哥吞食・五將指令戰鬥</small></section><div class="home-right"><button class="primary" data-page="journey"><strong>劇情出征</strong><small>開始或繼續桃園起兵</small></button><section class="panel"><div class="row"><h3>目前隊伍</h3><button id="fieldStrategyButton">行旅計策</button><button data-page="armory">整備</button></div><p>'+s.party.map(u=>esc(u.name)).join('、')+'</p><p>'+esc(g.formations[s.formation].name)+' · '+s.party.length+'／5 名</p></section><div class="two"><button data-page="library"><strong>武將庫</strong><small>五陣營・特殊武將</small></button><button data-page="bag"><strong>背包</strong><small>整理道具與旅途所得</small></button></div></div></div>';
 const needsJourney=page==='home'||page==='journey',continuation=needsJourney?continuationScene(s):null,north=needsJourney&&!continuation&&!s.battle&&!s.journey&&window.WhiteHorseUI?.shouldResume();
 if(continuation&&page==='home')$('content').querySelector('[data-page="journey"] small').textContent='接續 '+continuation.name;
 if(page==='journey'&&continuation)$('content').innerHTML='<span class="eyebrow">劇情出征</span><h2>蜀 · '+esc(continuation.name)+'</h2><section class="panel"><p>回到上次離開的場景，接續已保存的軍務與城內行旅。</p><button class="primary" id="depart">繼續目前旅程</button></section>';
 if(page==='journey'&&north){
  const scene=JSON.parse(localStorage.getItem('sgk-swallow-xuzhou-story-v1')||'{}').scene,pingyuan=window.PingyuanUI?.ownsScene(scene);
  $('content').innerHTML='<span class="eyebrow">劇情出征</span><h2>蜀 · '+(pingyuan?'平原話別':'白馬軍書')+'</h2><section class="panel"><p>回到上次離開的地方。</p><button class="primary" id="depart">'+(pingyuan?'繼續平原行旅':'繼續北平行旅')+'</button></section>';
 }
 if(page==='journey'&&!north&&!continuation)$('content').innerHTML='<span class="eyebrow">劇情出征</span><h2>選擇一段征途</h2><div class="journey-grid"><button><strong>蜀</strong><small>桃園起兵 · 已開放</small></button>'+['魏','吳','群雄','東漢'].map(n=>'<button disabled><strong>'+n+'</strong><small>後續開放</small></button>').join('')+'</div><section class="panel"><h3>蜀 · 桃園起兵</h3><p>從劉備家出發，探訪桃源村、村東與村西，結識關羽、張飛，一同護衛鄉里。</p><button class="primary" id="depart">'+(story?'繼續桃園起兵':'進入桃園起兵')+'</button><p class="small">進度自動保存，再次進入接續上次旅程。</p></section>';
 if(page==='achievements')renderAchievements(s);
 if(page==='shop')SwallowShop.render($('content'),draw,s);
 if(page==='library')SwallowMenus.library($('content'),s);
 if(page==='bag')SwallowMenus.bag($('content'),s);
 if(page==='armory')SwallowMenus.armory($('content'),s);
 if(window.SwallowRoster?.canEdit()){$('nav').hidden=true;document.querySelectorAll('.modebar button').forEach(b=>b.disabled=true);document.getElementById('returnOffice')?.remove();const a=document.createElement('a');a.id='returnOffice';a.textContent='返回編輯所';const back=sessionStorage.getItem('sgk-swallow-story-return');a.href=['徐州劇情.html','漢軍會師.html','討董會盟.html'].includes(back)||window.PeripheralTownData?.towns.some(d=>back===PeripheralTownData.url(d.id))?back:'徐州劇情.html';$('content').before(a);}
 fitHomeFlag($('content').querySelector('.hero'));$('fieldStrategyButton')?.addEventListener('click',()=>SwallowField.open());
 $('depart')?.addEventListener('click',()=>location.href=s.battle?'index.html?campaign=1':!s.journey&&window.PeripheralTownData?.byId(g.worldCurrent(s))?PeripheralTownData.url(g.worldCurrent(s)):continuation?'徐州劇情.html':north?'討董會盟.html':!s.journey&&g.worldCurrent(s)==='下曲陽'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang?.quyangOrdered?'漢軍會師.html?town='+encodeURIComponent('下曲陽'):!s.journey&&g.worldCurrent(s)==='廣宗'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.threeZhang?.ordered?'漢軍會師.html':!s.journey&&g.worldCurrent(s)==='宛城'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.wancheng?.shown?'漢軍會師.html':!s.journey&&g.worldCurrent(s)==='長社'&&JSON.parse(localStorage.getItem('sgk-swallow-interface-preview-v1')||'{}').storyEvents?.hanCampaign?.dispatched?'漢軍會師.html':!s.journey&&g.worldCurrent(s)==='徐州'?'徐州劇情.html':s.journey||g.worldCurrent(s)!=='桃源村'?'三國大地圖.html':'桃園起兵.html');}
 document.addEventListener('click',e=>{const use=e.target.closest('[data-use]');if(use){const id=use.dataset.use;if(g.items[id]?.battleOnly)return;if(g.items[id]?.team){try{g.useItem(id);$('notice').close();draw();}catch(error){$('noticeBody').textContent=error.message;const back=document.createElement('button');back.textContent='返回背包';back.onclick=()=>$('notice').close();$('noticeBody').append(back);}return;}$('noticeTitle').textContent=g.items[id].name;$('noticeBody').replaceChildren();for(const [i,u]of g.read().party.entries()){const button=document.createElement('button');button.textContent=u.name+' '+u.hp+'/'+u.max;button.disabled=g.items[id].revive?u.hp>0:u.hp<=0||!g.items[id].cure&&u.hp===u.max;button.onclick=()=>{try{g.useItem(id,i);$('notice').close();draw();}catch(e){$('noticeBody').textContent=e.message;}};$('noticeBody').append(button);}$('notice').showModal();return;}const b=e.target.closest('[data-page]');if(b){page=b.dataset.page;draw();}});$('settings').onclick=()=>{$('noticeTitle').textContent='設定與進度';$('noticeBody').textContent='三哥吞食的劇情、隊伍與生命獨立保存在此瀏覽器，不與三哥走防或先前戰鬥試排共用進度。';const music=window.GameMusic;if(music){const box=document.createElement('div');box.innerHTML='<p><label><input id="musicEnabled" type="checkbox"> 背景音樂</label></p><label>音量 <input id="musicVolume" type="range" min="0" max="1" step="0.05"></label>';$('noticeBody').append(box);$('musicEnabled').checked=music.state.enabled;$('musicVolume').value=music.state.volume;}$('notice').showModal();};$('closeNotice').onclick=()=>$('notice').close();$('notice').addEventListener('close',()=>{if(page==='library')draw();});draw();})();
