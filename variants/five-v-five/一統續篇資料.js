'use strict';
(function(root,factory){const m=factory();if(typeof module==='object'&&module.exports)module.exports=m;else root.UnificationStory=m;})(typeof window==='object'?window:globalThis,()=>{
 const actions=[],scenes=[],battles={},chapters=[
  {id:21,title:'關中開門',stages:[['21-2','長安開門'],['21-3','軍民交接']]},
  {id:22,title:'中原接印',stages:[['22-1','潼關驗糧'],['22-2','洛陽交城'],['22-3','鄴城交割']]},
  {id:23,title:'荊襄通舟',stages:[['23-1','漢水問渡'],['23-2','民船渡江'],['23-3','江陵立足']]},
  {id:24,title:'江東歸一',stages:[['24-1','濡須航路'],['24-2','建業城門'],['24-3','江東交割']]},
  {id:25,title:'天下歸一',stages:[['25-1','洛陽復市'],['25-2','降軍安置與雙印'],['25-3','宣告一統']]}
 ];
 const A=(id,stage,scene,who,label,lines,requires=[],extra={})=>actions.push({id,stage,scene,who,label,lines:lines.map(l=>Array.isArray(l)?l:[who,l]),requires,...extra});
 const S=(id,name,image,chapter,place,requires=[])=>{const s={id,name,image,chapter,place,requires,exits:[],actors:[]};scenes.push(s);return s;};
 const E=(a,b,label,x,y,requires=[])=>scenes.find(s=>s.id===a).exits.push({target:b,label,x,y,requires});
 const N=(scene,who,x,y)=>scenes.find(s=>s.id===scene).actors.push({who,x,y});
 const art=f=>'續篇場景/'+f+'.webp',room=f=>'共用室內場景/'+f+(f.includes('-v')?'':'-v1')+'.webp';
 const B=(id,scene,retreat,requires,level,commander,terrain='plain')=>battles[id]={id,scene,retreat,requires,level,commander,terrain,label:'迎戰'+commander};

 A('outerSeal','21-2','outer','外關軍吏','核對驛站驗封',['驛丞驗封與秋營交班相合。你可到長安城門問守將，城內民糧還須逐戶核對。','城門未交以前，仍可由此返回渭水驛站。']);
 A('cart','21-2','gate','民車車主','護送民車回外關',['守門的擔心軍糧與民糧混在一起，不敢讓車進去。請把車號帶回外關接收處，讓糧吏先驗封。'],['outerSeal']);
 A('cartReceive','21-2','outer','接收糧吏','接收民車',['這部車的車主、封繩、糧數已對上。民車先停外關，糧仍歸原戶。','這份接收書據交你帶回城門，守卒還須另驗他們的值守簿。'],['cart']);
 A('guardPaper','21-2','gate','守門副將','核對守卒書據',['外關收了民車，我便核這一班守卒的名簿。門內留守與城外接收各有憑據，不能只憑口頭叫降。'],['cartReceive']);
 A('changanParley','21-2','gate','守門副將','議定開門協議',['接收書據與守卒簿相合。軍隊入城不得侵佔民糧，失散戶可回倉上查冊。','這條開門協議我願照辦。你再與我當面交值守簿，城門才正式交接。'],['cartReceive','guardPaper'],{group:'changan',choice:'parley'});
 A('changanHandover','21-2','gate','守門副將','交割城門值守簿',['值守簿逐名交清，輪值守卒仍在門下，出城的民車也有接收去處。','門可交，裡頭的糧不跟著算軍功。你親自往倉上走一趟。'],['outerSeal'],{any:['changanParley','battle:changan']});
 B('changan','gate','outer',['outerSeal'],28,'長安守門副將');
 A('grain','21-3','grain','糧吏','清點實到民糧',['倉內實到的糧數在這本簿，哪一車仍在外關也逐項記了。軍糧只另列，不混入民戶的口糧。'],['changanHandover']);
 A('households','21-3','grain','民戶代表','核民糧去向',['每戶領取與暫寄的數目已核。老人和走散家人的份額另留，不能先當無主糧發下去。'],['grain']);
 A('marketSurvey','21-3','changan','街坊長','察看城內復市',['市坊的匠戶、客棧與道具鋪都能開門了。日常差役在役所辦，軍民交接還請到城署。','街旁驛站可歇馬問路，要往東西兩道軍令，仍須等城署覆命。'],['changanHandover']);
 A('medicalGrain','21-3','clinic','醫官','送交醫糧簿',['糧倉已將醫棚與醫館的份額核過。醫糧由倉署另冊調撥。','孔明此前已安置休養，現在可查康復情況；若還未安置，請先回渭水醫棚照應。'],['grain'],{life:['resting']});
 A('medicalClear','21-3','clinic','醫官','覆查康復',['本人病後體力已恢復，醫官檢視並同意離館議事。是否出席，還須問過本人。'],['medicalGrain'],{life:['resting']});
 A('consent','21-3','clinic','諸葛亮','詢問出席意願',['休養期間的簿我都看了。既經醫官核可，我願到城署議軍，先把城裡的糧留穩。'],['medicalClear'],{life:['resting']});
 A('pangLetter','21-3','clinic','醫官','收龐統託付手札',['龐統仍在休養，這是經本人同意轉呈的手札，只談分倉，請仍讓他安心休養。'],['grain'],{pang:'resting'});
 A('eastReport','21-3','council','荊襄信使','聽江陵來報',['江陵渡船被截，襄陽兩岸的接應還未排定。請先核民船與糧帳，不要把一場交戰當作整個江東交割。'],['households']);
 A('orders','21-3','council','議事主持','簽發東西兩道軍令',[
  ['姜維','糧冊與民戶去向已清，城內復市也看過了。潼關與荊襄兩道軍令分開簽，先走哪一路由你決定。'],
  ['地方糧吏','西線要驗關糧，東線要核民船。交完一邊，另一邊仍須親自走。'],
  ['姜維','糧冊已清、城內復市、雙令各簽。請從城門的軍令牌啟程，城署不代你趕路。']
 ],['households','marketSurvey','eastReport']);
 A('departWest','22-1','gate','軍令牌','確認赴潼關',['西線前隊現在整裝動身。運輸人員已列入簿，往返城內不必重派。'],['orders'],{depart:'west'});
 A('departEast','23-1','gate','軍令牌','確認赴襄陽',['東線前隊現在動身接應。漢水的民船與糧帳都要實地核對。'],['orders'],{depart:'east'});
 A('tongLetter','22-1','tongPost','驛丞','核長安文書',['長安軍令與你的交班來源一致。關門在前方山隘，議事與交簿進關後在守備署辦。'],['departWest']);
 A('tongArrange','22-1','tongPost','驛丞','調派西線運糧車',['這一趟沒有先遣物資，我先按長安文書調派運糧車。調的是軍中人手，不從你的行囊扣料。'],['tongLetter']);
 A('tongSupply','22-1','tongPost','運糧吏','核抵達物資',['運糧車的封條與到站數量已逐項點收。物資到了，只省補給一步，關吏的糧線仍須親驗。'],['tongLetter'],{any:['tongArrange','support:west'],support:'west'});
 A('tongGrain','22-1','tongGate','關吏','查關內糧線',['外驛的物資已備。關內糧庫、馬廄、兵舍都有常駐值守，我帶你核開關時的用糧帳。','糧線驗過，可議通行；若選交戰，也須勝後照實交值守簿。'],['tongLetter','tongSupply']);
 A('tongParley','22-1','tongGate','關吏','議通關',['運糧與留守糧額相合。准你入關交簿，糧庫守卒仍照原班輪值。'],['tongGrain'],{group:'tongguan',choice:'parley'});
 A('tongHandover','22-1','tongOffice','守備吏','交值守簿',['關門、兵舍、糧庫與馬廄的值守已交接。可循東門往洛陽，回長安仍走西關門。'],['tongLetter'],{any:['tongParley','battle:tongguan']});
 B('tongguan','tongGate','tongPost',['tongLetter','tongSupply'],29,'潼關守將','rock');
 A('luoRegister','22-2','luoOuter','城門書吏','核洛陽來路',['潼關的值守簿已交，這裡只核入城來路。主戰部隊、城內留守與願議者並非同一批，請分別問清。'],['tongHandover']);
 A('luoRefugee','22-2','luoOuter','逃民代表','查逃民糧冊',['出城時登記的糧車在這裡，有的屬留守家戶，有的已送往外廓。你拿去與城裡的簿對照。'],['luoRegister']);
 A('luoGroups','22-2','luoOuter','守軍使者','分查三方軍情',['主戰部隊在東門外列陣，城內留守只守糧倉；願議的守軍托我傳話。三方的名簿各在，不能混寫成全軍已降。'],['luoRegister']);
 A('luoParley','22-2','luoOuter','守軍使者','議定入城',['逃民糧冊與三方留書已核，先約不擾民糧，再交城門通行。城冊與倉簿要入城親點。'],['luoRefugee','luoGroups'],{group:'luoyang',choice:'parley'});
 A('luoCityBook','22-2','luoOffice','城署書吏','接收洛陽城冊',['街坊、門卒與留守城軍的名冊已逐冊交付。這是洛陽交城，不是魏的全境交割。'],['luoGroups'],{any:['luoParley','battle:luoyang']});
 A('luoGrain','22-2','luoGrain','倉吏','登記洛陽民糧',['實到民糧、出城寄糧各有去向。洛陽城冊與民糧都已登清，可往鄴城問軍籍。'],['luoCityBook','luoRefugee']);
 B('luoyang','luoOuter','tongInner',['luoRegister','luoGroups'],30,'洛陽主戰副將');
 A('yeArrival','22-3','yePost','驛丞','核鄴城來路',['洛陽城冊與民糧簿已對上。鄴城的交割由軍籍吏和民戶代表各自辦，不能只拿一張勝報來結案。'],['luoGrain']);
 A('yeParley','22-3','yePost','議降使者','商議鄴城通行',['城內留守願當面交簿，先保民戶原籍與糧額。協議讀完可入城；軍民兩冊仍要分別點收。'],['yeArrival'],{group:'ye',choice:'parley'});
 A('yeMilitary','22-3','yeOffice','軍籍吏','點收魏方降軍',['留守、歸附、撤離的人逐名記下，並非所有軍籍都作降軍。這份軍籍回條留待最後覆讀。'],['yeArrival'],{any:['yeParley','battle:ye']});
 A('yeCivil','22-3','yeHousehold','民戶代表','確認鄴城民籍',['民戶不列戰俘，原籍與寄籍分開。失散家人仍可查找，不能因交城抹去。'],['yeArrival'],{any:['yeParley','battle:ye']});
 A('weiSettled','22-3','yeOffice','魏方代簽官','覆讀魏方交割文書',['軍籍與民籍兩份回條俱在，城冊、糧額、留守去向逐項核過。','魏方交割文書由我當面按印。交的是這一案的軍民簿，尚有未返軍民，也各自留下去向。'],['yeMilitary','yeCivil'],{seal:'wei'});
 B('ye','yePost','luoOuter',['yeArrival'],31,'鄴城守將');

 A('xiangLetter','23-1','xiangPost','驛丞','核東線軍令',['長安東線文書已核。襄陽城內可補給，渡江仍往漢水渡口；城裡的驛站不代船家點名。'],['departEast']);
 A('ferryMaster','23-1','ferry','渡頭','詢問兩岸水勢',['近岸石階能下船，對岸接應還未排好。先看客簿，再找渡官核兩岸的人手，別把上船當到江陵。'],['xiangLetter']);
 A('ferryGuests','23-1','ferryOffice','客簿吏','核漢水客簿',['老人、傷戶與運糧船各有記錄。先核人，再核糧，途中少了一條船也能回頭查，不能就此算齊。'],['ferryMaster']);
 A('ferryOpen','23-1','ferryOffice','渡官','交兩岸接應安排',['近岸留守與對岸接應均有人簽名，航路可以走。這份安排只開渡，江陵外港還須點到。'],['ferryGuests']);
 A('riverPeople','23-2','ferry','船家','點老人與傷戶',['老人與傷戶先上穩妥的船，每戶同船者都記下。請把人帳留到外港點收。'],['ferryOpen']);
 A('riverFood','23-2','ferry','糧船管事','點民船糧數',['民糧另船裝載、封繩另記，不能拿人帳代糧帳。到港還要核實到。'],['riverPeople']);
 A('riverEscort','23-2','ferry','船家','沿接應航路護送',['渡官兩岸接應已備，先護民船過近岸，再順水到江陵外港。途中未點收的船，請到外港尋船復核。'],['riverFood'],{group:'river',choice:'escort'});
 A('harborPeople','23-2','harbor','港口點名吏','點收到港人帳',['到港的老人與傷戶已逐戶點收。晚到的船記在尋船簿，不用回頭重打一場。'],['riverFood'],{any:['riverEscort','battle:river']});
 A('harborFood','23-2','harbor','港口糧吏','核實到民糧',['實到民糧與出渡封繩相合，晚到的糧船另列待核。人與糧各是一份帳。'],['riverFood'],{any:['riverEscort','battle:river']});
 A('findBoats','23-2','harbor','尋船吏','復核晚到民船',['失散船戶回條與原渡口客簿核過，晚到的人、糧都已有接收去處。已救到的家人不再重列失散。'],['harborPeople','harborFood']);
 A('jiangArrange','23-3','jiangPost','水驛吏','調派東線接應車',['本線尚無先遣糧車，我按人帳和糧數調車接應。接應所需的車馬已由水驛備妥。'],['harborPeople','harborFood']);
 A('jiangSupply','23-3','jiangPost','運糧吏','核水驛補給',['到站糧車已點清，只供本線接應使用。運輸先遣若已辦過，這裡不再重領或扣料。'],['harborPeople','harborFood'],{any:['jiangArrange','support:east'],support:'east'});
 A('resettle','23-3','jiangShelter','安置吏','核安置名簿',['實到人戶分到住處，傷戶近醫棚，民糧領取另記。這是常規安置，不表示所有晚船都已找齊。'],['harborPeople','harborFood']);
 A('personalVisit','23-3','jiangShelter','船家家屬','當面安置晚到船戶',['晚船的人與糧都核回來了，我們在這裡見到家人。這份當面接收留給吳使查驗，不拿別人的回條代簽。'],['findBoats','resettle']);
 A('wuTrust','23-3','jiangShelter','吳方使者','接受吳使答謝',['你把人帶到，也把糧還給原戶，這份信任我願親自作證。日後議建業城門，先到外港找我核身分。'],['personalVisit']);
 A('jianglingReady','23-3','jiangPost','水驛吏','交江陵水驛兩冊',['人帳、民糧與安置簿逐筆核過，接應補給也已備。','江陵水驛交接到此，可循航路往濡須。這不是吳方交割，建業城內還有軍港兩筆。'],['resettle','jiangSupply']);
 B('river','ferry','ferry',['riverFood'],30,'截江水軍頭目','water');

 A('ruxuBoats','24-1','ruxuFerry','船家','核濡須民船與送糧名單',['江陵水驛交接已畢，可走的船與送糧名單在此。未點收的晚船仍可回江陵復核，這裡不補造原港名冊。'],['jianglingReady']);
 A('ruxuArrival','24-1','ruxuFerry','寨吏','核抵達與修船安排',['抵達船隻已查。寨內有固定船塢、糧庫與水軍守備署，先看修船點再到署裡交航路。'],['ruxuBoats']);
 A('ruxuPass','24-1','ruxuFerry','寨吏','議定入寨',['船名與糧單相合，可入寨整修交接。糧庫和修船塢仍由原吏值守，依原班繼續看守。'],['ruxuArrival'],{group:'ruxu',choice:'parley'});
 A('ruxuRepair','24-1','ruxu','船塢匠','檢查船隻修整',['接縫與槳架已補好，航路仍須到守備署由寨吏交付。所需木料已由船塢備齊。'],['ruxuArrival'],{any:['ruxuPass','battle:ruxu']});
 A('ruxuRoute','24-1','ruxuOffice','寨吏','交濡須航路',['船塢修整、補給與入寨名簿已核。前方可赴建業外港，回江陵仍走外渡。','航路交清，沒有把一次水寨通行算作建業開門。'],['ruxuRepair']);
 A('shoreFamily','24-1','shoreHouse','岸邊住戶','查返鄉船戶',['我們在這裡等晚船，戶名與糧數仍請回江陵港查。這封口信可補找人的方向，不能替原港簽到。'],['ruxuBoats']);
 A('jianIdentity','24-2','jianHarbor','吳方使者','核吳使身分與民船證據',['江陵的人帳、民糧去向和當面安置俱在，我的身分也由港吏核過。我願出面議城門，入城後仍請親點港簿。'],['ruxuRoute','wuTrust','findBoats']);
 A('jianParley','24-2','jianGate','建業守將','讀保民開門協議',['保民與安置的條目逐項讀過，民船原籍、寄糧和屋舍不作軍賞。','協議讀完，我願交門。請再與守卒核值守簿，城內兩筆仍要親自辦。'],['jianIdentity'],{group:'jianye',choice:'parley'});
 A('jianGateBook','24-2','jianGate','守門卒','核建業值守簿',['城門值守逐班交清，可進主街。外港回冊還在，回江陵補查也不封路。','交的是城門，不是百姓的家。港口的冊還在，你進城親自點。'],['ruxuRoute'],{any:['jianParley','battle:jianye']});
 A('jianLost','24-3','jianMarket','港務吏','核攻城後失散戶',['進城時走散的家戶逐戶查回。民戶與被俘軍籍分開，不能把百姓寫作戰俘。現在可恢復市集服務。'],['jianGateBook'],{route:{group:'jianye',value:'battle'}});
 A('jianPort','24-3','jianPort','港務吏','核復航與民船',['外港、城內碼頭的復航與民船帳已核，原糧去向仍照冊。這是民港回條。'],['jianGateBook']);
 A('jianMilitary','24-3','jianCouncil','軍籍吏','核吳方守軍去向',['留守、撤離、歸附逐條列出；失蹤者尚待查證，不妄記生死。這是軍籍回條。'],['jianGateBook']);
 A('wuSettled','24-3','jianCouncil','吳方代簽官','讀交割文書並按印',['民港與軍籍兩筆均在，各自的案件與城門來路已對上。','吳方交割文書由我讀完、按印。入城、打勝或只交江陵，都不能代替這一步。'],['jianPort','jianMilitary'],{seal:'wu',market:true});
 B('ruxu','ruxuFerry','harbor',['ruxuArrival'],31,'濡須水軍守將','water');
 B('jianye','jianGate','jianHarbor',['ruxuRoute'],32,'建業守城副將');

 A('reopenEntry','25-1','luoOuter','復市軍吏','核兩地交割來路',['鄴城魏方與建業吳方的交割同屬這次軍務，兩地案件都核對了。可入東市辦復市，之前的洛陽城冊仍保留。'],['weiSettled','wuSettled'],{bothSeals:true});
 A('marketPass','25-1','luoyang','攤商代表','核復市通行',['兩地交割已對上，回鄉攤商可照原戶登記。請再到倉署核兩地民糧，不能只把牌子掛上就算復市。'],['reopenEntry']);
 A('reopenGrain','25-1','luoGrain','倉吏','核兩地民糧',['魏、吳兩地送達與留用的民糧分冊核清，不動你的本金，也不強索行囊藥物。','東市開鋪與糧額俱有回條，復市可記入。'],['marketPass']);
 A('weiPlacement','25-2','luoShelter','安置軍吏','簽魏方安置軍籍',['魏方留守與安置軍籍已逐項簽收，民籍仍在民戶簿。這一張只屬魏方，不能代吳方。'],['reopenGrain','weiSettled']);
 A('wuPlacement','25-2','luoShelter','安置軍吏','簽吳方安置軍籍',['吳方安置與留守去向逐項簽收，與魏方分冊。已簽的那一冊不用重辦。'],['reopenGrain','wuSettled']);
 A('weiSeal','25-2','luoCouncil','史官','覆驗魏印',['這枚魏印的案件、軍籍與鄴城回條相合。另一枚必須是建業的吳印，不能以同印兩份頂替。'],['weiPlacement'],{verifySeal:'wei'});
 A('wuSeal','25-2','luoCouncil','史官','覆驗吳印',['這枚吳印對上建業軍港兩冊，與魏印各自獨立。兩印只認同一次軍務的來源。'],['wuPlacement'],{verifySeal:'wu'});
 A('finalCouncil','25-2','luoCouncil','議事主持','議定兩地安置',['兩地安置分冊已交，雙印來源也核過。從此各地自報用糧，留守不再以換籍驅民。','回主街可往宣詔臺，最後由史官當面宣讀；議事署不代你宣告。'],['weiSeal','wuSeal'],{bothSeals:true});
 A('homeVisit','25-1','luoHouse','返鄉家屬','探望返鄉家戶',['回鄉的路與安置回條都留著。原來已團聚的人不再寫作失散，未清的只補那一筆。'],['reopenEntry']);
 A('unified','25-3','proclamation','史官','聽完宣詔',['復市、兩地安置與魏吳各印俱已入冊。先走哪條路、建業如何交門，均照實保留。','今日入冊的不是兩座城，是兩地的人從此不必再換籍避兵。'],['finalCouncil','reopenGrain','weiPlacement','wuPlacement'],{bothSeals:true});

 S('outer','長安外關',art('changan-outer-pass'),21,'長安');
 S('gate','長安城門',art('changan-gate'),21,'長安',['outerSeal']);
 S('changan','長安主街',art('changan-main'),21,'長安',['changanHandover']);
 S('grain','長安・糧倉',art('shared-granary'),21,'長安',['changanHandover']);
 S('council','長安・城署',art('changan-prefecture'),21,'長安',['changanHandover']);
 S('clinic','長安・醫館',art('weiwater-infirmary'),21,'長安',['changanHandover']);
 S('tongPost','潼關外驛',art('tongguan-post'),22,'潼關',['departWest']);
 S('tongGate','潼關關門',art('tongguan-gate'),22,'潼關',['tongLetter']);
 Object.assign(S('tongInner','潼關關內',art('tongguan-inner'),22,'潼關',['tongLetter']),{any:['tongParley','battle:tongguan']});
 Object.assign(S('tongOffice','潼關・守備署',room('縣衙-v1'),22,'潼關',['tongLetter']),{any:['tongParley','battle:tongguan']});
 S('luoOuter','洛陽外廓',art('luoyang-outer'),22,'洛陽',['tongHandover']);
 Object.assign(S('luoyang','洛陽東市',art('luoyang-market'),22,'洛陽',['luoRegister']),{any:['luoParley','battle:luoyang']});
 Object.assign(S('luoOffice','洛陽・城署',art('luoyang-prefecture'),22,'洛陽',['luoRegister']),{any:['luoParley','battle:luoyang']});
 Object.assign(S('luoGrain','洛陽・倉署',art('shared-granary'),22,'洛陽',['luoRegister']),{any:['luoParley','battle:luoyang']});
 S('yePost','鄴城外驛',art('ye-post'),22,'鄴城',['luoGrain']);
 Object.assign(S('ye','鄴城內城',art('ye-city'),22,'鄴城',['yeArrival']),{any:['yeParley','battle:ye']});
 Object.assign(S('yeOffice','鄴城・議事署',room('城主府大堂三-v2-方正議事廳'),22,'鄴城',['yeArrival']),{any:['yeParley','battle:ye']});
 Object.assign(S('yeHousehold','鄴城・戶籍所',room('役所'),22,'鄴城',['yeArrival']),{any:['yeParley','battle:ye']});
 S('xiangPost','襄陽南驛',art('xiangyang-post'),23,'襄陽',['departEast']);
 S('xiangOuter','襄陽外圍',art('xiangfan-outskirts'),23,'襄陽',['xiangLetter']);
 S('xiangyang','襄陽內城',art('xiangyang-city'),23,'襄陽',['xiangLetter']);
 S('ferry','漢水渡口',art('han-river-ferry'),23,'荊襄通舟',['xiangLetter']);
 S('ferryOffice','漢水渡口・渡務簿房',room('驛站'),23,'荊襄通舟',['ferryMaster']);
 Object.assign(S('harbor','江陵外港',art('jiangling-harbor'),23,'江陵',['riverFood']),{any:['riverEscort','battle:river']});
 for(const [id,name,img]of [['jiangling','江陵水港街坊','江陵城內-v1'],['jiangShelter','江陵・安置所','shared-shelter'],['jiangPost','江陵・水驛','common-post']])Object.assign(S(id,name,art(img),23,'江陵',['riverFood']),{any:['riverEscort','battle:river']});
 S('ruxuFerry','濡須外渡',art('ruxu-ferry'),24,'濡須水寨',['jianglingReady']);
 Object.assign(S('ruxu','濡須水寨',art('ruxu-fort'),24,'濡須水寨',['ruxuArrival']),{any:['ruxuPass','battle:ruxu']});
 Object.assign(S('ruxuOffice','濡須・守備署',room('縣衙-v1'),24,'濡須水寨',['ruxuArrival']),{any:['ruxuPass','battle:ruxu']});
 S('shoreHouse','濡須・岸邊民居',art('common-house'),24,'濡須水寨',['ruxuBoats']);
 S('jianHarbor','建業外港',art('jianye-harbor'),24,'建業',['ruxuRoute']);
 S('jianGate','建業城門',art('jianye-gate'),24,'建業',['ruxuRoute']);
 S('jianye','建業主街',art('jianye-main'),24,'建業',['jianGateBook']);
 S('jianMarket','建業市坊',art('jianye-market'),24,'建業',['jianGateBook']);
 S('jianPort','建業・港務署',room('役所'),24,'建業',['jianGateBook']);
 S('jianCouncil','建業・城署',room('城主府大堂三-v2-方正議事廳'),24,'建業',['jianGateBook']);
 S('luoShelter','洛陽・安置所',art('shared-shelter'),25,'洛陽',['reopenEntry']);
 S('luoCouncil','洛陽・議事署',art('luoyang-palace-hall'),25,'洛陽',['reopenEntry']);
 S('luoHouse','洛陽・歸途民居',art('common-house'),25,'洛陽',['reopenEntry']);
 S('proclamation','洛陽宣詔臺',art('luoyang-proclamation'),25,'洛陽',['finalCouncil']);
 // Palace wings keep the old municipal/action identifiers for existing saves.
 S('changanCourt','長安宮城前庭',art('changan-palace-court'),21,'長安',['changanHandover']);
 S('changanHall','長安王宮大殿',art('changan-palace-hall'),21,'長安',['changanHandover']);
 Object.assign(S('luoyangCourt','洛陽宮城前庭',art('luoyang-palace-court'),22,'洛陽',['luoRegister']),{any:['luoParley','battle:luoyang']});
 scenes.find(s=>s.id==='changanCourt').actors.push({who:'宮門衛',x:28,y:74,note:'由前庭石階登殿，出宮仍從南門。軍民簿冊與兩道軍令在太守府城署辦理。'});
 scenes.find(s=>s.id==='changanHall').actors.push({who:'典儀吏',x:29,y:42,note:'殿中兩列矮案為議事席位，中央留作通行。地方糧冊請到太守府核對，日常差役另在役所。'});
 scenes.find(s=>s.id==='luoyangCourt').actors.push({who:'宮門衛',x:72,y:73,note:'宮城與東市可往返。大殿待洛陽復市後開議，魏吳雙印與安置簿仍須逐項核實。'});
 const link=(a,b,la,lb,x=50,y=91,bx=50,by=91)=>{E(a,b,la,x,y);E(b,a,lb,bx,by);};
 E('outer','@渭水驛站','返回渭水驛站',50,92);
 link('outer','gate','往長安城門','返回外關',50,22);
 link('gate','changan','進長安主街','回城門',50,31);
 link('changan','grain','糧倉','回長安主街',85,38);
 link('changan','council','太守府','回長安主街',50,19);
 link('changan','clinic','醫館','回長安主街',20,20);
 link('gate','tongPost','西行潼關外驛','回長安城門',26,74);
 link('gate','xiangPost','東行襄陽南驛','回長安城門',73,74);
 link('tongPost','tongGate','往潼關關門','回外驛',50,20);
 link('tongGate','tongInner','入潼關','出西關門',50,35);
 link('tongInner','tongOffice','守備署','回關內石街',75,23);
 link('tongInner','luoOuter','東門往洛陽','回潼關東門',28,21);
 link('luoOuter','luoyang','進洛陽東市','回洛陽外廓',50,30);
 link('luoyang','luoOffice','太守府','回東市',24,20);
 link('luoyang','luoGrain','倉署','回東市',80,25);
 link('luoOuter','yePost','往鄴城外驛','回洛陽外廓',76,74);
 link('yePost','ye','進鄴城','回外驛',50,25);
 link('ye','yeOffice','議事署','回鄴城內城',50,20);
 link('ye','yeHousehold','戶籍所','回鄴城內城',22,29);
 link('xiangPost','xiangOuter','往襄陽外圍','回南驛',50,20);
 link('xiangOuter','xiangyang','進襄陽城','回城外',50,30);
 link('xiangOuter','ferry','往漢水渡口','回襄陽外圍',70,73);
 link('ferry','ferryOffice','渡務簿房','回渡口',24,32);
 link('ferry','harbor','循航路至江陵外港','沿航路回漢水渡口',72,35);
 link('harbor','jiangling','進水港街坊','回外港',50,25);
 link('jiangling','jiangShelter','安置所','回水港街坊',24,40);
 link('jiangling','jiangPost','水驛','回水港街坊',76,40);
 link('jiangPost','ruxuFerry','出發濡須外渡','回江陵水驛',50,73);
 link('ruxuFerry','ruxu','進水寨','回外渡',64,16);
 link('ruxuFerry','shoreHouse','岸邊民居','回外渡',80,61);
 link('ruxu','ruxuOffice','守備署','回水寨',50,23);
 link('ruxu','jianHarbor','赴建業外港','回濡須水寨',84,26);
 link('jianHarbor','jianGate','往建業城門','回外港',19,17);
 link('jianGate','jianye','進建業主街','回城門',50,30);
 link('jianye','jianMarket','往市坊','回主街',25,39);
 link('jianye','jianPort','港務署','回主街',78,39);
 link('jianye','jianCouncil','城署','回主街',50,20);
 link('luoyang','luoShelter','安置所','回東市',78,40);
 link('changan','changanCourt','宮城','離開',64,5);
 link('changanCourt','changanHall','大殿','離開',50,16);
 link('luoyang','luoyangCourt','宮城','離開',69,7);
 link('luoyangCourt','luoCouncil','大殿','離開',50,17);
 link('luoOuter','luoHouse','歸途民居','回外廓',24,65);
 link('luoyang','proclamation','往宣詔臺','回東市',50,14);
 // Fixed facilities share accepted interior art, but each has its own city, return point and stock.
 const cities=[
  {id:'changan',name:'長安',tier:3,chapter:21,home:[27,26],points:[[21,45],[18,63],[67,61],[87,18],[81,49],[87,66]],weapons:['sword','lance','halberd','fan','staff']},
  {id:'luoyang',name:'洛陽',tier:3,chapter:22,home:[66,48],points:[[24,35],[20,74],[79,72],[24,49],[80,57],[20,61]],weapons:['blade','spear','axe','bow']},
  {id:'ye',name:'鄴城',tier:3,chapter:22,home:[24,45],points:[[78,46],[24,65],[80,34],[75,25],[24,82],[78,65]],weapons:['sword','lance','halberd','fan','staff']},
  {id:'xiangyang',name:'襄陽',tier:3,chapter:23,home:[38,17],points:[[67,30],[23,72],[78,62],[20,20],[76,85],[18,43]],weapons:['blade','spear','axe','bow']},
  {id:'jiangling',name:'江陵',tier:3,chapter:23,points:[[22,55],[23,70],[78,70],[75,17],[33,16],[22,28]],weapons:['sword','lance','halberd','fan','staff']},
  {id:'jianMarket',name:'建業',tier:3,chapter:24,home:[52,14],points:[[25,32],[22,52],[77,66],[77,23],[77,43],[32,71]],weapons:['blade','spear','axe','bow']}
 ];
 const facilities=[['客棧','客棧'],['武器鋪','武器店'],['道具鋪','道具店'],['役所','役所'],['驛站','驛站'],['防具鋪','防具店']];
 for(const city of cities){const parent=scenes.find(s=>s.id===city.id);facilities.forEach(([label,facility],i)=>{
  const id=city.id+'-'+facility,s=S(id,city.name+'・'+label,room(facility),city.chapter,city.name,parent.requires);if(parent.any)s.any=parent.any;
  s.service={city:city.name,facility,market:city.name==='建業'};s.actors.push({who:facility==='役所'?'役吏':facility==='驛站'?'驛卒':facility==='客棧'?'店家':'掌櫃',x:50,y:46,service:true});
  link(city.id,id,label,'回'+parent.name,...city.points[i]);
 });
 const home=S(city.id+'-home',city.name+'・民居',art('common-house'),city.chapter,city.name,parent.requires);if(parent.any)home.any=parent.any;home.actors.push({who:'居民',x:50,y:45,note:city.name+'的屋舍各有原戶。軍令到城署辦，日常登記在役所；回訪仍可循原路往來。'});link(city.id,home.id,'民居','回'+parent.name,...(city.home||[79,84]));
 }
 const passRooms=[['tongBarracks','潼關・兵舍','tongInner','兵舍',25,43,'留守營舍名冊在關吏處，輪值不因通關而取消。'],['tongGrainStore','潼關・糧庫','tongInner','糧庫',75,44,'關糧與過關糧分記，完成守備署交簿後仍可回來。'],['tongStable','潼關・馬廄','tongInner','馬廄',75,70,'驛馬在固定馬廄歇息，西門回長安、東門往洛陽。'],['ruxuStore','濡須・糧庫','ruxu','糧庫',23,67,'船糧先點名單，入寨不等於到建業。']];
 for(const [id,name,parent,label,x,y,note]of passRooms){const p=scenes.find(s=>s.id===parent),s=S(id,name,art(label==='糧庫'?'shared-granary':label==='兵舍'?'shared-barracks':'shared-stable'),p.chapter,p.place,p.requires);if(p.any)s.any=p.any;s.actors.push({who:'值守吏',x:50,y:43,note});link(parent,id,label,'返回'+p.name,x,y);}
 const npcPositions={outer:[['外關軍吏',35,45],['接收糧吏',73,62]],gate:[['民車車主',22,48],['守門副將',77,43],['軍令牌',50,62]],changan:[['街坊長',50,44]],grain:[['糧吏',24,33],['民戶代表',76,38]],council:[['荊襄信使',28,51],['議事主持',52,29]],clinic:[['醫官',31,40],['諸葛亮',70,48]],tongPost:[['驛丞',35,42],['運糧吏',73,65]],tongGate:[['關吏',37,53]],tongOffice:[['守備吏',50,32]],luoOuter:[['城門書吏',32,42],['逃民代表',24,70],['守軍使者',73,52],['復市軍吏',52,68]],luoOffice:[['城署書吏',50,35]],luoGrain:[['倉吏',26,34]],yePost:[['驛丞',30,42],['議降使者',72,50]],yeOffice:[['軍籍吏',28,42],['魏方代簽官',53,27]],yeHousehold:[['民戶代表',53,41]],xiangPost:[['驛丞',42,43]],ferry:[['渡頭',52,45],['船家',74,47],['糧船管事',69,70]],ferryOffice:[['客簿吏',28,44],['渡官',57,30]],harbor:[['港口點名吏',31,41],['港口糧吏',73,56],['尋船吏',29,68]],jiangPost:[['運糧吏',28,44],['水驛吏',53,30]],jiangShelter:[['安置吏',29,35],['船家家屬',69,49],['吳方使者',31,68]],ruxuFerry:[['船家',32,46],['寨吏',73,45]],ruxu:[['船塢匠',72,49]],ruxuOffice:[['寨吏',50,33]],shoreHouse:[['岸邊住戶',52,43]],jianHarbor:[['吳方使者',42,48]],jianGate:[['建業守將',34,48],['守門卒',73,50]],jianMarket:[['港務吏',50,55]],jianPort:[['港務吏',50,40]],jianCouncil:[['軍籍吏',28,42],['吳方代簽官',53,27]],luoyang:[['攤商代表',50,56]],luoShelter:[['安置軍吏',50,40]],luoCouncil:[['史官',30,49],['議事主持',53,30]],luoHouse:[['返鄉家屬',50,43]],proclamation:[['史官',50,35]]};
 for(const [scene,actors]of Object.entries(npcPositions))for(const [who,x,y]of actors)N(scene,who,x,y);
 // Dispatch conditions are captured when that line actually departs; later recovery never rewrites used support.
 for(const [id,name,parent,image,side,lives,city,x,y]of [
  ['westAid','潼關・先遣糧站','tongPost','shared-granary','west',['recovered'],'長安',23,59],
  ['eastAid','漢水・接應所','ferryOffice','shared-shelter','east',['resting'],'襄陽',76,62],
  ['localAid','長安・地方補給所','changan-道具店','common-post',null,['unknown','alive-unsettled','deceased'],'長安',78,55]
 ]){const p=scenes.find(s=>s.id===parent),s=S(id,name,art(image),p.chapter,p.place,p.requires);s.aid={side,lives};s.service={city,facility:'道具店'};s.actors.push({who:'補給吏',x:48,y:43,service:true});link(parent,id,name.split('・')[1],'返回'+p.name,x,y);}
 const retail=name=>{const city=cities.find(c=>c.name===name);return city?{tier:city.tier,weapons:city.weapons,goods:[{id:'redHeartPill',name:'赤心丹',price:30}],horse:'良馬'}:null;};
 const actionIndex=Object.fromEntries(actions.map(a=>[a.id,a])),indexes=()=>actionIndex;
 const validPrior=p=>!!p&&typeof p.wuzhangRun==='string'&&p.wuzhangRun.length>0&&['withdraw','hold','撤線','協守'].includes(p.ending)&&p.pass==='weiwater-seal-registered';
 const priorKey=p=>p&&JSON.stringify([p.wuzhangRun,p.ending,p.pass]);
 const initial=(prior,caseId)=>({version:1,prior:{wuzhangRun:prior.wuzhangRun,ending:prior.ending,pass:prior.pass},caseId,proofs:{},routes:{},departed:{},support:{},battles:{},seals:{}});
 const valid=p=>!!p&&p.version===1&&validPrior(p.prior)&&typeof p.caseId==='string'&&p.caseId.length>0;
 function has(p,key){
  if(!valid(p))return false;const memo=new Map(),visiting=new Set();
  function walk(k){if(memo.has(k))return memo.get(k);if(visiting.has(k))return false;visiting.add(k);const result=check(k);visiting.delete(k);memo.set(k,result);return result;}
  function check(k){
   if(k.startsWith('support:')){const side=k.slice(8),s=p.support?.[side];return s?.caseId===p.caseId&&s.from===p.firstDeparted&&s.from!==side&&walk('departEast')&&walk('departWest');}
   if(k.startsWith('battle:')){const id=k.slice(7),b=battles[id],r=p.battles?.[id];return !!b&&r?.caseId===p.caseId&&r.outcome==='victory'&&typeof r.runId==='string'&&r.runId.length>0&&b.requires.every(walk);}
   const a=actionIndex[k],r=p.proofs?.[k];if(!a||r?.caseId!==p.caseId||r.scene!==a.scene||typeof r.token!=='string'||!r.token)return false;
   if(!a.requires.every(walk)||a.any&&!a.any.some(walk))return false;
   if(a.group&&p.routes?.[a.group]!==a.choice||a.route&&p.routes?.[a.route.group]!==a.route.value)return false;
   return true;
  }
  return walk(key);
 }
 const life=(p,context={})=>has(p,'consent')?'recovered':context.life||'unknown';
 const sealValid=(p,side)=>{const s=p?.seals?.[side],key=side==='wei'?'weiSettled':'wuSettled';return has(p,key)&&s?.side===side&&s.caseId===p.caseId&&s.source===key&&s.proof===p.proofs[key].token;};
 const bothSeals=p=>sealValid(p,'wei')&&sealValid(p,'wu');
 const marketOpen=p=>has(p,'jianGateBook')&&(p.routes.jianye==='parley'||has(p,'jianLost'));
 function can(p,key,scene,context={}){
  const a=indexes()[key];if(!valid(p)||!a||a.scene!==scene||has(p,key)||p.pending)return false;
  if(key==='tongArrange'&&has(p,'support:west')||key==='jiangArrange'&&has(p,'support:east'))return false;
  if(!a.requires.every(k=>has(p,k))||a.any&&!a.any.some(k=>has(p,k)))return false;
  if(a.group&&p.routes?.[a.group]&&p.routes[a.group]!==a.choice)return false;
  if(a.route&&p.routes?.[a.route.group]!==a.route.value)return false;
  if(a.life&&!a.life.includes(life(p,context))||a.pang&&context.pang!==a.pang)return false;
  if(a.market&&!marketOpen(p)||a.bothSeals&&!bothSeals(p)||a.verifySeal&&!sealValid(p,a.verifySeal))return false;
  return true;
 }
 function apply(p,key,scene,context={},token){
  if(!can(p,key,scene,context)||typeof token!=='string'||!token)return false;
  const a=indexes()[key];p.proofs[key]={caseId:p.caseId,scene,token};
  if(a.group)p.routes[a.group]=a.choice;
  if(a.depart){p.firstDeparted??=a.depart;p.departed[a.depart]={caseId:p.caseId,life:life(p,context)};if(p.firstDeparted!==a.depart){p.support[a.depart]={caseId:p.caseId,from:p.firstDeparted,used:false};}}
  if(a.support&&p.support[a.support])p.support[a.support].used=true;
  if(a.seal)p.seals[a.seal]={side:a.seal,caseId:p.caseId,source:key,proof:token};
  if(key==='unified')p.ending={caseId:p.caseId,first:p.firstDeparted,jianye:p.routes.jianye,life:life(p,context),pang:context.pang||'unknown'};
  return true;
 }
 const battleGroup=id=>({changan:'changan',tongguan:'tongguan',luoyang:'luoyang',ye:'ye',river:'river',ruxu:'ruxu',jianye:'jianye'})[id];
 const canBattle=(p,id,scene)=>valid(p)&&!!battles[id]&&battles[id].scene===scene&&!p.pending&&!p.routes?.[battleGroup(id)]&&battles[id].requires.every(k=>has(p,k));
 function begin(p,id,scene,runId){if(!canBattle(p,id,scene)||!runId)return false;p.pending={id,runId,caseId:p.caseId,scene};return true;}
 function settle(p,id,runId,outcome){if(!valid(p)||p.pending?.id!==id||p.pending.runId!==runId||p.pending.caseId!==p.caseId||!['victory','retreat','defeat'].includes(outcome))return false;p.last={id,runId,outcome,caseId:p.caseId};delete p.pending;if(outcome==='victory'){p.battles[id]={...p.last};p.routes[battleGroup(id)]='battle';}return true;}
 const available=(p,s)=>valid(p)&&s.requires.every(k=>has(p,k))&&(!s.any||s.any.some(k=>has(p,k)))&&(!s.aid||(s.aid.side?[p.departed?.[s.aid.side]]:Object.values(p.departed||{})).some(d=>d?.caseId===p.caseId&&s.aid.lives.includes(d.life)));
 const visibleActor=(p,who,context)=>who!=='諸葛亮'||life(p,context)==='resting'||life(p,context)==='recovered';
 const lifeLabels={unknown:'病況待查，姜維暫代','alive-unsettled':'已見存活，尚待醫棚安置',resting:'生還休養，姜維前線主事',recovered:'醫官核可並同意出席',deceased:'已查證病逝，姜維正式接印'};
 function lines(p,key,context={}){
  const a=indexes()[key];if(!a)return [];
  let out=a.lines.map(l=>[...l]);
  if(['orders','finalCouncil'].includes(key)){
   const status=life(p,context),who=status==='recovered'?'諸葛亮':'姜維';
   out=out.map(([n,t])=>[n==='議事主持'||n==='姜維'?who:n,t]);
   out.unshift([who,status==='deceased'?'先師病逝已有查證，接印由我負責。原告別與空席照舊保留。':status==='resting'?'孔明仍在休養，前線由我主事；醫館會繼續照料。':status==='recovered'?'醫官核可，我也同意到場。先保民糧，再議兩地軍務。':status==='alive-unsettled'?'軍醫已當面見過孔明，請先到渭水醫棚妥善安置。我暫代軍務，等候後報。':'病況尚待查明，我先暫代軍務，不據傳言寫訃報。']);
   if(key==='orders')out.splice(1,0,[who,status==='recovered'?'西線出發時可在潼關外驛另設先遣糧站，方便沿途補給。':status==='resting'?'若先按現下人手赴東線，漢水渡口可另設接應所。':'我已與地方糧吏商量，前隊動身後可在長安開一處補給所。']);
   if(has(p,'pangLetter'))out.splice(1,0,['醫官','龐統同意轉呈的分倉手札已在，仍以休養記錄為準，不作本人到場。']);
  }
  if(a.support&&p.support?.[a.support])out.unshift(['運糧吏',a.support==='east'?'先行西線留下的已點糧車已到，免去再次籌車；原港人帳與糧帳仍須核實。':'先行東線送來的水路物資已到，免去再次籌備；關內糧線仍須親核。']);
  if(key==='homeVisit')out=[[has(p,'wuTrust')?'船家家屬':'港務吏家屬',has(p,'wuTrust')?'多虧江陵那回當面安置，我們沿原路回鄉。已團聚的人都在冊裡，不再列失散。':'港務吏把安置去處逐戶寫清，我們才找回回鄉的路。此處只記實際安置，不冒作當年護船的人。']];
  return out;
 }

 // Scene connections and permanent facilities are appended below.
 return {actions,scenes,battles,chapters,cities,retail,initial,validPrior,priorKey,valid,has,can,apply,life,lifeLabels,lines,sealValid,bothSeals,marketOpen,canBattle,begin,settle,available,visibleActor};
});
