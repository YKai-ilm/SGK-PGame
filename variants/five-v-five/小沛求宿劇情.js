'use strict';
window.XiaopeiStayUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='xiaopei-stay:';
 const xuzhou='內城',road='徐州至小沛驛路',town='小沛城內',lodge='小沛館舍',edge='小沛至下邳交界';
 const phases=['traveled','heard','lent','briefed','routed'];
 const Y=window.YuanmenStoryData,yprefix='xiaopei-yuanmen:';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.xiaopeiStay||{};
 const index=(p=progress())=>phases.indexOf(p.phase);
 const eligible=()=>window.XuzhouSealUI?.completed()===true;
 const ownsScene=name=>[road,town,lodge,edge,Y.field,Y.tent].includes(name)&&eligible()&&index()>=0&&([road,town,lodge].includes(name)||name===edge&&index()===4&&Y.done(progress())||[Y.field,Y.tent].includes(name)&&Y.required(progress())&&Y.index(progress())>=1);
 const move=n=>()=>api.go(n);
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function canLeave(){
  const s=FiveVFiveGame.read();
  return !s.battle&&!s.active&&!s.journey&&!s.mineArrival&&!s.townLodging?.pending&&!api.state.sleepPending&&!window.YunlongRescue?.progress()?.returnPending;
 }
 function offerDeparture(){
  if(!eligible()||api.state.scene!==xuzhou)return;
  if(!canLeave()){api.notice('請先完成目前戰鬥、行程或住宿，再往小沛。');return;}
  api.menu('小沛求宿','循糜竺來報，步行經驛路到小沛，先入城再問館舍。此行不開大地圖或驛站捷徑。',[
   ['確認赴小沛',()=>{
    if(!eligible()||api.state.scene!==xuzhou||!canLeave())return;
    if(index()>=0){api.go(road);return;}
    talk([['劉備','先去小沛問明求宿原委。府印在此，城防照舊。'],['旁白','一行從徐州內城出發，循驛路往小沛。']],'traveled');
   }],['稍後再去',()=>{}]
  ]);
 }
 function augment(name,points){if(name===xuzhou&&eligible())points.push(['赴小沛',72,49,offerDeparture]);}
 function lu(){
  if(index()===0){talk([
   ['呂布','小沛的屋簷太低，容不下這麼多寄人籬下的兵。我只求先讓隨行和傷者在館舍歇口氣。'],
   ['劉備','府印與城防是另一回事。待我問明再答。']
  ],'heard');return;}
  api.menu('呂布求宿','可暫候，也可明確同意只借館舍。不會同意移交城門、調兵或府印。',[
   ['稍候再議',()=>{}],
   ['准暫借館舍，不交城防',()=>{
    if(!eligible()||api.state.scene!==lodge||index()!==1)return;
    talk([['劉備','只借館舍給隨行者休息；兵不另調，府印不交。'],
          ['掌櫃','我把暫住記清，照原有出入口通行。']],'lent');
   }]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const phase=index();
  const y=progress(),yi=Y.index(y),step=Y.steps[yi];
  const yp=step&&step.scene===name&&phase===3&&Y.required(y)?[[step.label,step.x,step.y,()=>{if(Y.steps[Y.index(progress())]?.id===step.id&&api.state.scene===step.scene)api.talk(step.lines,yprefix+step.id);}]]:[];
  if(name===Y.field)return {image:Y.fieldImage,points:[['離開',50,92,move(town)],['中軍帳',23,42,move(Y.tent)],...yp,...(yi>=6?[['看畫戟',64,15,()=>say('軍士','箭正中小枝，仍留在戟上。兩家已親眼見證。')]]:[])]};
  if(name===Y.tent)return {image:Y.tentImage,points:[['離開',50,91,move(Y.field)],...yp,...(Y.done(y)?[['軍吏',70,55,()=>say('軍吏','停兵之約已登記，紀靈已撤回。不重簽，也不再重射。')]]:[])]};
  if(name===road)return {image:'平原驛道-v1.webp',points:[['回徐州',22,73,move(xuzhou)],['進小沛',52,42,move(town)]]};
  if(name===town)return {image:'小沛城內-v1.webp',points:[
   ['進館舍',35,57,move(lodge)],
   ['告示',78,43,()=>say('守門吏',phase===4?'水門線索已抄下，可去東側交界查看去向。':'宿客進館舍登記；軍士仍守原門，不可憑口信交印或調城防。')],
   ['回驛路',32,90,move(road)],...(Y.required(y)&&yi>=1?[['議和轅門',55,78,move(Y.field)]]:[]),...(phase===4&&Y.done(y)?[['往交界',75,73,move(edge)]]:[])
  ]};
  if(name===edge)return {image:'小沛至下邳交界-v1.webp',points:[
   ['回小沛',50,89,move(town)],
   ['看去向',54,35,()=>api.notice('陳登的留燈線索已記下。眼前只是小沛至下邳的交界，尚未抵達水門。可由交界前往下邳城外。')],
   ...[window.XiapiGateUI?.edgePoint()].filter(Boolean)
  ]};
  const points=[['回小沛',48,91,move(town)],...yp];
  if(phase<=1)points.push(['呂布',38,46,lu]);
  if(phase===2)points.push(['糜竺',69,45,()=>talk([
   ['糜竺','才到回報，徐州城門已換旗。城西尚有幾船人沒出來。'],
   ['糜竺',Y.required(y)?'此事不是借宿登記能了。先在小沛安頓隨行百姓，徐州的消息仍須逐一查明。':'此事不是借宿登記能了；先找陳登問船人在哪一頭留燈。']
  ],'briefed')]);
  if(phase===3&&Y.done(y))points.push(['陳登',68,54,()=>talk([
   ['陳登',Y.required(y)?'自轅門解圍以來，局勢又幾番轉折。如今下邳城下水急，舟人留燈，依燈走，別誤闖崩堤。':'下邳城下水急。舟人留燈，依燈走，別誤闖崩堤。'],
   ['陳登','你們先從小沛城走到交界，尚不能把看到的水岸算作守住水門。']
  ],'routed')]);
  if(phase>=2)points.push(['查登記',20,63,()=>say('掌櫃','只登記一次暫借館舍，府印與城防未交。再來可查紀錄，不重辦。')]);
  return {image:'共用室內場景/客棧-v1.webp',points};
 }
 function finish(action){
  if(action?.startsWith(yprefix)){
   const s=read(),p=s.storyEvents?.xiaopeiStay||{},step=Y.steps[Y.index(p)],a=api.state.active;
   if(!eligible()||!Y.required(p)||p.phase!=='briefed'||action!==yprefix+step?.id||api.state.scene!==step?.scene||a?.action!==action||a.index!==a.lines.length-1)throw Error('請完成目前轅門對話後，再依路線前往下一處。');
   s.storyEvents.xiaopeiStay=Y.advance(p,step.id);localStorage.setItem(key,JSON.stringify(s));api.end();api.render();return true;
  }
  if(!action?.startsWith(prefix))return false;
  const flag=action.slice(prefix.length),next=phases.indexOf(flag),active=api.state.active,s=read(),before=index(s.storyEvents?.xiaopeiStay||{});
  if(!eligible()||next<0||api.state.scene!==(next===0?xuzhou:lodge)||(before!==next-1&&before!==next)||
   active?.action!==action||active.index!==active.lines.length-1||next===4&&!Y.done(s.storyEvents?.xiaopeiStay))throw Error('請先完成小沛目前的交代。');
  if(next===0&&!canLeave()){api.notice('請先完成目前戰鬥、行程或住宿，再往小沛。');return true;}
  if(before!==next){s.storyEvents.xiaopeiStay={...s.storyEvents.xiaopeiStay,phase:flag,...(next===0?{yuanmenVersion:1,yuanmenReceipts:[]}: {})};localStorage.setItem(key,JSON.stringify(s));}
  if(next===0){api.go(road);return true;}
  api.end();api.render();
  if(flag==='routed')api.notice('小沛求宿已完成。由小沛城內可去交界查看水門去向，不會直接進下邳。');
  return true;
 }
 return {install:c=>{api=c;window.ClassicStoryArt?.install(c.state);window.ClassicStoryArt?.register('yuanmen',a=>{if(!a.action?.startsWith(yprefix)||!Y.required(progress()))return null;const s=Y.steps.find(s=>yprefix+s.id===a.action);return s?.art?{image:s.afterArt&&a.index>=s.afterLine?s.afterArt:s.art,title:s.id==='hit'&&a.index>=1?'一箭中戟':'轅門引弓'}:null;});},ownsScene,scene,augment,finish,progress,completed:()=>eligible()&&index()===4&&Y.done(progress())};
})();
