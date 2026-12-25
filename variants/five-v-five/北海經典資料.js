'use strict';
(function(root,factory){const d=factory();if(typeof module==='object'&&module.exports)module.exports=d;else root.BeihaiClassicData=d;})(typeof window==='object'?window:globalThis,()=>{
 const road='平原驛道',gate='北海南門外',town='北海城內',hall=town+'・太守府',art='北海經典/太史慈突圍-黑影直版-v1.webp';
 const steps=[
  {id:'plea',scene:road,label:'太史慈',at:[40,66],art,lines:[['太史慈','某乃東萊太史慈。孔北海曾照顧家母，如今被管亥圍城，某奉母命前往相助。'],['旁白','太史慈說起突圍經過：單騎衝出城門，回身彎弓退追騎，星夜趕到平原。'],['太史慈','這是孔府君的求援書。聽聞玄德公急人之難，特來相請！']]},
  {id:'aid',scene:road,label:'劉備',at:[55,71],lines:[['劉備','孔北海竟知道世間有劉備！既有百姓被困，備願率本部前往解圍。'],['太史慈','某帶路到北海南門外；先查清圍軍位置，再與城中相應。'],['劉備','沿路仍可回平原整備。待北海解圍、見過孔府君，再接徐州的求援。']]},
  {id:'scout',scene:gate,label:'太史慈',at:[34,67],lines:[['太史慈','管亥的兵馬堵在南門通道。城上守軍見到援旗，會護住出城百姓。'],['劉備','我軍先迎住圍軍。你聯絡守卒，切莫讓散兵衝入城中。'],['太史慈','已安排妥當。準備好了，便到前路迎敵；若要整備，仍可返回平原。']]},
  {id:'gate',scene:gate,label:'守門軍士',at:[50,34],needsVictory:true,lines:[['守門軍士','圍軍已退，南門通道可以通行了。孔府君正在太守府等候。'],['劉備','先讓鄉民回家，傷者送入城中照料。我等由主街入府拜見。']]},
  {id:'kong',scene:hall,label:'孔融',at:[50,25],lines:[['孔融','子義冒圍求援，玄德親率軍來救，北海軍民得以保全。請受融一謝。'],['劉備','同為漢家百姓，見危豈能不救。如今城門已通，還請府君照料傷者與散失各戶。'],['孔融','城務已分派。糜子仲亦在府中，另有徐州急事請與你商議。']]},
  {id:'mi',scene:hall,label:'糜竺',at:[72,48],lines:[['糜竺','曹軍逼近徐州，陶使君命我求援。城中百姓惶惶，願玄德念及往日相助。'],['孔融','北海守備與民生由融接手。徐州之急不可再遲，請玄德往援。'],['劉備','備願前往。先回平原驛道整軍，再循原路赴徐州；到城內問明安排，不貿然入戰。']]},
  {id:'farewell',scene:hall,label:'太史慈',at:[30,48],lines:[['太史慈','北海之圍既解，某當回家向母親報平安。今日與玄德相逢，容待來日再會。'],['劉備','子義勇而有義，令堂教子有方。你且安心回家，徐州之事由備接續。'],['孔融','城門與各處店家仍可往返。諸位整軍後再出發，北海不忘今日之援。']]}
 ];
 const index=p=>{let n=0;while(n<steps.length&&p?.receipts?.[n]===steps[n].id)n++;return n;};
 return {road,gate,town,hall,art,steps,index,images:{[gate]:'北海經典/北海南門外-v1.webp',[town]:'周邊城池場景/北海城內-v1.webp',[hall]:'共用室內場景/城主府大堂三-v2-方正議事廳.webp'}};
});
