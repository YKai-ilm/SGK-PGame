'use strict';
(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.ChangbanStandData=value;})(typeof window==='object'?window:globalThis,()=>{
 const art='經典場景/';
 const steps=[
  {id:'deploy',label:'張飛',x:54,y:37,lines:[['張飛','子龍與百姓都已過來，我來斷後！再撥二十騎，到近岸樹林中聽令。'],['張飛','把樹枝縛在馬尾，在林間來回奔走，揚起塵土。沒有我的號令，不得出林追敵。']]},
  {id:'dust',label:'林邊騎兵',x:24,y:44,lines:[['騎兵','二十騎已進樹林，塵土沿林梢升起。遠處只看得見旗影，辨不出人數。'],['張飛','鄉民繼續收隊，橋頭交給我。待敵軍停步，再看他們敢不敢上前！']]},
  {id:'first',label:'張飛',x:54,y:37,art:art+'長坂橫矛-黑影直版-v1.webp',lines:[['旁白','追騎湧至對岸。張飛立馬橋頭，橫起蛇矛；背後林間塵土翻動，曹軍一時不敢近橋。'],['張飛','燕人張翼德在此！誰敢與我決一死戰！'],['旁白','第一聲喝問傳過溪谷。前隊勒馬，後隊仍在探看林中伏兵。']]},
  {id:'second',label:'張飛',x:54,y:37,art:art+'長坂橫矛-黑影直版-v1.webp',lines:[['張飛','戰又不戰，退又不退，卻是何故！'],['旁白','第二聲震得橋畔群鳥飛起。敵將望見林塵未散，互相傳令，不敢先過這座窄橋。']]},
  {id:'third',label:'張飛',x:54,y:37,art:art+'長坂橫矛-黑影直版-v1.webp',afterArt:art+'長坂退兵-黑影直版-v1.webp',afterLine:2,lines:[['張飛','既不敢戰，還不速退！'],['旁白','第三聲喝出，前騎紛紛回馬。後軍不知前方虛實，隨著旗號一同退去。'],['旁白','曹軍沿對岸道路退走。張飛守住橋頭，沒有追過河去。']]},
  {id:'cut',label:'收兵斷橋',x:61,y:38,lines:[['張飛','林中的弟兄全部收回！解下樹枝，待最後一騎退到近岸，再拆去橋板。'],['橋頭軍士','二十騎已點齊，鄉民也已離橋。中段橋板拆下，追兵暫時無法渡來。'],['張飛','收隊！回去與大哥會合。']]}
 ];
 const index=s=>{const r=s?.standReceipts;if(!Array.isArray(r))return 0;let i=0;while(i<steps.length&&r[i]===steps[i].id)i++;return i;};
 const required=s=>s?.standVersion===1;
 const done=s=>!required(s)||index(s)===steps.length;
 const advance=(s,id)=>{if(!required(s)||s.phase!=='warned'||steps[index(s)]?.id!==id)throw Error('請依序完成橋頭斷後。');return {...s,standReceipts:steps.slice(0,index(s)+1).map(x=>x.id)};};
 return {steps,index,required,done,advance,broken:art+'長坂斷橋-v1.webp'};
});
