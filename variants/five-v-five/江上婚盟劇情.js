'use strict';
window.JiangkouAllianceUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',from='桂陽郡署',pavilion='江口迎使亭',prefix='jiangkou-alliance:';
 const phases=['arrived','sunTerms','liuAssent','clauses','sealed','recorded'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const phase=(s=read())=>s.storyEvents?.jiangkouAlliance?.phase;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.GuiyangSettlementUI?.completed()===true;
 const ownsScene=name=>name===pavilion&&eligible()&&phases.includes(phase());
 const completed=()=>ownsScene(pavilion)&&phase()==='recorded';
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,next)=>api.talk(lines,prefix+next);
 function save(s,next){s.storyEvents.jiangkouAlliance={...s.storyEvents.jiangkouAlliance,phase:next};localStorage.setItem(key,JSON.stringify(s));}
 function departurePoint(){
  if(!eligible())return null;
  return ['赴迎使亭',57,64,()=>{
   if(!eligible()||api.state.scene!==from)return;
   api.menu('赴江口迎使亭','另循岸上乾路赴亭，只談使節邀議；也可暫緩，原路往返，不搭船。',[
    ['確認赴江口迎使亭',()=>{if(!eligible()||api.state.scene!==from)return;const s=read();if(!phases.includes(phase(s))){s.storyEvents.ganluClassicRequired=true;save(s,'arrived');}api.go(pavilion);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function seal(){
  if(!ownsScene(pavilion)||api.state.scene!==pavilion||phase()!=='clauses')return;
  api.menu('由孫夫人封盟信','只請孫夫人本人決定，旁人不能代答；仍可暫不議定。',[
   ['請孫夫人封信',()=>{if(ownsScene(pavilion)&&api.state.scene===pavilion&&phase()==='clauses')talk([
    ['孫夫人','既不牽涉易城或百姓，我願按這些條款交盟。'],
    ['孫夫人','盟信我自己封。東南雨季將至，請把送客的小船調去載糧。']
   ],'sealed');}],
   ['暫不議定',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const points=[
   ['回桂陽',50,91,()=>api.go(from)],
   ...[window.FuchengGarrisonUI?.departurePoint()].filter(Boolean),
   ['望使船',85,16,()=>say('旁白','使船遠在江面，只能遠望；此處不是登船口。')]
  ];
  switch(phase()){
   case 'arrived':points.push(['孫夫人',32,44,()=>talk([
    ['孫夫人','兩船的聘禮有數，岸上百姓不在其內。'],
    ['孫夫人','若將此事當成交割荊州，我便折船回去。']
   ],'sunTerms')]);break;
   case 'sunTerms':points.push(['劉備',56,47,()=>talk([
    ['劉備','不寫易城，不許旁人替你答應。'],
    ['劉備','我願按此議盟，城印與艄公各歸原籍。']
   ],'liuAssent')]);break;
   case 'liuAssent':points.push(['魯肅',83,51,()=>talk([
    ['魯肅','且把已合議的兩條放在桌上：使節可渡，邊訊先走人報。'],
    ['魯肅','不因一艘船失約就開兵。']
   ],'clauses')]);break;
   case 'clauses':points.push(['封盟信',20,40,seal]);break;
   case 'sealed':points.push(['荊南書吏',60,61,()=>talk([
    ['荊南書吏','郡籍已定，婚盟另冊。'],
    ['荊南書吏','益州來信說漢中張魯壓境，請派人赴涪城議事。']
   ],'recorded')]);break;
   case 'recorded':points.push(['荊南書吏',60,61,()=>say('荊南書吏','婚盟已另冊，盟信不重封。益州邀議已記，可自行確認啟程赴涪城，或先原路回桂陽整備。')]);break;
  }
  return {image:'江口迎使亭-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,s=read(),next=action.slice(prefix.length),i=phases.indexOf(phase(s));
  if(next==='sunTerms'&&window.GanluClassic&&!GanluClassic.ready())throw Error('請先赴甘露寺相見，再回迎使亭議盟。');
  if(!ownsScene(api.state.scene)||a?.action!==action||a.index!==a.lines.length-1||i<0||phases[i+1]!==next)throw Error('請先完成迎使亭目前的交代。');
  save(s,next);api.end();api.render();
  if(next==='recorded')api.notice('孫夫人已親封盟信，婚盟已另冊。益州邀議只作口信，可原路回桂陽。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
