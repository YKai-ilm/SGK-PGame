'use strict';
(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.YuanmenStoryData=value;})(typeof window==='object'?window:globalThis,()=>{
 const field='小沛議和轅門',tent='小沛議和中軍帳',lodge='小沛館舍',art='轅門經典/';
 const steps=[
  {id:'appeal',scene:lodge,label:'孫乾',x:38,y:46,lines:[['旁白','徐州易主後，劉備一行暫在小沛容身。一段時日後，紀靈奉袁術之命領兵來犯。'],['孫乾','城外軍情已明，紀靈大軍正向小沛而來。眼下兵少，我已送信請呂布出面解圍。'],['劉備','呂布約兩家到轅門議事。我們從城門步行前往，先問明他如何止兵。']]},
  {id:'invite',scene:field,label:'轅門軍士',x:43,y:57,lines:[['軍士','紀將軍已到，溫侯在中軍帳等候。請從左側帳門入內，不必穿過射道。'],['劉備','兩家尚未交兵，且先聽他一言。']]},
  {id:'council',scene:tent,label:'呂布',x:50,y:32,lines:[['紀靈','我奉主公軍令而來，怎能無故撤兵？'],['劉備','我守小沛，未曾相侵。何必讓兩軍百姓受害？'],['呂布','我平生不好鬥，只好解鬥。今日請二位同席，便是要止這一場兵戈。']]},
  {id:'pledge',scene:tent,label:'立約',x:54,y:57,lines:[['呂布','把我的畫戟立在轅門，一百五十步之外。我若一箭射中小枝，兩家各自罷兵；射不中，你們再議。'],['紀靈','如此遠的小枝……既以此為約，我便當眾應下。'],['劉備','玄德亦願罷兵。'],['呂布','約已說明，眾人隨我出帳。射道留空，旁觀者站在兩側。']]},
  {id:'draw',scene:field,label:'呂布',x:54,y:72,art:art+'轅門引弓-黑影直版-v1.webp',lines:[['軍士','一百五十步已量定，畫戟立穩。射道無人，兩家都已看清。'],['旁白','呂布站定，引弓如滿月，箭鋒直指轅門旁的畫戟小枝。'],['呂布','二位看好了！']]},
  {id:'hit',scene:field,label:'放箭',x:54,y:72,art:art+'轅門引弓-黑影直版-v1.webp',afterArt:art+'轅門中戟-黑影直版-v1.webp',afterLine:1,lines:[['旁白','弓弦一響，箭離弦而去，掠過空曠的射道。'],['軍士','中了！正中畫戟小枝！'],['旁白','眾人望向轅門，箭仍留在戟枝上，兩旁一片驚嘆。']]},
  {id:'withdraw',scene:field,label:'紀靈',x:79,y:66,lines:[['紀靈','溫侯神射，我已親眼見了。依席前之約，我收兵回報，不再進逼小沛。'],['呂布','兩軍各歸本營，路上不得追擊。回帳把停兵之約說清，免得部下誤會。']]},
  {id:'record',scene:tent,label:'軍吏',x:70,y:55,lines:[['軍吏','紀靈已令前隊後撤，兩軍停兵之約登記完畢。此番解圍到此為止，並非移交徐州城防。'],['劉備','謝過溫侯。百姓暫可安居，我們仍循原路回小沛。']]},
  {id:'returned',scene:lodge,label:'孫乾',x:38,y:46,lines:[['孫乾','城外探報已到，紀靈果然撤軍。小沛這一場兵禍，總算暫時解開。'],['旁白','射戟解圍之事告一段落。此後諸軍再起紛爭；待下邳戰局形成，陳登另帶來水門的消息。']]}
 ];
 const index=s=>{const r=s?.yuanmenReceipts;if(!Array.isArray(r))return 0;let i=0;while(i<steps.length&&r[i]===steps[i].id)i++;return i;};
 const required=s=>s?.yuanmenVersion===1;
 const done=s=>!required(s)||index(s)===steps.length;
 const advance=(s,id)=>{if(!required(s)||s.phase!=='briefed'||steps[index(s)]?.id!==id)throw Error('請依序完成轅門議和。');return {...s,yuanmenReceipts:steps.slice(0,index(s)+1).map(x=>x.id)};};
 return {field,tent,lodge,steps,index,required,done,advance,fieldImage:art+'小沛議和轅門-v1.webp',tentImage:art+'小沛議和中軍帳-v1.webp'};
});
