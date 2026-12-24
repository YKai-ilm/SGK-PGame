'use strict';
(function(root){
 const road='華容道',hall='華容軍議帳',pass='華容山口';
 const scenes={
  [hall]:{image:'轅門經典/小沛議和中軍帳-v1.webp',exits:[['離開',50,92,road]]},
  [pass]:{image:'華容經典/華容山口-v1.webp',exits:[['離開',50,92,road]]}
 };
 const steps=[
  {id:'order',scene:hall,label:'諸葛亮',at:[50,36],lines:[['諸葛亮','曹軍火敗，正沿山路逃散。華容地窄泥深，雲長領兵候在山口，別讓軍隊混入民車。'],['諸葛亮','你與曹操有舊恩，若在路上相逢，軍令與私情要如何分清？']]},
  {id:'pledge',scene:hall,label:'關羽',at:[30,55],lines:[['關羽','關某領令。昔日情分自有報答，今日既受軍令，若有違誤，願當面承擔。'],['旁白','軍令留在帳中。關羽先率校刀手往山口，玩家仍可原路回水寨整備，再到華容道查明民車。']]},
  {id:'scout',scene:road,label:'探路軍士',at:[44,53],needsCivilians:true,lines:[['探路軍士','那車百姓已安然過路，與山口的曹軍不是一行人。山上探馬看見曹軍棄甲而來，請由近側小徑到山口會合。'],['旁白','先前遺落的軍盔仍不能認主；眼前的軍報則來自探馬親見。']]},
  {id:'block',scene:pass,label:'曹操',at:[64,52],art:'華容經典/華容攔道-黑影直版-v1.webp',lines:[['旁白','雨後泥路陷住馬蹄。曹操領著疲憊的殘部轉過山口，正見關羽提刀勒馬，校刀手沿兩旁列開。'],['曹操','雲長，兵敗至此，已無路可走。想當年相待之情，今日能否容我過去？']]},
  {id:'remember',scene:pass,label:'關羽',at:[32,46],lines:[['關羽','昔日厚待，關某未曾忘記；但奉令在此，怎敢以私情廢公事？'],['曹操','將軍重信義，當年相送的情分，總還記得。'],['旁白','關羽望見曹軍人馬困乏，又見故交張遼隨隊而來，沉默良久。']]},
  {id:'release',scene:pass,label:'讓開道路',at:[48,65],art:'華容經典/華容義釋-黑影直版-v1.webp',lines:[['關羽','眾軍向兩旁退開。'],['旁白','關羽勒轉馬頭，留出道路。曹操與殘部趁隙走過，關羽回望，終究沒有再下追令。'],['關羽','此事由關某回帳請罪。不得把放過的人報成俘虜，更不得算作斬獲。']]},
  {id:'verify',scene:pass,label:'巡路軍士',at:[58,35],lines:[['巡路軍士','曹操一行已離開山口，未再回頭；先前的民車另在歇腳棚休息，兩路都已查清。'],['關羽','收隊回帳。這裡只留下巡路的人，莫驚擾鄉親。']]},
  {id:'confess',scene:hall,label:'關羽',at:[30,55],lines:[['關羽','曹操確從華容道來。關某念及舊恩，親自讓開了路，沒有捉得一人一騎，回來領罪。'],['諸葛亮','既有軍令在先，不能因私情便當作沒有這回事。']]},
  {id:'petition',scene:hall,label:'劉備',at:[72,55],lines:[['劉備','我們當年結義，誓同生死。雲長此番有失，請先記過，容他日後將功補過。'],['關羽','關某願記住今日之責，不以舊恩作推託。']]},
  {id:'file',scene:hall,label:'諸葛亮',at:[50,36],lines:[['諸葛亮','依主公之請，記下此過。華容軍務就此覆命，百姓通路另由前哨照看。'],['劉備','接下來到江陵南渡與魯肅會談。先回華容道，再由南渡方向自行前往；鄉親若有需要，也可再去歇腳棚探望。']]}
 ];
 const index=p=>{const r=p?.receipts||[];let i=0;while(i<steps.length&&r[i]===steps[i].id)i++;return i;};
 const data={road,hall,pass,scenes,steps,index};root.HuarongClassicData=data;if(typeof module==='object'&&module.exports)module.exports=data;
})(typeof window==='object'?window:globalThis);
