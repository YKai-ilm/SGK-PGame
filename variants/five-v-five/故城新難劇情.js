'use strict';
window.XuzhouReliefUI=(()=>{
 let api;
 const key='sgk-swallow-interface-preview-v1',prefix='xuzhou-relief:',north='徐州北門',road='平原驛道',town='內城';
 const phases=['arrived','clerk','tao','listed'];
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}');
 const progress=()=>read().storyEvents?.xuzhouRelief||{};
 const index=(p=progress())=>phases.indexOf(p.phase);
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&!window.SceneTest?.active()&&window.PingyuanUI?.completed()===true;
 const ownsScene=name=>name===north&&eligible()&&index()>=0;
 const say=(who,line)=>api.talk([[who,line]]);
 const talk=(lines,phase)=>api.talk(lines,prefix+phase);
 function canTravel(){
  const g=FiveVFiveGame.read(),p=read();
  return !g.battle&&!g.journey&&!g.active&&!g.mineArrival&&!g.townLodging?.pending&&!api.state.sleepPending&&
    !p.storyEvents?.yunlongRescue?.returnPending&&!window.YunlongRescue?.progress()?.returnPending;
 }
 // Only these two story transfers cross pages. Use the real existing town anchors, not new world roads.
 function travel(scene,anchor,page){
  if(!canTravel()){api.notice('請先完成目前行程或住宿，再啟程。');return;}
  WorldTravel.arrive(anchor);
  api.state.scene=scene;api.state.active=null;api.save();location.href=page;
 }
 function offerTravel(){
  if(!eligible()||api.state.scene!==road||window.BeihaiRescue?.readyForXuzhou()===false)return;
  if(!canTravel()){api.notice('請先完成目前行程或住宿，再啟程。');return;}
  api.menu('故城新難','循徐州口信回到徐州內城。此為劇情行旅，不開大地圖捷徑。',[
   ['確認赴徐州',()=>{
    if(!eligible()||api.state.scene!==road||!canTravel())return;
    if(index()>=0){travel(town,'徐州','徐州劇情.html');return;}
    talk([['劉備','徐州來的口信不能再擱。眾人先返城，問明北面逃來的百姓需要甚麼。'],['旁白','一行先回徐州內城，尚未往北門問訊。']],'arrived');
   }],['稍後再去',()=>{}]
  ]);
 }
 const departurePoint=()=>eligible()&&window.BeihaiRescue?.readyForXuzhou()!==false?['赴徐州',64,21,offerTravel]:null;
 function exitOption(){
  return eligible()&&index()>=0&&api.state.scene===town?['循來路回平原驛道',()=>{
   if(eligible()&&index()>=0&&api.state.scene===town)travel(road,'陳留','討董會盟.html');
  }]:null;
 }
 function augment(name,points){window.XiaopeiStayUI?.augment(name,points);window.XuzhouSealUI?.augment(name,points);if(name===town&&ownsScene(north))points.push(['往北門',51,50,()=>api.go(north)]);}
 function scene(name){const late=window.LateClassicUI?.scene(name);if(late)return late;const hz=window.HanzhongClassicUI?.scene(name);if(hz)return hz;const jing=window.JingzhouClassicUI?.scene(name)||window.JingShuClassicUI?.scene(name);if(jing)return jing;const ganlu=window.GanluClassicUI?.scene(name);if(ganlu)return ganlu;const classic=window.XinyeClassicUI?.scene(name);if(classic)return classic;const five=window.FivePassesUI?.scene(name);if(five)return five;const beihai=window.BeihaiRescueUI?.scene(name);if(beihai)return beihai;
  const continuation=window.UnificationUI?.scene(name);if(continuation)return continuation;
  const weiwater=window.WeiwaterUI?.scene(name);if(weiwater)return weiwater;
  const scene195=window.SouthernAccordUI?.scene(name);if(scene195)return scene195;
  const scene194=window.NanzhongReunionUI?.scene(name);if(scene194)return scene194;
  const scene193=window.OldPostParoleUI?.scene(name);if(scene193)return scene193;
  const scene192=window.LushuiTriageUI?.scene(name);if(scene192)return scene192;
  const scene191=window.SouthernDecreesUI?.scene(name);if(scene191)return scene191;
  const baidi=window.BaidiTestamentUI?.scene(name);if(baidi)return baidi;
  const yiling=window.YilingRetreatUI?.scene(name);if(yiling)return yiling;
  const watch=window.LangzhongWatchUI?.scene(name);if(watch)return watch;
  const altar=window.ChengduAccessionUI?.scene(name);if(altar)return altar;
  const maicheng=window.MaichengRoutesUI?.scene(name);if(maicheng)return maicheng;
  const abandoned=window.JiangkouRollCallUI?.scene(name);if(abandoned)return abandoned;
  const xiangfan=window.XiangfanLettersUI?.scene(name);if(xiangfan)return xiangfan;
  const hanshui=window.HanshuiCampUI?.scene(name);if(hanshui)return hanshui;
  const qishan=window.QishanExpeditionUI?.scene(name);if(qishan)return qishan;
  const jietingPlans=window.JietingPlansUI?.scene(name);if(jietingPlans)return jietingPlans;
  const chencangReturn=window.ChencangReturnUI?.scene(name);if(chencangReturn)return chencangReturn;
  const wuduRegisters=window.WuduRegistersUI?.scene(name);if(wuduRegisters)return wuduRegisters;
  const wuzhangHandover=window.WuzhangHandoverUI?.scene(name);if(wuzhangHandover)return wuzhangHandover;
  const dingjun=window.DingjunOrdersUI?.scene(name);if(dingjun)return dingjun;
  const yangping=window.YangpingFreightUI?.scene(name);if(yangping)return yangping;
  const chengdu=window.ChengduSealUI?.scene(name);if(chengdu)return chengdu;
  const north=window.MachaoLetterUI?.scene(name);if(north)return north;
  const bajun=window.BajunParleyUI?.scene(name);if(bajun)return bajun;
  const conference=window.LuochengConferenceUI?.scene(name);if(conference)return conference;
  const luocheng=window.LuochengSignalUI?.scene(name);if(luocheng)return luocheng;
  const jiameng=window.JiamengReliefUI?.scene(name);if(jiameng)return jiameng;
  const fucheng=window.FuchengGarrisonUI?.scene(name);if(fucheng)return fucheng;
  const alliance=window.JiangkouAllianceUI?.scene(name);if(alliance)return alliance;
  const guiyang=window.GuiyangSettlementUI?.scene(name);if(guiyang)return guiyang;
  const changsha=window.ChangshaNegotiationUI?.scene(name);if(changsha)return changsha;
  const valley=window.SouthernValleyUI?.scene(name);if(valley)return valley;
  const jiangling=window.JianglingCouncilUI?.scene(name);if(jiangling)return jiangling;
  const huarong=window.HuarongReliefUI?.scene(name);if(huarong)return huarong;
  const cliffs=window.RedCliffsEscortUI?.scene(name);if(cliffs)return cliffs;
  const council=window.ChaisangCouncilUI?.scene(name);if(council)return council;
  const bridge=window.ChangbanRollCallUI?.scene(name);if(bridge)return bridge;
  const changban=window.ChangbanRescueUI?.scene(name);if(changban)return changban;
  const fancheng=window.FanchengEvacuationUI?.scene(name);if(fancheng)return fancheng;
  const retreat=window.XinyeRetreatUI?.scene(name);if(retreat)return retreat;
  const visits=window.LongzhongVisitsUI?.scene(name);if(visits)return visits;
  const xinye=window.XinyeReliefUI?.scene(name);if(xinye)return xinye;
  const runan=window.RunanSupportUI?.scene(name);if(runan)return runan;
  const drums=window.GuchengDrumsUI?.scene(name);if(drums)return drums;
  const lead=window.GuchengLeadUI?.scene(name);if(lead)return lead;
  const split=window.XuzhouSplitUI?.scene(name);if(split)return split;
  const outpost=window.XuduPassageUI?.scene(name);if(outpost)return outpost;
  const plum=window.XuduPlumUI?.scene(name);if(plum)return plum;
  const gate=window.XiapiGateUI?.scene(name);if(gate)return gate;
  const pei=window.XiaopeiStayUI?.scene(name);if(pei)return pei;
  const ferry=window.SishuiEvacUI?.scene(name);if(ferry)return ferry;
  if(!ownsScene(name))return null;
  const phase=index(),points=[
   ['回內城',49,93,()=>api.go(town)],
   ['車隊',79,75,()=>say('車隊',phase===3?(window.SishuiEvac?.progress().checked?'末船已點過，百姓與孩子都已安頓。':window.SishuiEvac?.progress().handed?'名冊已交船家，請往渡口接續。':'撤民名冊已領，可赴泗水交給船家。'):'車隊正在門旁等候，先向登錄棚問訊。')]
  ];
  if(phase===0)points.push(['書吏',17,54,()=>talk([
   ['書吏','當年你們走這條路時，車上裝的是糧。如今都是從北面逃出來的人。'],
   ['書吏','陶使君已到北門門內接應。這邊我先登錄，請你當面向他問明安排。']
  ],'clerk')]);
  if(phase===1)points.push(['陶謙',77,51,()=>talk([
   ['陶謙','曹軍逼近。我不求你守我的官位，只求先留一門讓百姓出去。'],
   ['陶謙','請到車隊旁找糜竺領名冊；先顧百姓，不必往府裡再等軍報。']
  ],'tao')]);
  if(phase===2)points.push(['糜竺',75,65,()=>talk([
   ['糜竺','泗水那邊有船，日落前只夠載兩趟。先把名冊交給船家。'],
   ['劉備','撤民名冊我收妥了。待出發時照冊核對，別落下一戶。']
  ],'listed')]);
  if(phase===3)points.push(['往泗水',48,36,()=>window.SishuiEvacUI?.ownsScene('泗水渡口')?api.go('泗水渡口'):api.notice('已確認泗水渡口方向。6-2「泗水撤民」尚未開放；可先回徐州內城。')]);
  return {image:'徐州北門-v1.webp',points};
 }
 function finish(action){if(window.LateClassicUI?.finish(action))return true;if(window.HanzhongClassicUI?.finish(action))return true;if(window.JingzhouClassicUI?.finish(action)||window.JingShuClassicUI?.finish(action))return true;if(window.GanluClassicUI?.finish(action))return true;if(window.XinyeClassicUI?.finish(action))return true;if(window.FivePassesUI?.finish(action))return true;if(window.BeihaiRescueUI?.finish(action))return true;
  if(window.ChengduSealUI?.finish(action))return true;
  if(window.JiangkouRollCallUI?.finish(action))return true;
  if(window.MaichengRoutesUI?.finish(action))return true;
  if(window.ChengduAccessionUI?.finish(action))return true;
  if(window.LangzhongWatchUI?.finish(action))return true;
  if(window.YilingRetreatUI?.finish(action))return true;
  if(window.BaidiTestamentUI?.finish(action))return true;
  if(window.SouthernDecreesUI?.finish(action))return true;
  if(window.LushuiTriageUI?.finish(action))return true;
  if(window.OldPostParoleUI?.finish(action))return true;
  if(window.NanzhongReunionUI?.finish(action))return true;
  if(window.SouthernAccordUI?.finish(action))return true;
  if(window.XiangfanLettersUI?.finish(action))return true;
  if(window.HanshuiCampUI?.finish(action))return true;
  if(window.QishanExpeditionUI?.finish(action))return true;
  if(window.JietingPlansUI?.finish(action))return true;
  if(window.ChencangReturnUI?.finish(action))return true;
  if(window.WuduRegistersUI?.finish(action))return true;
  if(window.UnificationUI?.finish(action))return true;
  if(window.WeiwaterUI?.finish(action))return true;
  if(window.WuzhangHandoverUI?.finish(action))return true;
  if(window.DingjunOrdersUI?.finish(action))return true;
  if(window.YangpingFreightUI?.finish(action))return true;
  if(window.MachaoLetterUI?.finish(action))return true;
  if(window.BajunParleyUI?.finish(action))return true;
  if(window.LuochengConferenceUI?.finish(action))return true;
  if(window.LuochengSignalUI?.finish(action))return true;
  if(window.JiamengReliefUI?.finish(action))return true;
  if(window.FuchengGarrisonUI?.finish(action))return true;
  if(window.JiangkouAllianceUI?.finish(action))return true;
  if(window.GuiyangSettlementUI?.finish(action))return true;
  if(window.ChangshaNegotiationUI?.finish(action))return true;
  if(window.SouthernValleyUI?.finish(action))return true;
  if(window.JianglingCouncilUI?.finish(action))return true;
  if(window.HuarongReliefUI?.finish(action))return true;
  if(window.RedCliffsEscortUI?.finish(action))return true;
  if(window.ChaisangCouncilUI?.finish(action))return true;
  if(window.ChangbanRollCallUI?.finish(action))return true;
  if(window.ChangbanRescueUI?.finish(action))return true;
  if(window.FanchengEvacuationUI?.finish(action))return true;
  if(window.XinyeRetreatUI?.finish(action))return true;
  if(window.LongzhongVisitsUI?.finish(action))return true;
  if(window.XinyeReliefUI?.finish(action))return true;
  if(window.RunanSupportUI?.finish(action))return true;
  if(window.GuchengDrumsUI?.finish(action))return true;
  if(window.GuchengLeadUI?.finish(action))return true;
  if(window.XuzhouSplitUI?.finish(action))return true;
  if(window.XuduPassageUI?.finish(action))return true;
  if(window.XuduPlumUI?.finish(action))return true;
  if(window.XiapiGateUI?.finish(action))return true;
  if(window.XiaopeiStayUI?.finish(action))return true;
  if(window.XuzhouSealUI?.finish(action))return true;
  if(window.SishuiEvacUI?.finish(action))return true;
  if(!action?.startsWith(prefix))return false;
  const next=phases.indexOf(action.slice(prefix.length)),active=api.state.active,s=read();
  const before=index(s.storyEvents?.xuzhouRelief||{});
  if(!eligible()||next<0||api.state.scene!==(next===0?road:north)||(before!==next-1&&before!==next)||
   active?.action!==action||active.index!==active.lines.length-1)throw Error('請先完成當前北門交代。');
  if(next===0&&window.BeihaiRescue?.readyForXuzhou()===false)throw Error('請先完成北海交接。');
  if(next===0&&!canTravel()){api.notice('請先完成目前行程或住宿，再啟程。');return true;}
  if(before!==next){s.storyEvents.xuzhouRelief={phase:phases[next]};localStorage.setItem(key,JSON.stringify(s));}
  if(next===0){travel(town,'徐州','徐州劇情.html');return true;}
  api.end();api.render();
  if(next===3)api.notice('撤民名冊已記下。故城新難完成。可從北門往泗水渡口。');
  return true;
 }
 return {install:c=>{api=c;window.FivePassesUI?.install(c);window.BeihaiRescueUI?.install(c);window.SishuiEvacUI?.install(c);window.XuzhouSealUI?.install(c);window.XiaopeiStayUI?.install(c);window.XiapiGateUI?.install(c);window.XuduPlumUI?.install(c);window.XuduPassageUI?.install(c);window.XuzhouSplitUI?.install(c);window.GuchengLeadUI?.install(c);window.GuchengDrumsUI?.install(c);window.RunanSupportUI?.install(c);window.XinyeReliefUI?.install(c);window.LongzhongVisitsUI?.install(c);window.XinyeRetreatUI?.install(c);window.FanchengEvacuationUI?.install(c);window.ChangbanRescueUI?.install(c);window.ChangbanRollCallUI?.install(c);window.ChaisangCouncilUI?.install(c);window.RedCliffsEscortUI?.install(c);window.HuarongReliefUI?.install(c);window.JianglingCouncilUI?.install(c);window.SouthernValleyUI?.install(c);window.ChangshaNegotiationUI?.install(c);window.GuiyangSettlementUI?.install(c);window.JiangkouAllianceUI?.install(c);window.FuchengGarrisonUI?.install(c);window.JiamengReliefUI?.install(c);window.LuochengSignalUI?.install(c);window.LuochengConferenceUI?.install(c);window.BajunParleyUI?.install(c);window.MachaoLetterUI?.install(c);window.ChengduSealUI?.install(c);window.YangpingFreightUI?.install(c);window.DingjunOrdersUI?.install(c);window.WuzhangHandoverUI?.install(c);window.WeiwaterUI?.install(c);window.UnificationUI?.install(c);window.WuduRegistersUI?.install(c);window.ChencangReturnUI?.install(c);window.JietingPlansUI?.install(c);window.QishanExpeditionUI?.install(c);window.HanshuiCampUI?.install(c);window.XiangfanLettersUI?.install(c);window.JiangkouRollCallUI?.install(c);window.MaichengRoutesUI?.install(c);window.ChengduAccessionUI?.install(c);window.LangzhongWatchUI?.install(c);window.YilingRetreatUI?.install(c);window.BaidiTestamentUI?.install(c);window.SouthernDecreesUI?.install(c);window.LushuiTriageUI?.install(c);window.OldPostParoleUI?.install(c);window.NanzhongReunionUI?.install(c);window.SouthernAccordUI?.install(c);window.CityInteriorUI?.install(c);window.XinyeClassicUI?.install(c);window.GanluClassicUI?.install(c);window.JingShuClassicUI?.install(c);window.JingzhouClassicUI?.install(c);window.HanzhongClassicUI?.install(c);window.LateClassicUI?.install(c);},ownsScene,departurePoint,exitOption,augment,scene,finish,progress};
})();
