'use strict';
{
 const previous=()=>{
  const p=window.WuduRegistersUI?.result();
  return p?.runId&&p.chencangRun&&p.registers==='separate-wudu-and-yinping'&&p.orders==='wuzhang-message-filed'?
   {runId:p.runId,chencangRun:p.chencangRun,registers:p.registers,orders:p.orders}:null;
 };
 const branches={withdraw:{label:'完整交班，先撤傷兵與糧戶',steps:['wounded','households']},hold:{label:'保住營地，先交前線協守之令',steps:['receive','watch']}};
 const lines={
  jiang:[['姜維','敵旗還在北坡。丞相昨夜燈比前天短，諸營都看得見，有人不敢問。']],
  kongming:[['諸葛亮','若我走不完，路不會少一尺。逐營核查，將我的軍令交到能接的人手上，不許借我的名字叫傷兵勉強出征。']],
  historian:[['史官','槍戟散去，印盒還在燈下。外頭的人等最後一道口令，紙上先留一行給未到的軍報。']],
  withdraw:[['交班軍吏','先照料傷兵與糧戶。須逐項確認回營；只選這道令不作已撤完。']],
  hold:[['交班軍吏','先交前線協守之令。須核接令與實際換哨；只選這道令不作已守成。']],
  wounded:[['遣送軍吏','傷兵已沿後路隨擔架隊回營，點名完畢。糧戶仍另點。']],
  households:[['糧戶聯絡人','糧戶與車隊已自後路退到營外接應點。如期回營的名單已交。']],
  receive:[['後軍軍吏','留守隊已親收協守令；末班守望尚要另交。']],
  watch:[['值守官','夜哨已交接，守望只限秋營所在防線，不往營外追戰。']],
  finishWithdraw:[['姜維','各軍已按冊還營，留未竟事在軍簿，沒有把今夜寫成虛構的勝報。']],
  finishHold:[['姜維','營火留到天亮，交替值守。這一分留存的地勢由後軍接手，不等同一統。']]
 };
 const branch=p=>Object.hasOwn(branches,p.decision)?branches[p.decision]:null;
 const matches=(p,k)=>p.proof?.[k]?.runId===p.wonRun&&p.proof?.[k]?.decision===p.decision;
 const closureKey=p=>p.decision==='withdraw'?'finishWithdraw':'finishHold';
 const steps=(p)=>branch(p)?.steps||[];
 window.WuzhangHandover=window.WuzhangHandoverUI=createNorthernPass({
  id:'wuzhangHandover',title:'五丈原燈',origin:'武都山道',front:'五丈原・秋營',image:'五丈原・秋營-v1.webp',start:'beginWuzhangHandover',
  departLabel:'赴五丈原秋營',departPoint:[70,64],departConfirm:'確認赴五丈原秋營',travel:'武都、陰平分冊已覆報。可聽五丈原軍令赴營，也可暫緩；原路可回。',
  back:'原路返武都山道',encounter:'實戰只守當前整軍線。戰果不作交班，也不作一統。',
  done:'五丈原燈完成：本次交班已按實際簿記封存。可向交班軍吏另問渭水驛路。',previous,
  prepared:p=>!!p&&p.jiang===p.prior.runId&&p.kongming===p.prior.runId,
  receipt:p=>p.last.order===null,
  phase(p,win){
   if(p.jiang!==p.prior.runId)return 'jiang';
   if(p.kongming!==p.prior.runId)return 'kongming';
   if(!win)return 'battle';
   if(p.historian!==p.wonRun)return 'historian';
   if(!branch(p)||steps(p).some(k=>!matches(p,k)))return 'decision';
   return p.closed?.runId===p.wonRun&&p.closed?.decision===p.decision?'closed':'final';
  },
  accept(p,phase,key){
   if(['jiang','kongming','historian'].includes(phase))return key===phase;
   if(phase==='decision'){
    if(Object.hasOwn(branches,key))return key!==p.decision&&!steps(p).some(k=>matches(p,k));
    return steps(p).includes(key)&&!matches(p,key);
   }
   return phase==='final'&&key===closureKey(p);
  },
  lines:key=>lines[key],
  record(p,k){
   if(k==='jiang'||k==='kongming')p[k]=p.prior.runId;
   else if(k==='historian')p[k]=p.wonRun;
   else if(Object.hasOwn(branches,k)){p.decision=k;p.proof={};}
   else if(steps(p).includes(k))(p.proof??={})[k]={runId:p.wonRun,decision:p.decision};
   else p.closed={runId:p.wonRun,decision:p.decision};
  },
  result:p=>({wuduRun:p.prior.runId,runId:p.wonRun,ending:p.decision,handover:p.decision==='withdraw'?'wounded-and-households-accounted':'orders-received-and-watch-confirmed'}),
  points(phase,p,{talk,choice,battle,note}){
   if(phase==='jiang')return [['姜維',27,51,()=>talk('jiang')]];
   if(phase==='kongming')return [['諸葛亮',80,48,()=>talk('kongming')]];
   if(phase==='battle')return [['守秋營整軍線',53,60,battle]];
   if(phase==='historian')return [['史官',80,48,()=>talk('historian')]];
   if(phase==='decision'){
    const points=[],choose=(k,x,y)=>[k==='withdraw'?'先撤傷兵糧戶':'先交協守令',x,y,()=>choice(k,branches[k].label,'未核交接證明前仍可另議，完成證據後不重寫真正已行的交接。')];
    const locked=steps(p).some(k=>matches(p,k));
    if(!locked&&p.decision!=='withdraw')points.push(choose('withdraw',27,68));
    if(!locked&&p.decision!=='hold')points.push(choose('hold',75,67));
    const checks={wounded:['點已返傷兵',27,51],households:['點已返糧戶',80,48],receive:['核後軍接令',80,48],watch:['核換哨',27,51]};
    for(const k of steps(p))if(!matches(p,k))points.push([...checks[k],()=>talk(k)]);
    return points;
   }
   if(phase==='final')return [['姜維確認交班',53,60,()=>talk(closureKey(p))]];
   return [...[window.WeiwaterUI?.departurePoint()].filter(Boolean),['讀封存交班簿',80,48,()=>note('史官',p.decision==='withdraw'?'傷兵、糧戶已點收。軍簿仍保留未完成的事情。':'接令及交哨已核。後軍只接守本營防線，不等同一統。')]];
  }
 });
}
