'use strict';
{
 const orders={supply:'先保井口與撤路',rescue:'先接回山脊前哨與散兵'};
 const orderValid=k=>Object.hasOwn(orders,k);
 const previous=()=>{
  const p=window.QishanExpeditionUI?.result();
  return p?.recruit==='姜維'&&p.runId&&p.accordRun?{runId:p.runId,accordRun:p.accordRun}:null;
 };
 const lines={
  ping:[['王平','低處的水可用，高處看得遠。若兩處只顧一處，信跑不過去，後軍還以為有路。']],
  blessing:[['諸葛亮','這關不先寫勝負。選好先護哪條路，戰報到手再定下一處能帶多少糧。']],
  supply:[['王平','令水隊先照看井口與撤路。山脊可先觀望，不當成已接回。']],
  rescue:[['王平','先讓前隊去接山脊前哨。低路井口仍要查，不能先當糧路已穩。']],
  wellReply:[['王平','水隊和後軍都能對上旗號，先護送缺水的前鋒，留這條路給後續軍糧。']],
  ridgeReply:[['王平','前哨找回，水線仍不穩。人全隊，糧不能追，先回漢中重列下一關的補給。']],
  report:[['軍吏','街亭留下的路與糧都要登記。讓傷兵先返漢中休整；下回走陳倉，不沿這條線硬催。']]
 };
 const verified=p=>p.confirmed?.runId===p.wonRun&&p.confirmed?.order===p.order;
 window.JietingPlans=window.JietingPlansUI=createNorthernPass({
  id:'jietingPlans',title:'街亭兩策',origin:'祁山南口',front:'街亭石口',image:'街亭石口-v1.webp',start:'beginJietingPlans',initial:{emptyCityVersion:1},
  departLabel:'赴街亭',departPoint:[74,47],departConfirm:'確認赴街亭',travel:'祁山軍籍已核，沿山道去街亭石口，也可稍後，不重新改動姜維編隊。',
  back:'原路回祁山',encounter:'按本次選定路線接戰；普通撤退或落敗只回祁山，回來還可重新部署。',
  done:'街亭兩策完成：已核本次護路與補給會報。陳倉是後續另議，不在這裡直接出征。',previous,
  prepared:p=>!!p&&p.ping===p.prior.runId&&p.blessing===p.prior.runId&&orderValid(p.order),
  receipt:p=>p.last.order===p.order,
  phase(p,win){
   if(p.ping!==p.prior.runId)return 'ping';
   if(p.blessing!==p.prior.runId)return 'blessing';
   if(!win)return p.order?'battle':'plan';
   if(!verified(p))return 'reply';
   return p.report===p.wonRun?'closed':'report';
  },
  accept(p,phase,key){
   if(phase==='battle'||phase==='plan')return !p.pending&&orderValid(key)&&key!==p.order;
   if(phase==='reply')return key===(p.order==='supply'?'wellReply':'ridgeReply');
   return phase!=='closed'&&phase===key&&Object.hasOwn(lines,key);
  },
  lines:key=>lines[key],
  record(p,k){
   if(orderValid(k))p.order=k;
   else if(k==='wellReply'||k==='ridgeReply')p.confirmed={runId:p.wonRun,order:p.order};
   else p[k]=k==='report'?p.wonRun:p.prior.runId;
  },
  result:p=>({qishanRun:p.prior.runId,runId:p.wonRun,order:p.order,supplyRecord:p.order==='supply'?'water-route-holds':'ridge-recovered-water-unsettled'}),
  points(phase,p,{talk,choice,battle,note}){
   if(phase==='ping')return [['王平',50,56,()=>talk('ping')]];
   if(phase==='blessing')return [['諸葛亮',50,56,()=>talk('blessing')]];
   if(phase==='plan'||phase==='battle'){
    const list=[];
    if(p.order!=='supply')list.push(['保井口與撤路',27,51,()=>choice('supply',orders.supply,'先護水線。尚未接戰前可改派，戰後不重寫本場命令。')]);
    if(p.order!=='rescue')list.push(['接山脊前哨',77,43,()=>choice('rescue',orders.rescue,'先接散兵。尚未接戰前可改派，戰後不重寫本場命令。')]);
    if(phase==='battle')list.push(['迎敵',50,56,battle]);
    return list;
   }
   if(phase==='reply')return p.order==='supply'?[['核井口撤路',27,51,()=>talk('wellReply')]]:[['核山脊前哨',77,43,()=>talk('ridgeReply')]];
   if(phase==='report')return [['軍吏會報',50,56,()=>talk('report')]];
   return [...[window.ChencangReturnUI?.departurePoint()].filter(Boolean),['看街亭會報',50,56,()=>note('軍吏','已記本次護路，不靠重讀再發戰果。')]];
  }
 });
}
