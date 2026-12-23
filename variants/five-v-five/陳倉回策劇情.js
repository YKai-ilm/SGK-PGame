'use strict';
{
 const records={supply:'water-route-holds',rescue:'ridge-recovered-water-unsettled'};
 const previous=()=>{
  if(window.EmptyCityEpisode?.readyForChencang()===false)return null;
  const p=window.JietingPlansUI?.result();
  return p?.runId&&p.qishanRun&&Object.hasOwn(records,p.order)&&records[p.order]===p.supplyRecord?{runId:p.runId,qishanRun:p.qishanRun,order:p.order,supplyRecord:p.supplyRecord}:null;
 };
 const lines={
  messenger:[['守門信使','郝昭的回信只有四字：各守其城。城外日冷，久耗先耗的是運糧民夫。']],
  jiang:[['姜維','不把前一關能用的車都拖進陳倉。這一關打到能收軍之處就停，不必拿城門作勝負的唯一憑據。']],
  withdraw:[['前軍軍士','已循城外西側原路退到能守的補給線。只收回本軍，未進城，也沒有接收城印。']],
  report:[['軍吏','陳倉城印未易手。沿西道的武都、陰平另有鄉人送出告示，可先看通行與安民條件。']]
 };
 window.ChencangReturn=window.ChencangReturnUI=createNorthernPass({
  id:'chencangReturn',title:'陳倉回策',origin:'街亭石口',front:'陳倉城外',image:'陳倉城外-v1.webp',start:'beginChencangReturn',
  departLabel:'改道赴陳倉',departPoint:[76,65],departConfirm:'確認改走陳倉',travel:'街亭軍吏已登記路與糧。先循後勤線返漢中整隊再轉陳倉；不沿街亭舊前線硬催。可暫緩。',
  back:'循原後路回街亭',encounter:'只擊退城外追軍並保住撤路。拒絕入城久耗；也可暫緩整備。',
  done:'陳倉回策完成：收軍後已覆報，城印未易手；武都、陰平仍只是告示。',previous,
  prepared:p=>!!p&&p.messenger===p.prior.runId&&p.jiang===p.prior.runId&&p.supply===p.prior.supplyRecord,
  receipt:p=>p.last.order===null,
  phase(p,win){
   if(p.messenger!==p.prior.runId)return 'messenger';
   if(p.jiang!==p.prior.runId)return 'jiang';
   if(p.supply!==p.prior.supplyRecord)return 'supply';
   if(!win)return 'battle';
   if(p.withdraw!==p.wonRun)return 'withdraw';
   return p.report===p.wonRun?'closed':'report';
  },
  accept:(_p,phase,key)=>phase===key&&['messenger','jiang','supply','withdraw','report'].includes(key),
  lines(k,p){
   if(k!=='supply')return lines[k];
   return [['軍吏',p.prior.order==='supply'?'街亭井口與後線可接，保留寬的補給線給後軍，不動民夫車。':'街亭前哨已接回，水線還不穩；先重列可用補給，缺的車不向民夫追要。']];
  },
  record(p,k){p[k]=k==='supply'?p.prior.supplyRecord:k==='withdraw'||k==='report'?p.wonRun:p.prior.runId;},
  result:p=>({jietingRun:p.prior.runId,runId:p.wonRun,field:'withdrawn-no-seal',supplyRecord:p.supply}),
  points(phase,_p,{talk,choice,battle,note}){
   const gate=['看城門',52,26,()=>note('旁白','遠處城門仍閉；此處只走城外。')];
   return [gate,...(phase==='closed'?[...[window.WuduRegistersUI?.departurePoint()].filter(Boolean)]:[]),...({
    messenger:[['守門信使',20,48,()=>talk('messenger')]],
    jiang:[['姜維（軍務）',77,49,()=>talk('jiang')]],
    supply:[['核後勤簿',54,57,()=>talk('supply')]],
    battle:[['迎城外追軍',77,49,battle]],
    withdraw:[['轉入可守補給線',77,49,()=>choice('withdraw','回撤補給線','從城外田徑收軍；不入城，也不當作接收印信。')],
     ['核城周狀況',54,57,()=>note('軍吏','勝了追軍而已；先護送隊伍走回可守之處，再發本次報告。')]],
    report:[['軍吏覆報',54,57,()=>talk('report')]],
    closed:[['重讀收軍簿',54,57,()=>note('軍吏','隊伍與補給線已核，並未得城。')]]
   })[phase]];
  }
 });
}
