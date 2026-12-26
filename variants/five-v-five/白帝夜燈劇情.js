'use strict';
window.BaidiTestamentUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1';
 const origin='夷陵山林',hall='白帝城・託孤',prefix='baidi-testament:';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),city=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const here=name=>api.state.scene===city().scene&&(window.LateClassic?.at('baidiTestament',name,city().scene)??city().scene===name);
 const progress=(s=read())=>s.storyEvents?.baidiTestament;
 const names=['關羽','關平','周倉'];
 const expected={rescue:[['rescued','rescued','rescued'],['關平']],captives:[['rescued','rescued','rescued'],['關羽','關平']],loss:[['dead','dead','dead'],[]]};
 function previous(s=read()){
  if(window.SWALLOW_CAMPAIGN!==true||s.mode==='battle'||[s.storyFaction,s.faction].some(v=>v&&v!=='蜀'))return null;
  const y=window.YilingRetreatUI?.result(),old=s.storyEvents?.yilingRetreat;
  if(!y||!old||!Object.hasOwn(expected,y.branch)||typeof y.caseRun!=='string'||!y.caseRun||typeof y.wonRun!=='string'||!y.wonRun||
   old.caseRun!==y.caseRun||old.wonRun!==y.wonRun||old.closed!==y.wonRun||old.branch!==y.branch)return null;
  const [fates,inCare]=expected[y.branch];
  if(!y.fates||Object.keys(y.fates).length!==names.length||!names.every((n,i)=>y.fates[n]===fates[i])||
   !Array.isArray(y.inCare)||y.inCare.length!==inCare.length||!inCare.every(n=>y.inCare.includes(n)))return null;
  return {caseRun:y.caseRun,yilingRun:y.wonRun,branch:y.branch};
 }
 const matched=(p,q)=>!!p&&!!q&&Object.entries(q).every(([k,v])=>p[k]===v);
 const bound=(s=read())=>matched(progress(s),previous(s));
 const ownsScene=name=>(name===hall||window.LateClassic?.member('baidiTestament',name))&&bound();
 const sequence=['careHeard','mandateSpoken','mandateReceived','sealChecked','recorded'];
 const completed=()=>{const p=progress();return ownsScene(hall)&&sequence.every(k=>p[k]===p.yilingRun)&&p.succession==='劉禪';};
 const result=()=>{
  if(!completed())return null;
  const {caseRun,yilingRun,branch,succession}=progress();
  return {caseRun,yilingRun,branch,succession};
 };
 const say=(who,line)=>api.talk([[who,line]]);
 const lines={
  careHeard:[['醫官','陛下今夜只留一盞燈。'],['醫官','可以聽戰報，卻不能再站著同眾將議兵。先記照護，不代他下口授。']],
  mandateSpoken:[['劉備','民命大過我的捷報。讓尚書把未辦的事列明。'],['劉備','後主若問北面的路，務必先告訴他糧簿在哪裡。']],
  mandateReceived:[['諸葛亮','臣領命。前線的人各有所失。'],['諸葛亮','不能用一道詔書讓未歸的人都算歸了。傷員、名籍照已有紀錄，不拿遺命重寫。']],
  sealChecked:[['尚書','醫官的照護記錄和受命人所聽，分開登簿。'],['尚書','遺命文字與方才口授相符，未辦之事另列，請再核承統禮簿。']],
  recorded:[['尚書','遺命封存。吳蜀先解邊報，南中再派人相問，兩事另議。'],['尚書','季漢依年序交由劉禪承統。此為本次禮簿末記，並非軍令。']]
 };
 const action=(p,phase)=>prefix+encodeURIComponent(p.caseRun)+':'+encodeURIComponent(p.yilingRun)+':'+p.branch+':'+phase;
 const next=p=>sequence.find(k=>p?.[k]!==p?.yilingRun);
 function talk(phase){const p=progress();if(here(hall)&&bound()&&next(p)===phase&&window.LateClassic?.allow('baidiTestament',phase,city().scene)!==false)api.talk(lines[phase],action(p,phase));}
 function departurePoint(){
  const old=previous();if(!old||(progress()&&!matched(progress(),old)))return null;
  return ['赴白帝',70,71,()=>{
   if(!here(origin)||!previous())return;
   api.menu('循退線赴白帝託孤處','夷陵退報已核，可沿原撤線另去白帝夜燈處。只到病居議事，不開全城；也可稍後。',[
    ['確認赴白帝',()=>{
     const s=read(),p=progress(s),prior=previous(s);if(!here(origin)||!prior||p&&!matched(p,prior)||!matched(prior,old))return;
     if(!p){s.storyEvents.baidiTestament={...prior};window.LateClassic?.requireIn(s,'baidiTestament');localStorage.setItem(key,JSON.stringify(s));}
     api.go(hall);
    }],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function offerSeal(){
  if(!here(hall)||!bound()||next(progress())!=='sealChecked')return;
  api.menu('尚書案前核封遺命','先逐句核遺命，與照護和領命分開。可稍後，不會替你提前記承統。',[
   ['確認核封',()=>talk('sealChecked')],['稍後核封',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const points=[['回夷陵',48,91,()=>{if(here(hall)&&bound())api.go(origin);}]];
  switch(next(progress())){
   case 'careHeard':points.push(['醫官',84,45,()=>talk('careHeard')]);break;
   case 'mandateSpoken':points.push(['劉備',67,32,()=>talk('mandateSpoken')]);break;
   case 'mandateReceived':points.push(['諸葛亮',53,49,()=>talk('mandateReceived')]);break;
   case 'sealChecked':points.push(['核遺命',23,40,offerSeal]);break;
   case 'recorded':points.push(['尚書',23,40,()=>talk('recorded')]);break;
   default:if(completed())points.push(['看禮簿',23,40,()=>say('尚書','遺命及承統已各記。吳蜀邊報與南中來訊另案，不在此處發詔。')]);break;
  }
  points.push(...[window.SouthernDecreesUI?.departurePoint()].filter(Boolean));
  return {image:'白帝夜燈-v1.webp',points};
 }
 function finish(flag){
  if(!flag?.startsWith(prefix))return false;
  const s=read(),p=progress(s),phase=next(p),a=api.state.active,saved=city().active;
  if(window.LateClassic?.allow('baidiTestament',phase,city().scene)===false||!here(hall)||!bound(s)||!phase||action(p,phase)!==flag)throw Error('請按白帝照護和遺命的次序核讀。');
  const wanted=lines[phase],full=v=>v?.action===flag&&v.index===wanted.length-1&&JSON.stringify(v.lines)===JSON.stringify(wanted);
  if(!full(a)||!full(saved))throw Error('尚未讀完本次照護或禮簿記錄。');
  p[phase]=p.yilingRun;
  if(phase==='recorded')p.succession='劉禪';
  localStorage.setItem(key,JSON.stringify(s));api.end();api.render();
  if(phase==='recorded')api.notice('白帝夜燈完成：遺命及承統已登簿；邊報另議；可在白帝另選赴成都尚書臺，並非這裡發詔。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed,result,progress};
})();
