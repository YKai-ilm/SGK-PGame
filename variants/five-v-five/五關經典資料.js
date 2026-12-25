'use strict';
(function(root){
 const art=n=>'五關經典/'+n+'.webp',shared=n=>'共用室內場景/'+n+'-v1.webp';
 const scenes=[],steps=[];
 const add=(id,name,image,group,requires=null)=>{const s={id,name,image,group,requires,links:[]};scenes.push(s);return s;};
 const connect=(a,b,xy=[50,18],back=[50,94],requires=null,label=null)=>{a.links.push({to:b.id,label:label||b.name,at:xy,requires});b.links.push({to:a.id,label:'離開',at:back});};
 const step=(id,scene,label,at,lines,extra={})=>steps.push({id,scene:scene.id,label,at,lines,...extra});
 const house=add('house','關羽寓所',shared('客棧'),'許都');
 const farewell=add('farewell','許都辭曹處','許都外驛-v1.webp','許都','seal');
 const hu=add('hu','胡華莊','村長家居室-v1.webp','千里重聚','farewell');
 const east=add('east','東嶺關內',art('東嶺關關內-v1'),'東嶺關','letter');
 const luo=add('luo','洛陽關口','續篇場景/luoyang-outer.webp','洛陽','eastPass');
 const market=add('market','洛陽城內・尋兄','續篇場景/luoyang-market.webp','洛陽','luoPass');
 const si=add('si','汜水關內・尋兄','汜水關關內-v1.webp','汜水關','carriage');
 const temple=add('temple','鎮國寺前庭',art('鎮國寺前庭-v1'),'鎮國寺','welcome');
 const tea=add('tea','鎮國寺茶室',shared('酒樓'),'鎮國寺','welcome');
 const ying=add('ying','滎陽城內',art('滎陽城內-v1'),'滎陽','templePass');
 const inn=add('inn','滎陽客棧',shared('客棧'),'滎陽','lodging');
 const ferry=add('ferry','滑州黃河渡關',art('滑州黃河渡關-v1'),'滑州渡關','yingPass');
 const bank=add('bank','黃河北岸','古城驛道-v1.webp','千里重聚','ferryPass');
 connect(house,farewell,[72,91],[50,93],'seal','出發辭曹');
 connect(farewell,hu,[83,16],[50,91],'farewell','胡華莊');connect(hu,east,[77,64],[50,94],'letter','東嶺關');
 connect(east,luo,[50,17],[50,94],'eastPass','洛陽關口');connect(luo,market,[54,27],[50,94],'luoPass','進入洛陽');
 connect(market,si,[68,8],[50,94],'carriage','汜水關');connect(si,temple,[50,16],[50,94],'welcome','鎮國寺');connect(temple,tea,[23,47],[50,91]);
 connect(temple,ying,[85,60],[50,94],'templePass','滎陽城');connect(ying,inn,[34,44],[50,91],'lodging','客棧');
 connect(ying,ferry,[50,16],[50,94],'yingPass','滑州渡關');connect(ferry,bank,[48,23],[50,91],'ferryPass','渡過黃河');
 function room(parent,id,label,xy,image,npc,text){const s=add(id,parent.name+'・'+label,image,parent.group,parent.requires);s.service={npc,text};connect(parent,s,xy,[50,91],null,label);return s;}
 function fort(parent,layout){
  const office=room(parent,parent.id+'Office','守備署',layout[0],shared('役所'),'守吏','守關軍務在署內交接；路上百姓與車馬由值守軍士引行。');
  room(parent,parent.id+'Barracks','兵舍',layout[1],'續篇場景/shared-barracks.webp','值守軍士','換哨的軍士住在這排固定兵舍，門前石路通往關門。');
  room(parent,parent.id+'Grain','糧庫',layout[2],'續篇場景/shared-granary.webp','管糧吏','庫糧供守關軍與過路急需者，不是可任意搬取的行囊。');
  room(parent,parent.id+'Stable','馬廄',layout[3],'續篇場景/shared-stable.webp','馬夫','馬匹牽到廄內歇腳；行李仍隨原車，不必重新領取。');
  return office;
 }
 const eo=fort(east,[[73,28],[24,43],[77,52],[23,73]]);
 const so=fort(si,[[74,23],[24,35],[77,44],[78,73]]);
 const yo=fort(ying,[[68,34],[27,23],[73,54],[76,75]]);
 const fo=fort(ferry,[[78,44],[25,56],[73,65],[23,75]]);
 room(market,'luoPost','驛站',[71,49],shared('驛站'),'驛丞','車馬從東門出城，前往汜水。此間仍是尋兄時的洛陽，不是後來復市的軍務。');
 const rest=room(market,'luoInn','客棧',[23,39],shared('客棧'),'客棧掌櫃','行旅可在此歇息，出門仍回洛陽街市。');rest.service.rest=true;inn.service={npc:'客棧掌櫃',text:'車仗已另留安靜處；無事不要靠近值守軍械。',rest:true};
 for(const [id,label,xy,npc] of [['Weapon','武器店',[21,75],'兵器掌櫃'],['Armor','防具店',[80,72],'防具掌櫃'],['Items','道具店',[16,55],'雜貨掌櫃'],['Office','役所',[29,21],'役吏'],['Home','民居',[72,34],'居民'],['Editor','編輯所',[44,14],'編籍吏']]){const r=room(market,'luo'+id,label,xy,label==='民居'?'村長家居室-v1.webp':shared(label),npc,'車仗過城，居民各安本業。');r.service.facility=label;}
 step('news',house,'陳震',[35,43],[['旁白','徐州兵敗後，眾人各自尋路。關羽為護甘、糜二夫人暫居曹營；此段循他的行跡，接回古城重會。'],['陳震','玄德公在河北，託我送來家書。他盼你與兩位夫人早日相見。'],['關羽','新恩雖厚，舊義不忘。我先辭曹，再奉二嫂尋兄。']]);
 step('seal',house,'關羽',[62,45],[['關羽','所賜金銀封存，印綬留下；只帶原來行李和車仗。'],['甘夫人','既有皇叔確信，便請叔叔護我們啟程。'],['糜夫人','路上莫急，車馬與人都須照看。']],{art:art('關羽掛印封金-黑影直版-v1')});
 step('farewell',farewell,'曹操',[59,44],[['張遼','丞相親來相送，並非追你回去。'],['曹操','雲長守信重義，我也不負前言。此袍贈你，沿路珍重。'],['關羽','承蒙相待，關某銘記。二嫂車仗尚在前頭，容我就此拜別。']]);
 step('letter',hu,'胡華',[43,40],[['胡華','將軍若經滎陽，請將這封家書交我兒胡班。'],['關羽','老人家盛情相待，這封信我必親手轉交。'],['旁白','家書隨車收妥；兩位夫人歇過一宿，再往東嶺關。']]);
 step('eastChallenge',east,'孔秀',[51,53],[['孔秀','無丞相文憑不能過關！若要走，留下車中老小。'],['關羽','二位夫人不能為質。請軍士退開，關某只護車過路。']]);
 step('eastPass',eo,'守吏',[50,29],[['守吏','孔秀已敗，路障撤開。車仗從關門出，平民留在兩旁。'],['關羽','我為尋兄而來，不取庫中財物，也不擾關內人家。']],{battle:'east'});
 step('luoChallenge',luo,'韓福',[50,40],[['韓福','孟坦，攔住車馬！我守洛陽，不能任人闖關。'],['關羽','車仗退到牆側！敵將引我追趕，門邊還藏著弓手。']],{art:art('關羽護嫂過關-黑影直版-v1')});
 step('luoPass',luo,'關羽',[52,56],[['旁白','韓福、孟坦的阻截已破。關羽束住臂上傷處，先護車仗入城。'],['關羽','請二嫂在街內暫歇，我再查往汜水的路。']],{battle:'luo'});
 step('carriage',market,'甘夫人',[50,64],[['甘夫人','一路多虧叔叔護持，臂傷可還支撐得住？'],['關羽','已束好傷口。先查車輪與行李，整備妥當再去汜水。'],['旁白','車馬齊備。城內驛站、客棧可以往返，不會替後來的洛陽軍務結案。']]);
 step('welcome',si,'卞喜',[48,55],[['卞喜','將軍義名遠播，鎮國寺已備薄茶，請入寺歇腳。'],['關羽','先讓二位夫人安歇，關某再來領情。']]);
 step('warning',tea,'普淨',[50,27],[['普淨','貧僧與將軍本是同鄉。故人相見，還望留意四周。'],['旁白','普淨暗指腰間戒刀，又朝堂後望了一眼。'],['關羽','我已明白。請先把茶送給二嫂，勿驚車仗。']]);
 step('ambush',temple,'卞喜',[50,58],[['關羽','帳後刀斧手已露形跡。請我到此，究竟是何居心？'],['卞喜','既然看破，休想離開！'],['旁白','飛鎚穿過廊前，關羽橫刀護住車仗，迎住伏兵。']]);
 step('templePass',temple,'普淨',[26,55],[['普淨','伏兵已散，兩位夫人無恙。此寺我也難再久留，當另往他處。'],['關羽','多謝相救。待車馬出寺，我們便往滎陽，後會珍重。']],{battle:'si'});
 step('lodging',yo,'王植',[50,29],[['王植','將軍長途跋涉，且進客棧住下，明日再行。'],['旁白','王植命胡班引車入驛，轉身卻暗令軍士備柴。']]);
 step('huLetter',inn,'胡班',[33,45],[['關羽','胡班？你父親胡華託我帶來家書，請收好。'],['胡班','將軍竟親自送來父親的家書！王植命人四面放火，我怎能坐視。'],['胡班','趁火未起，從客棧側門帶車出去；城門軍士我來支開。']]);
 step('escape',ying,'側門接車',[9,45],[['糜夫人','車馬已從側門出來，人也都齊了。'],['關羽','先往城門，莫停在屋簷下。'],['王植','胡班竟敢放人！關羽，你往哪裡走！']]);
 step('yingPass',ying,'胡班',[48,59],[['胡班','王植追截已退，城門外的車隊可以前行。'],['關羽','父書已交，恩情我記在心裡。你也保重，勿再捲入歹計。']],{battle:'ying'});
 step('ferryChallenge',fo,'秦琪',[50,29],[['秦琪','渡船是軍中所管，無文書不許到對岸。'],['關羽','車中是故主家眷，我只借一渡，不犯沿岸百姓。'],['秦琪','要渡河，先問我手中刀！']]);
 step('ferryPass',ferry,'船家',[62,34],[['船家','守軍已退，渡船可以靠岸。先扶夫人上船，馬匹由後艄引入。'],['關羽','人、馬與車仗一同過河，莫落下一人。']],{battle:'ferry'});
 step('pursuit',bank,'張遼',[42,49],[['夏侯惇','幾處守將報來，你一路闖關，如何交代？'],['張遼','丞相已許雲長尋兄，軍令在此，請止追兵。'],['關羽','我只求與兄長相見。諸軍讓路，二嫂車仗便可繼續前行。']]);
 step('gucheng',bank,'孫乾',[68,60],[['孫乾','玄德公已離河北，古城又有張將軍消息。循這條驛道可去查問。'],['關羽','二嫂與車馬都在。到了古城，再把一路經過說清。'],['旁白','五關通路已走完；接回原古城驛道與城門三鼓，不預先記作兄弟相認。']]);
 const battles={
  east:{step:'eastPass',scene:'east',retreat:'hu',name:'東嶺護車',enemies:[['孔秀','刀',14]],terrain:'mountain'},
  luo:{step:'luoPass',scene:'luo',retreat:'east',name:'洛陽破阻',enemies:[['孟坦','刀',13],['韓福','弓',14]],terrain:'plain'},
  si:{step:'templePass',scene:'temple',retreat:'si',name:'鎮國寺破伏',enemies:[['卞喜','錘',15]],terrain:'plain'},
  ying:{step:'yingPass',scene:'ying',retreat:'inn',name:'滎陽突圍',enemies:[['王植','刀',15]],terrain:'plain'},
  ferry:{step:'ferryPass',scene:'ferry',retreat:'ying',name:'黃河奪渡',enemies:[['秦琪','刀',16]],terrain:'river'}
 };
 const index=p=>{let n=0;while(n<steps.length&&p?.receipts?.[n]===steps[n].id)n++;return n;};
 const data={scenes,steps,battles,index,start:'house',origin:'徐州方向驛道',name:id=>scenes.find(s=>s.id===id)?.name,byId:id=>scenes.find(s=>s.id===id)};
 if(typeof module!=='undefined')module.exports=data;root.FivePassesData=data;
})(typeof window!=='undefined'?window:globalThis);
