'use strict';
(function(root){
 const outer='西城城外',town='西城城內',tower='西城城樓',hall='西城・縣衙';
 const rooms=['縣衙','役所','客棧','驛站','武器店','防具店','道具店','編輯所','民居'];
 const city={id:'xicheng',name:town,chapter:20,image:'空城經典/西城城內-v1.webp',points:[['縣衙',21,18,'縣衙'],['役所',79,26,'役所'],['客棧',79,43,'客棧'],['驛站',66,62,'驛站'],['武器店',17,36,'武器店'],['防具店',22,49,'防具店'],['道具店',18,73,'道具店'],['編輯所',22,61,'編輯所'],['民居',49,28,'民居'],['城樓',91,68,'@tower'],['離開',49,87,'@outer']]};
 const scenes={
  [outer]:{image:'空城經典/西城城外-v1.webp',exits:[['西城城內',50,36,town],['離開',50,92,'街亭石口']]},
  [town]:{image:city.image},
  [tower]:{image:'空城經典/西城城樓-v1.webp',exits:[['離開',80,87,town]]}
 };
 const steps=[
  {id:'warning',scene:outer,label:'斥候',at:[35,48],lines:[['斥候','司馬懿的前隊正向西城而來！城中大半兵士護送糧車去了，只剩少量守卒。'],['旁白','街亭接回的人馬與護住的道路已有會報；眼前要保的，是尚未轉出的西城民糧。']]},
  {id:'grain',scene:town,label:'糧吏',at:[62,17],lines:[['糧吏','已裝車的糧先沿山路送走，留下的百姓由役所點名照料。城裡雖有屋舍，卻湊不出一支迎戰的大軍。'],['旁白','街亭的兩份護路結果照舊記在原簿，不因魏軍轉向西城而抹去。']]},
  {id:'plan',scene:hall,label:'諸葛亮',at:[50,29],lines:[['諸葛亮','司馬懿知我行事謹慎，若見城門大開，反會疑心伏兵。此刻沒有硬戰的本錢，只能借他的疑心護住後路。'],['諸葛亮','傳令收起旗幟，守卒各安其位；城門開著，安排少數軍士扮作百姓灑掃，不得喧譁。民糧仍由後路送走。']]},
  {id:'gate',scene:outer,label:'守門軍士',at:[60,41],lines:[['守門軍士','各門已傳令，旗幟收好，隊列退入街巷。這處南門也照令敞開，沒有伏兵可供接戰。'],['旁白','門前道路仍然暢通，城中不聞鼓號，只見掃路的人低頭做事。']]},
  {id:'quiet',scene:town,label:'老者',at:[48,53],lines:[['老者','役所已點過各戶，糧車從後路去了。我們照常掃地，不亂跑、不喊叫，別讓孩子湊到城門看。'],['旁白','城樓下漸漸安靜，只剩掃帚拂過石路的聲音。']]},
  {id:'qin',scene:tower,label:'諸葛亮',at:[57,46],art:'空城經典/孔明空城撫琴-黑影直版-v1.webp',lines:[['旁白','孔明披鶴氅、戴綸巾，在城樓焚香撫琴。兩名小童分立兩旁，一持寶劍，一執麈尾。'],['司馬懿','諸葛亮平生謹慎，從不弄險。如今城門大開，又在樓上撫琴，城中必有埋伏。'],['司馬懿','後軍作前軍，先退！不可貪這一座空門。']]},
  {id:'watch',scene:tower,label:'瞭望軍士',at:[31,44],lines:[['瞭望軍士','魏軍旗隊已轉向，前鋒也逐次退走。城外未見再進的隊伍，後路尚通。'],['諸葛亮','他疑我有伏，我借他多疑而已。不可追趕，也不可久留炫耀；下樓核明人糧，再把護送接續好。']]},
  {id:'handover',scene:hall,label:'軍吏',at:[50,29],lines:[['軍吏','城中各戶與送出糧車都已核明。司馬懿退走，這一程未接戰，也沒有另算俘虜或軍功。'],['諸葛亮','讓百姓各安其居，護送隊依原路接續。回街亭軍吏處交接，循後勤線返漢中整隊，再議陳倉。']]}
 ];
 const index=p=>{const a=p?.receipts||[];let i=0;while(i<steps.length&&a[i]===steps[i].id)i++;return i;};
 const lines=(step,prior)=>step.id==='grain'?[step.lines[0],['糧吏',prior.order==='supply'?'街亭井口與撤路已護住，這批糧可循已核的後路接走；仍須逐車清點。':'街亭前哨已接回，水線仍不穩；糧車先分批沿可走的山路送，不催民夫冒險。']]:step.lines;
 const data={outer,town,tower,hall,rooms,city,scenes,steps,index,lines};root.EmptyCityData=data;if(typeof module==='object'&&module.exports)module.exports=data;
})(typeof window==='object'?window:globalThis);
