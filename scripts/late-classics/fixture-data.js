'use strict';
(function(root,factory){const f=factory();if(typeof module==='object'&&module.exports)module.exports=f;else root.LateClassicFixture=f;})(typeof window==='object'?window:globalThis,()=>function(id,branch='rescue',watchLoss=false){
 const map=a=>Object.fromEntries(['關羽','關平','周倉'].map((n,i)=>[n,a[i]])),run='trial-173',y='trial-183',ticket='trial-182',r='trial-192',n='trial-194',a='trial-195',q='trial-201',j='trial-202',c='trial-203',w='trial-204';
 const carry=branch==='loss'?{path:'loss',jingzhou:branch,fates:map(['dead','dead','dead']),sources:map(['rear-guan-fall','rear-ping-fall','rear-zhou-fall'])}:branch==='captives'?{path:'prison',jingzhou:branch,fates:map(['captured','captured','rescued']),sources:map(['post-guan-witness','post-ping-witness','post-zhou-return'])}:{path:'river',jingzhou:branch,fates:map(['rescued','captured','rescued']),sources:map(['river-guan-medical','river-ping-prison-list','river-zhou-medical'])};
 const win=runId=>({wonRun:runId,last:{runId,outcome:'victory'}}),returned=branch==='loss'?[]:branch==='captives'?['關羽','關平']:['關平'];
 const handoff={caseRun:run,yilingRun:y};
 const ev={
  xiangfanLetters:{arrived:true,heard:true,instructed:true,cityLetter:true,ferryLetter:true,...win('trial-171'),routeReport:'trial-171',jingzhouReport:'trial-171'},
  jiangkouRollCall:{arrived:true,ferrymanHeard:true,listAsked:true,entries:Object.fromEntries(['關羽','關平','周倉'].map(n=>[n,{state:'待查',match:'未合',checked:true}])),closed:'ferry-liaison-readback-v1'},
  maichengRoutes:{arrived:true,ferrymanHeard:true,liaisonHeard:true,reported:true,...win(run),closed:{runId:run,...carry}},
  chengduAccession:{status:'ceremonyRecorded',runId:run,jingzhou:branch},
  langzhongWatch:{runId:run,jingzhou:branch,heard:true,briefed:true,route:watchLoss?'keep':'change',ticket,closed:ticket,...(watchLoss?{watchFirst:ticket,watchSecond:ticket,result:{subject:'張飛',status:'deadConfirmed',expedition:'otherAppointment',ticket}}:{aliveSeen:ticket,medicalNote:ticket,result:{subject:'張飛',status:'rescued',expedition:'convalescing',ticket}})},
  yilingRetreat:{caseRun:run,branch,watchTicket:ticket,watchStatus:watchLoss?'deadConfirmed':'rescued',heard:true,ordered:true,trailChecked:true,...win(y),retreatTaken:y,rearCount:y,branchReport:y,closed:y,...(returned.length?{recovered:Object.fromEntries(returned.map(n=>[n,y]))}:{lossChecked:y})},
  baidiTestament:{...handoff,branch,careHeard:y,mandateSpoken:y,mandateReceived:y,sealChecked:y,recorded:y,succession:'劉禪'},
  southernDecrees:{arrived:true,handoff,heard:true,advised:true,sent:{east:'wu-eastern-crossing',south:'nanzhong-mountain-post'},closed:'separate-dispatches-read-back-v1'},
  lushuiTriage:{handoff,replies:{south:'mountain-post-escort-request'},arrived:true,medicalBrief:true,civilBrief:true,guideChecked:true,...win(r),patientBoatRun:r,guideReleaseRun:r,closed:r},
  oldPostParole:{arrived:true,lushuiRun:r,proofs:{first:'rout-record-and-name',second:'guide-route-and-post-ledger'},released:{first:'first-release-to-fields',second:'second-release-route-explained'},heardMeng:true,heardZhuge:true,closed:'meng-huo-declined-surrender-record-v1'},
  nanzhongReunion:{previousLushuiRun:r,arrived:true,thirdTrack:true,fourthCrossing:true,envoyReceived:true,gateCleared:true,injuriesAgreed:true,...win(n),stockadeInjured:n,shuInjured:n,withdrawalLogged:n,guideExchange:n,sixthRelease:n,closed:n},
  southernAccord:{previousReunionRun:n,arrived:true,heardMeng:true,dividedCamps:true,musteringSeen:true,...win(a),retreatConfirmed:a,proofs:Object.fromEntries(Object.entries({ferry:'local-ferry-self-governed',passage:'no-requisition-by-emblem',ledgers:'dual-ledgers-south-and-chengdu'}).map(([k,v])=>[k,{id:v,runId:a}])),mengConsent:a,closed:a},
  qishanExpedition:{accordRun:a,mustering:a,clerk:a,...win(q),consent:q,enlisted:q},
  jietingPlans:{prior:{runId:q,accordRun:a},ping:q,blessing:q,order:'supply',...win(j),last:{runId:j,outcome:'victory',order:'supply'},confirmed:{runId:j,order:'supply'},report:j},
  chencangReturn:{prior:{runId:j,qishanRun:q,order:'supply',supplyRecord:'water-route-holds'},messenger:j,jiang:j,supply:'water-route-holds',...win(c),last:{runId:c,outcome:'victory',order:null},withdraw:c,report:c},
  wuduRegisters:{prior:{runId:c,jietingRun:j,supplyRecord:'water-route-holds'},guide:c,officer:c,...win(w),last:{runId:w,outcome:'victory',order:null},wudu:w,yinping:w,report:w}
 };
 const sequence=['yilingRetreat','baidiTestament','southernDecrees','lushuiTriage','oldPostParole','nanzhongReunion','southernAccord','qishanExpedition','jietingPlans','chencangReturn','wuduRegisters','wuzhangHandover'];
 for(const k of sequence.slice(sequence.indexOf(id)))delete ev[k];
 if(id==='lushuiTriage')ev.lushuiTriage={handoff,replies:{south:'mountain-post-escort-request'}};
 return {events:ev,carry,handoff,branch};
});
