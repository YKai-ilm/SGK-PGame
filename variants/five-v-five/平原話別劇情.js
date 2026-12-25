'use strict';
window.PingyuanUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='pingyuan-farewell:';
 const town='平原城內',road='平原驛道',camp='北平軍營';
 const phases=['arrived','settled','parted','heard'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.pingyuanFarewell||{};
 const index=(p=progress())=>phases.indexOf(p.phase);
 const eligible=()=>{
  if(window.WhiteWolf?.eligible()!==true)return false;
  const p=WhiteWolf.progress();
  return p.reported===true&&p.checked===true&&typeof p.wonRun==='string'&&!!p.wonRun;
 };
 const ownsScene=name=>eligible()&&index()>=0&&(name===town||name===road);
 const move=n=>()=>api.go(n);
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,phase)=>api.talk(lines,prefix+phase);
 function travel(){
  if(!eligible()||api.state.scene!==camp)return;
  if(FiveVFiveGame.read().battle||FiveVFiveGame.read().journey){api.notice('請先結束目前的戰鬥或行程。');return;}
  api.menu('平原話別','白狼坡名冊已交。可往平原先入城安置；這是本段行旅，不開啟驛站或共用地圖路線。',[
   ['確認赴平原',()=>{
    if(!eligible()||api.state.scene!==camp||FiveVFiveGame.read().battle||FiveVFiveGame.read().journey)return;
    if(index()>=0){api.go(town);return;}
    talk([['劉備','名冊已覆核，邊民也有了著落。我們先到平原落腳，再往城外驛道拜會公孫將軍。'],
          ['旁白','一行離開北平軍營，先到平原城內，未往城外驛道。']],'arrived');
   }],
   ['稍後再去',()=>{}]
  ]);
 }
 function campPoint(){return eligible()?['赴平原',83,69,travel]:null;}
 function cityGate(){
  api.menu('平原城門','步行可到城外驛道。若要回北平軍營，可循本段行旅原路。',[
   ['出城往平原驛道',move(road)],['沿原路返北平軍營',move(camp)],['留在城內',()=>{}]
  ]);
 }
 function scene(name){
  if(!ownsScene(name))return null;
  const phase=index();
  if(name===town)return {image:'平原城內-v1.webp',points:[
   ['城門',50,88,cityGate],
   ['布告',22,50,()=>say('告示',phase===3?'驛卒的徐州口信已收到；城外驛道仍可往返。':'從城門出城，沿驛道可到歇腳處。')]
  ]};
  const points=[
   ['回城內',23,69,move(town)],
   ['歇腳處',76,54,()=>say('驛道',phase===3?'白馬軍已離開歇腳處。驛道仍可往返。':'沿來時的路可走回平原城。')],
   ...[window.XuzhouReliefUI?.departurePoint()].filter(Boolean)
  ];
  if(phase===0)points.push(['公孫瓚',37,52,()=>talk([
   ['公孫瓚','這回你守住的是人，不是山口。平原的安置就交給你。'],
   ['劉備','備會按名冊安置各戶，傷病的先在城裡歇腳。']
  ],'settled')]);
  if(phase===1)points.push(['趙雲',28,40,()=>talk([
   ['趙雲','我暫不能離開白馬軍。你若往南，記得先問渡口可還開著。'],
   ['劉備','子龍珍重。你既仍有軍務，今日就此話別，不必為我改道。']
  ],'parted')]);
  if(phase===2)points.push(['驛卒',72,40,()=>talk([
   ['驛卒','徐州北面來了許多難民。有人認得當年護糧的旗，請你去城裡見陶使君。'],
   ['劉備','口信我已收到。待把平原的事安頓好，再商量去向。']
  ],'heard')]);
  window.BeihaiRescueUI?.augment(name,points);return {image:'平原驛道-v1.webp',points};
 }
 function finish(action){
  if(!action?.startsWith(prefix))return false;
  const phase=action.slice(prefix.length),next=phases.indexOf(phase),active=api.state.active,s=read(),before=index(s.storyEvents?.pingyuanFarewell||{});
  if(!eligible()||next<0||api.state.scene!==(next===0?camp:road)||
    (before!==next-1&&before!==next)||active?.action!==action||active.index!==active.lines.length-1)
   throw Error('請先依平原行程完成交接。');
  if(before!==next){
   s.storyEvents.pingyuanFarewell={...s.storyEvents.pingyuanFarewell,phase,...(phase==='heard'?{beihaiVersion:1}:{})};
   localStorage.setItem(key,JSON.stringify(s));
  }
  if(phase==='arrived'){api.go(town);return true;}
  api.end();api.render();
  if(phase==='heard')api.notice('平原話別已完成，徐州口信已記下。先在驛道聽太史慈求援、完成北海交接，再選「赴徐州」；隨時可回平原整備。');
  return true;
 }
 return {install:c=>api=c,eligible,progress,ownsScene,campPoint,scene,finish,completed:()=>eligible()&&index()===3};
})();
