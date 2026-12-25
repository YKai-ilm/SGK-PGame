'use strict';
window.createWeiwaterUI=env=>{
 const M=window.WeiwaterStory,prefix='weiwater:',id='weiwaterRoad';let api;
 const progress=()=>{const p=env.read().storyEvents?.[id];return M.equal(p?.prior,env.prior())?p:null;};
 const idle=()=>!env.busy()&&!api?.state.active;
 const here=name=>api?.state.scene===name&&env.city().scene===name;
 const ownsScene=name=>M.scenes.some(s=>s.name===name)&&M.has(progress(),'depart');
 function edit(fn){const all=env.read(),p=all.storyEvents?.[id];if(!M.equal(p?.prior,env.prior())||fn(p)!==true)return false;env.write(all);return true;}
 const action=(p,key)=>prefix+encodeURIComponent(p.prior.runId)+':'+key;
 const note=(name,text)=>{if(idle())api.talk([[name,text]]);};
 function talk(key){const p=progress();if(!idle()||!p||!here(api.state.scene)||!M.can(p,key,api.state.scene))return;api.talk(M.lines(p,key),action(p,key));}
 function go(name){if(!idle()||!progress()||!here(api.state.scene))return;const current=M.scenes.find(s=>s.name===api.state.scene);if(current?.points.some(p=>p[3]===name))api.go(name);}
 function choose(title,body,choices){if(!idle())return;api.menu(title,body,[...choices.map(([label,key])=>[label,()=>talk(key)]),['暫緩',()=>{}]]);}
 function departurePoint(){
  const prior=env.prior(),old=env.read().storyEvents?.[id];
  if(!M.validPrior(prior)||(old&&!progress()))return null;
  return ['赴渭水驛路',30,73,()=>{
   if(!here(M.origin)||!idle())return;
   api.menu('交班軍吏','先讀秋營交班簿，再循原路赴渭水驛站。',[[M.has(progress(),'depart')?'回到渭水驛路':'確認啟程',()=>{
    if(!here(M.origin)||!idle()||!M.equal(prior,env.prior()))return;
    if(!progress()){const all=env.read();if(all.storyEvents?.[id])return;(all.storyEvents??={})[id]=M.initial(prior);env.write(all);}
    if(M.has(progress(),'depart'))api.go(M.road);else talk('depart');
   }],['稍後再去',()=>{}]]);
  }];
 }
 function actor(key){
  const p=progress();if(!p||!idle())return;
  const doFirst=(keys,who,text)=>{const key=keys.find(k=>M.can(p,k,api.state.scene));if(key)talk(key);else note(who,text);};
  if(key==='inspect')return doFirst(['inspect'],'沿路交接軍吏','驗封已核過，原交班簿仍留秋營。沿近岸大道往驛站即可。');
  if(key==='bridge')return note('旁白','舊便橋的橋板已被洪水沖走。近岸的大道仍通往驛站，無須涉水。');
  if(key==='clerk')return doFirst(['register','escort'],'驛丞',!M.has(p,'inspect')?'先去驛路找交接軍吏驗封，外關只認核過的印。':M.completed(p)?'通行簿已留存，外關與醫棚都可循院落前往。護送如尚未辦妥，先請照料人留床位。':'來路尚待核對。');
  if(key==='doctor'){
   if(M.can(p,'deathDoctor',M.ward))return choose('軍醫查證','你已選擇查閱病逝軍報。當面查證後，不可改作另一份生還記錄。',[['核實病逝軍報','deathDoctor'],['先當面探診','examine']]);
   return doFirst(['examine','settled'],'軍醫',M.life(p)==='deceased'?'病逝查證已封存，不會因重訪而改寫。':M.life(p)==='resting'?'安置已妥，仍需休養。康復及出席須待長安醫官另核。':M.has(p,'deathDoctor')?'病逝已當面查證，請回簿房核身分及末段。':'本人尚在人世。請先留床位，回簿房登記護送，再回來覆查。');
  }
  if(key==='caretaker')return doFirst(['bed'],'照料人',M.has(p,'bed')?'床位與照料人仍為本人保留。護送要到簿房另登。':'床位不憑軍報預先算安置；請先向軍醫問病況。');
  if(key==='wardLedger')return note('留守簿','目前記錄：'+M.lifeLabels[M.life(p)]+'。'+(M.has(p,'escort')?'護送已有登記，安置須軍醫覆查。':'尚未登記護送安置。'));
  if(key==='historian'){
   if(M.has(p,'examine'))return note('史官','軍醫已見本人存活，舊病逝軍報不採用。'+M.lifeLabels[M.life(p)]+'，不據收藏卡或戰鬥倒地判生死。');
   if(M.life(p)==='deceased')return note('史官','本人身分及軍醫實見俱全，已封存病逝軍報。秋營交班原件仍在。');
   const next=['deathIdentity','sealDeath'].find(k=>M.can(p,k,M.office));
   if(next)return choose('病逝查證',next==='sealDeath'?'讀完本段末句會正式記入病逝，之後不會由重訪改寫。':'先核本人身分，再由你決定是否讀完並封存。',[[next==='sealDeath'?'讀完病逝軍報並封存':'核對本人身分',next]]);
   if(M.has(p,'deathRoute'))return note('史官','請到西廊醫棚讓軍醫當面核實。暫緩和離開不會記為病逝。');
   return choose('病況待查','可先去醫棚當面探診。若選病逝查證，仍須軍醫實見與身分核對；只有讀完末段才封存。',[['查閱病逝軍報（可暫緩封存）','deathRoute']]);
  }
  if(key==='family'){
   if(M.has(p,'familyStation')||M.has(p,'familyWait'))return note('驛卒家屬',M.has(p,'familyStation')?'我們會到驛站院落接應。車號已核過，不必重找。':'家人留在屋裡等。車號已留，別再走進沖毀的便橋。');
   return choose('走散的民車','家屬報出的車號與近岸民車相符。接應安排不影響通行或醫棚查訪。',[['帶話到驛站接應','familyStation'],['讓家人原地等候','familyWait']]);
  }
  if(key==='local')return doFirst(['familyClose'],'驛卒',M.has(p,'familyClose')?'家屬接應已照選擇辦妥。井邊可歇腳，軍令仍在簿房辦理。':'近岸有戶人家正在找民車。驛路右側民居可問；若要先辦軍務也無妨。');
  if(key==='guard')return note('門卒',M.completed(p)?'驛丞驗封相合，可在外關候問。可向外關軍吏核城門交接，原通行簿保留，仍能回驛站整備。':'外關只認驛丞核過的驗封。可原路返回簿房，不必在關前等。');
  if(key==='outerClerk')return note('外關軍吏',M.completed(p)?'來路通行已驗，不等於長安守軍交城。請核本關驗封，再到長安城門問守將；內城糧倉仍須親自交接。':'請先在驛路驗封，再由驛丞登通行簿。');
 }
 function scene(name){if(!ownsScene(name))return null;const d=M.scenes.find(s=>s.name===name);return {image:d.image,points:[...(name===M.gate&&window.UnificationUI?.departurePoint()?[window.UnificationUI.departurePoint()]:[]),...(name===M.station&&M.has(progress(),'familyClose')?[['行旅補給',72,68,()=>{if(here(name)&&idle())api.shopTalk('道具店','長安','驛卒','接應已辦妥，此處可購日常補給。');}]]:[]),...d.points.map(([label,x,y,target])=>[label,x,y,()=>go(target)]),...d.actors.map(([label,x,y,key])=>[label,x,y,()=>{if(here(name))actor(key);}])]};}
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const p=progress(),key=flag.split(':').at(-1),name=api.state.scene,expected=p&&M.lines(p,key);
  const full=a=>a?.action===flag&&a.index===expected?.length-1&&JSON.stringify(a.lines)===JSON.stringify(expected);
  if(env.busy()||!p||!here(name)||!M.can(p,key,name)||action(p,key)!==flag||!expected||!full(api.state.active)||!full(env.city().active)||!edit(q=>M.apply(q,key,name)))throw Error('請依實際場所讀完整段對話。');
  api.end();if(key==='depart')api.go(M.road);else api.render();
  if(key==='register')api.notice('渭水驛路通行已登簿。可往長安外關；醫棚與民居可隨時回訪。');
  return true;
 }
 return {install:c=>api=c,progress,ownsScene,scene,finish,departurePoint,completed:()=>M.completed(progress()),result:()=>M.completed(progress())?{wuzhangRun:progress().prior.runId,ending:progress().prior.ending,pass:'weiwater-seal-registered',life:M.life(progress())}:null};
};
if(window.SWALLOW_CAMPAIGN){
 const pk='sgk-swallow-interface-preview-v1',ck='sgk-swallow-xuzhou-story-v1',read=k=>JSON.parse(localStorage.getItem(k)||'{}');
 window.WeiwaterUI=createWeiwaterUI({read:()=>read(pk),write:p=>localStorage.setItem(pk,JSON.stringify(p)),city:()=>read(ck),busy:()=>{const s=window.FiveVFiveGame?.read()||{};return !!(s.battle||s.journey||s.active||s.mineArrival||s.townLodging?.pending);},prior:()=>{
  const s=read(pk);return [s.storyFaction,s.faction].some(f=>f&&f!=='蜀')?null:window.WuzhangHandoverUI?.result();
 }});
}
