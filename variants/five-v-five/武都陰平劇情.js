'use strict';
{
 const previous=()=>{
  const p=window.ChencangReturnUI?.result();
  return p?.runId&&p.jietingRun&&p.field==='withdrawn-no-seal'&&['water-route-holds','ridge-recovered-water-unsettled'].includes(p.supplyRecord)?
   {runId:p.runId,jietingRun:p.jietingRun,supplyRecord:p.supplyRecord}:null;
 };
 const lines={
  guide:[['地方嚮導','兩地有路相通，不是一個郡署。願交管前要說清，哪一路留本地人護村，哪一路讓外軍行糧。']],
  officer:[['參軍','若郭淮壓過界，先讓百姓避到官道外。義軍有權守路，不得私分民田。']],
  wudu:[['武都簿吏','這是武都的分冊。外軍行糧循這條路，護村仍由本地人安排。這冊不代陰平簽。']],
  yinping:[['陰平簿吏','陰平另留一冊。接通山口不等於合併郡署，出入與護村各照本地簿。']],
  report:[['郡吏','武都一冊、陰平一冊，山口留夜燈方便往來。五丈原的軍令已送到，不再催兩地臨時湊兵。']]
 };
 const two=p=>p.wudu===p.wonRun&&p.yinping===p.wonRun;
 window.WuduRegisters=window.WuduRegistersUI=createNorthernPass({
  id:'wuduRegisters',title:'武都陰平',origin:'陳倉城外',front:'武都山道',image:'武都山道-v1.webp',start:'beginWuduRegisters',
  departLabel:'赴武都山道',departPoint:[76,64],departConfirm:'確認循西道赴武都',travel:'陳倉收軍覆報完成，可沿西道去看武都、陰平安民告示；不進陳倉也不替兩地交印。',
  back:'原路返陳倉城外',encounter:'只守兩地連絡山道。郭淮退走才可照會兩冊，並非占領郡署。',
  done:'武都陰平完成：兩地分冊已核，五丈原軍令僅是後續交代，不加徵。',previous,
  prepared:p=>!!p&&p.guide===p.prior.runId&&p.officer===p.prior.runId,
  receipt:p=>p.last.order===null,
  phase(p,win){
   if(p.guide!==p.prior.runId)return 'guide';
   if(p.officer!==p.prior.runId)return 'officer';
   if(!win)return 'battle';
   if(!two(p))return 'registers';
   return p.report===p.wonRun?'closed':'report';
  },
  accept(p,phase,key){
   if(phase==='registers')return (key==='wudu'||key==='yinping')&&p[key]!==p.wonRun;
   return ['guide','officer','report'].includes(key)&&phase===key;
  },
  lines:key=>lines[key],
  record(p,k){p[k]=['guide','officer'].includes(k)?p.prior.runId:p.wonRun;},
  result:p=>({chencangRun:p.prior.runId,runId:p.wonRun,registers:'separate-wudu-and-yinping',orders:'wuzhang-message-filed'}),
  points(phase,p,{talk,choice,battle,note}){
   if(phase==='guide')return [['地方嚮導',26,43,()=>talk('guide')]];
   if(phase==='officer')return [['參軍',74,48,()=>talk('officer')]];
   if(phase==='battle')return [['山道迎敵',51,55,battle]];
   if(phase==='registers'){
    const points=[];
    if(p.wudu!==p.wonRun)points.push(['核武都冊',26,43,()=>choice('wudu','核對武都冊','核武都的通行及護村，不代陰平。')]);
    if(p.yinping!==p.wonRun)points.push(['核陰平冊',74,48,()=>choice('yinping','核對陰平冊','核陰平的通行及護村，不代武都。')]);
    return points;
   }
   if(phase==='report')return [['郡吏覆報',51,55,()=>talk('report')]];
   return [...[window.WuzhangHandoverUI?.departurePoint()].filter(Boolean),['重讀兩地冊',51,55,()=>note('郡吏','兩冊各自保留。山口夜燈不等於同一郡署。')]];
  }
 });
}
