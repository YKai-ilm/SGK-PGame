'use strict';
window.ChengduAccessionUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='麥城外・夜渡',altar='成都郊壇',prefix='chengdu-accession:';
 const names=['關羽','關平','周倉'];
 const reports={
  rescue:{path:'river',fates:{關羽:'rescued',關平:'captured',周倉:'rescued'},line:['尚書','關羽與周倉生還，關平仍在吳營；以收復荊州兼救俘為名，不發虛假的喪報。']},
  captives:{path:'prison',fates:{關羽:'captured',關平:'captured',周倉:'rescued'},line:['尚書','關羽、關平均在人質冊上。先議交俘，再看荊州的疆界；文書不稱兩人已死。']},
  loss:{path:'loss',fates:{關羽:'dead',關平:'dead',周倉:'dead'},line:['劉備','三名亡者都有姓名。東征為雪哀兼追討失地，但軍令不得擅殺降兵。']}
 };
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=(s=read())=>s.storyEvents?.chengduAccession;
 const here=name=>api.state.scene===name&&city().scene===name;
 function branch(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(v=>v&&v!=='蜀'))return null;
  const checked=window.MaichengRoutesUI?.result(),m=s.storyEvents?.maichengRoutes;
  if(!checked||!Object.hasOwn(reports,checked.jingzhou)||!m?.closed||typeof m.wonRun!=='string'||!m.wonRun||m.closed.runId!==m.wonRun)return null;
  const report=reports[checked.jingzhou];
  if(checked.path!==report.path||!checked.fates||Object.keys(checked.fates).length!==names.length||!names.every(n=>checked.fates[n]===report.fates[n]))return null;
  return {runId:m.wonRun,jingzhou:checked.jingzhou,line:report.line};
 }
 const ownsScene=name=>name===altar&&!!branch();
 const completed=()=>{const s=read(),p=progress(s),b=branch(s);return !!b&&p?.status==='ceremonyRecorded'&&p.runId===b.runId&&p.jingzhou===b.jingzhou;};
 const say=(who,line)=>api.talk([[who,line]]);
 const action=b=>prefix+encodeURIComponent(b.runId)+':'+b.jingzhou;
 const opening=['尚書','百官已在郊壇候旨。今日先奉漢祚，明日才議東征；不要拿一封軍報抵了兩場禮。'];
 const casebook=['尚書','已收麥城核回的軍籍。三人的記錄按姓名分開，與荊州城籍另立一案。'];
 const words=['劉備','先安蜀中糧戶。荊州之事，按江口核回的名冊和城籍立分案。'];
 const oath=['劉備','今日在此奉承漢祚，先安蜀中百姓。至於東征，須另議軍令。'];
 const final=['尚書','典禮已畢。東行用另一道詔，參禮的名字先別抄進前鋒冊。校場軍甲另冊，本壇不發。'];
 const ceremony=b=>[opening,casebook,words,oath,b.line,final];
 function departurePoint(){
  const b=branch();if(!b)return null;
  return ['赴成都郊壇',76,67,()=>{
   const current=branch();if(!here(origin)||!current||action(current)!==action(b))return;
   let open=true;
   api.menu('另程赴成都郊壇','軍籍已核，可循回蜀陸路赴成都郊壇。只到郊壇，不進成都城；也可留在麥城外。',[
    ['確認赴郊壇',()=>{if(!open)return;open=false;const next=branch();if(here(origin)&&next&&action(next)===action(b))api.go(altar);}],
    ['暫留麥城外',()=>{open=false;}]
   ]);
  }];
 }
 function offerCeremony(){
  const b=branch();if(!b||!here(altar)||progress())return;
  let open=true;
  api.menu('奉漢祚・確認行禮','典禮與東征分開。確認後仍可停讀；到尚書最後一行才記入禮簿。',[
   ['確認行禮',()=>{if(!open)return;open=false;const next=branch();if(here(altar)&&!progress()&&next&&action(next)===action(b))api.talk(ceremony(next),action(next));}],
   ['稍後再行',()=>{open=false;}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const points=[
   ['尚書',17,51,()=>{if(here(altar)&&branch())say(...opening);}],
   ['劉備',50,47,()=>{if(here(altar)&&branch())say(...words);}],
   ['麥城分案',86,53,()=>{if(here(altar)&&branch())say(...casebook);}],
   ['回麥城外',50,91,()=>{if(here(altar)&&branch())api.go(origin);}]
  ];
  if(!progress())points.push(['行即位禮',50,37,offerCeremony]);
  else if(completed())points.push(['典禮已畢',50,37,()=>{if(here(altar)&&completed())say('尚書','禮已登簿。東行另議，此壇不出發，也不重行一禮。');}]);
  else points.push(['核禮簿',50,37,()=>{if(here(altar))say('尚書','舊禮簿尚不能和這次軍報合冊，先保留，不能改寫。');}]);
  const watch=window.LangzhongWatchUI?.departurePoint();if(watch)points.push(watch);
  return {image:'成都郊壇-v1.webp',points};
 }
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const s=read(),b=branch(s),a=api.state.active,persisted=city().active;
  const sameLine=(x,y)=>Array.isArray(x)&&x.length===2&&x[0]===y[0]&&x[1]===y[1];
  const expected=b&&ceremony(b);
  if(!here(altar)||!b||flag!==action(b)||a?.action!==flag||persisted?.action!==flag||
     a.index!==expected.length-1||persisted.index!==a.index||!Array.isArray(a.lines)||a.lines.length!==expected.length||
     !Array.isArray(persisted.lines)||persisted.lines.length!==expected.length||
     !expected.every((line,i)=>sameLine(a.lines[i],line)&&sameLine(persisted.lines[i],line)))throw Error('請在成都郊壇讀完與軍籍相符的典禮。');
  if(progress(s)&&!completed())throw Error('禮簿與麥城軍籍不合，未改寫舊記錄。');
  if(!progress(s)){s.storyEvents.chengduAccession={status:'ceremonyRecorded',runId:b.runId,jingzhou:b.jingzhou};localStorage.setItem(key,JSON.stringify(s));}
  api.end();api.render();api.notice('成都即位已登禮簿。東征另案，可原路回麥城外。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
