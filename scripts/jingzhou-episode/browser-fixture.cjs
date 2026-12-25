'use strict';
const seed=require('../jingshu-episode/browser-fixture.cjs');
module.exports=async(p,id)=>{await seed(p);await p.evaluate(id=>{
 const k='sgk-swallow-interface-preview-v1',s=JSON.parse(localStorage.getItem(k)),e=s.storyEvents;
 Object.assign(e,{jiangkouAlliance:{phase:'recorded'},fuchengGarrison:{phase:'accepted'},
 jiamengRelief:{arrived:true,briefed:true,warned:true,guardChecked:true,wonRun:'old142',last:{runId:'old142',outcome:'victory'},folkChecked:true,crossingReported:true,closed:true},
 luochengSignal:{arrived:true,briefed:true,guardChecked:true,wonRun:'old143',last:{runId:'old143',outcome:'victory'},medicBriefed:true,fate:'recovering',fateRun:'old143',route:'rescue',treatedRun:'old143'},
 luochengConference:{arrived:true,briefed:true,ordered:true,northSent:true,eastSent:true,closed:true},
 bajunParley:{arrived:true,frontEntered:true,briefed:true,warned:true,prepared:true,wonRun:'old151',last:{runId:'old151',outcome:'victory'},released:true,assured:true,agreed:true,reported:true},
 machaoLetter:{arrived:true,briefed:true,heard:true,signed:true,horsesLogged:true,agreed:true,northReport:true},
 chengduSeal:{arrived:true,heard:true,briefed:true,marketMarked:true,granaryMarked:true,wonRun:'old153',last:{runId:'old153',outcome:'victory'},witnessed:true,sealPlaced:true,closed:true},
 yangpingFreight:{arrived:true,heard:true,scouted:true,wonRun:'old161',last:{runId:'old161',outcome:'victory'},convoyChecked:true,lampChecked:true,closed:true},
 dingjunOrders:{arrived:true,observed:true,briefed:true,leftOrder:true,rightOrder:true,wonRun:'old162',last:{runId:'old162',outcome:'victory'},leftReport:'old162',rightReport:'old162',deathReport:'old162',casualty:{name:'夏侯淵',status:'deadConfirmed',runId:'old162'},closed:'old162'},
 hanshuiCamp:{arrived:true,heard:true,ordered:true,frontChecked:true,storesChecked:true,wonRun:'old163',last:{runId:'old163',outcome:'victory'},withdrawalReport:'old163',jingzhouLetter:'old163'}});
 if(id==='white')e.xiangfanLetters={arrived:true,heard:true,instructed:true,cityLetter:true,ferryLetter:true,wonRun:'old171',last:{runId:'old171',outcome:'victory'},routeReport:'old171',jingzhouReport:'old171'};
 localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('sgk-swallow-xuzhou-story-v1',JSON.stringify({scene:id==='white'?'襄樊外圍':'漢水蜀營',flags:{},history:[],active:null}));
 },id);};
