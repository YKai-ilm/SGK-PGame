'use strict';
window.BajunParley=(()=>{
 const key='sgk-swallow-interface-preview-v1',cityKey='sgk-swallow-xuzhou-story-v1',origin='雒城軍帳',camp='巴郡江營',front='巴郡江岸';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(cityKey)||'{}');
 const progress=()=>read().storyEvents?.bajunParley||{};
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&(read().storyFaction||read().faction||'蜀')==='蜀'&&window.LuochengConferenceUI?.completed()===true;
 const won=(p=progress())=>p.prepared===true&&typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';
 function edit(fn){if(!eligible())return false;const s=read(),p=s.storyEvents.bajunParley??={},r=fn(s,p);if(r!==false)localStorage.setItem(key,JSON.stringify(s));return r;}
 const arrive=()=>edit((_,p)=>{if(locationState().scene!==origin||p.arrived)return false;p.arrived=true;return true;});
 const reach=()=>edit((_,p)=>{if(locationState().scene!==camp||p.arrived!==true||p.frontEntered)return false;p.frontEntered=true;return true;});
 function advance(flag){return edit((s,p)=>{
  const scene=locationState().scene;if(scene!==(flag==='reported'?camp:front))return false;
  const allowed={briefed:p.frontEntered===true,warned:p.briefed===true,prepared:p.warned===true,released:won(p),assured:won(p)&&p.released===true,agreed:won(p)&&p.released===true&&p.assured===true,reported:won(p)&&p.agreed===true};
  if(!Object.hasOwn(allowed,flag)||!allowed[flag]||p[flag])return false;
  if(flag==='agreed'){
   const name='嚴顏',g=window.FiveVFiveGame,saved=JSON.parse(localStorage.getItem(g.key)||'{}');
   const owned=(saved.shop?.heroes||[]).includes(name)||['story','battle'].some(mode=>(s.unlocks?.[mode]?.heroes||[]).includes(name));
   if(!owned&&(saved.party?.some(u=>u.name===name)||Object.hasOwn(saved.reserves||{},name)))p.alreadyRostered=true;
  }
  p[flag]=true;return true;
 });}
 const matches=id=>{const p=progress();return eligible()&&p.arrived===true&&p.frontEntered===true&&p.prepared===true&&!p.wonRun&&typeof id==='string'&&!!id&&p.pending?.runId===id;};
 function begin(){return edit((_,p)=>{if(!p.prepared||!p.frontEntered||p.wonRun||locationState().scene!==front)throw Error('請先聽完江岸三段交代。');p.pending??={runId:crypto.randomUUID()};return p.pending.runId;});}
 function cancel(id){return edit((_,p)=>{if(!id||p.pending?.runId!==id||p.wonRun)return false;delete p.pending;return true;});}
 function settle(id,outcome,coins){
  if(!eligible()||!id||!['victory','retreat','defeat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;
  const p=progress();if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;
  return edit((s,d)=>{if(!matches(id))return false;if(outcome==='victory')d.wonRun=id;d.last={runId:id,outcome};delete d.pending;SharedWallet.init(s).coins=coins;return true;});
 }
 function land(id,outcome){const p=progress();if(!eligible()||p.last?.runId!==id||p.last.outcome!==outcome)return false;const s=locationState();s.scene=outcome==='victory'?front:camp;s.active=null;localStorage.setItem(cityKey,JSON.stringify(s));return true;}
 return {origin,camp,front,eligible,progress,won,arrive,reach,advance,matches,begin,cancel,settle,land};
})();
window.BajunParleyUI=(()=>{
 let api,busy=false;
 const m=BajunParley,{origin,camp,front,eligible,progress,won}=m,prefix='bajun-parley:';
 const ownsScene=name=>[camp,front].includes(name)&&eligible()&&progress().arrived===true&&(name===camp||progress().frontEntered===true);
 const completed=()=>{const p=progress();return ownsScene(camp)&&won(p)&&p.released===true&&p.assured===true&&p.agreed===true&&p.reported===true;};
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,flag)=>api.talk(lines,prefix+flag);
 function departurePoint(){
  if(!eligible())return null;
  return ['赴巴郡',75,73,()=>{
   if(!eligible()||api.state.scene!==origin)return;
   api.menu('沿東路赴巴郡江營','雒城發出的東路文書由此跟進，北路另待回報。可稍後啟程，或自江營原路返回。',[
    ['確認赴江營',()=>{if(!eligible()||api.state.scene!==origin)return;m.arrive();api.go(camp);}],
    ['稍後再去',()=>{}]
   ]);
  }];
 }
 function enterFront(){
  if(!ownsScene(camp)||api.state.scene!==camp)return;
  api.menu('步行前往巴郡江岸','由江營走岸路，不搭船越江、不進巴郡城。',[
   ['確認赴江岸',()=>{if(!ownsScene(camp)||api.state.scene!==camp)return;m.reach();api.go(front);}],
   ['暫留江營',()=>{}]
  ]);
 }
 function challenge(){api.menu('巴郡江岸水域交鋒','只在城外接戰，可退回江營整隊。若原設背水陣，本場暫不啟用，原有陣位不變。',[
  ['開始作戰',start],['稍作整備',()=>{}]
 ]);}
 function start(){
  if(!ownsScene(front)||api.state.scene!==front||busy||!progress().prepared||won())return;
  let run;const g=FiveVFiveGame;
  try{
   const s=g.read();
   if(s.battle){
    const id=s.battle.bajunParley?.runId,p=progress();
    if(id&&(id===p.pending?.runId||id===p.last?.runId)){location.href='index.html?campaign=1';return;}
    throw Error('請先結束目前戰鬥。');
   }
   if(s.journey)throw Error('請先完成目前行程。');
   run=m.begin();g.beginBajunParley(run);api.end();busy=true;location.href='index.html?campaign=1';
  }catch(e){busy=false;if(run&&!g.read().battle?.bajunParley)m.cancel(run);api.notice('尚未進入戰鬥：'+e.message);}
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const p=progress();
  if(name===camp){
   const points=[['回軍帳',49,91,()=>api.go(origin)],['赴江岸',51,45,enterFront]];
   if(won(p)&&p.agreed===true)points.push(['東路回報',79,52,()=>p.reported?say('軍吏','巴郡東路已記回報；不是北路回報，不重登。'):talk([
    ['劉備','放人、照約安置守軍，北岸送糧渡口也已問明。先把這封實情送報。'],
    ['軍吏',window.MachaoLetterUI?.completed()===true?'此是巴郡東路的回報；葭萌北路先前的回報留在另一冊。':'此是巴郡東路的回報，與葭萌北路分冊；北路還未回報。']
   ],'reported')]);
   return {image:'巴郡江營-v1.webp',points};
  }
  const points=[['回江營',50,91,()=>api.go(camp)]];
  if(!p.briefed)points.push(['蜀軍前鋒',26,37,()=>talk([
   ['蜀軍前鋒','嚴將軍在城上，我們人在江邊。'],
   ['蜀軍前鋒','借來的船總不能擱到明年。']
  ],'briefed')]);
  else if(!p.warned)points.push(['嚴顏',35,54,()=>talk([
   ['嚴顏','這裡可有斷頭將軍，沒有因一句喝斥便開門的將軍。'],
   ['旁白','城門不通，前鋒只接江岸一路。']
  ],'warned')]);
  else if(!p.prepared)points.push(['軍吏',69,60,()=>talk([
   ['軍吏','攻守只在城外。'],
   ['軍吏','若不得手便先退江營，不把不能回的人留在城門下。']
  ],'prepared')]);
  else if(!won(p))points.push(['迎敵',35,54,challenge]);
  else if(!p.released)points.push(['鬆繩',35,54,()=>talk([
   ['蜀軍前鋒','把繩解了。我在你的位置，也先護住城民。'],
   ['蜀軍前鋒','路願不願指，由你自己答。']
  ],'released')]);
  else if(!p.assured)points.push(['安置守軍',69,60,()=>talk([
   ['軍吏','守城的人就地分冊安置，城民照舊，不徵私糧。'],
   ['蜀軍前鋒','昨夜值名不作追究，也不以此要你開城。']
  ],'assured')]);
  else points.push(['嚴顏',35,54,()=>p.agreed?say('嚴顏','北岸渡口的事已交代。我願協助，編隊由你在編輯所安排。'):talk([
   ['嚴顏','我指北岸能送糧的渡口。但守城的人要安置，不要追究昨夜的值名。'],
   ['嚴顏','既已應允，我本人願意協助；不用替我把人列進你現有軍陣。']
  ],'agreed')]);
  return {image:'巴郡江岸-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const a=api.state.active,flag=action.slice(prefix.length);
  if(a?.action!==action||a.index!==a.lines.length-1||!m.advance(flag))throw Error('請先完成巴郡現地的交代。');
  api.end();api.render();
  if(flag==='agreed')api.notice('嚴顏同意協助，可在編輯所自行配置。現有上陣武將不變。請原路回江營。');
  if(flag==='reported')api.notice('巴郡東路已回報；葭萌北路另冊，不因本次回報而改變。');
  return true;
 }
 return {install:c=>api=c,ownsScene,departurePoint,scene,finish,completed};
})();
