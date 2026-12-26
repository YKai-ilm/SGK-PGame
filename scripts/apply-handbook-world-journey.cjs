'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const target=path.resolve(__dirname,'../dist/swallow/guide');
const html=(x)=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(url,label)=>'<a href="'+html(url)+'">'+html(label)+'</a>';
const detail='副章節劇情.html', plan='劇情進度與規劃.html';
const d=id=>detail+'?id='+id, ch=n=>'蜀線第'+n+'章攻略.html';
for(const name of ['pingyuan-town.webp','xiaopei-town.webp','xuchang-town.webp','xudu-plum-court.webp','xudu-outer-post.webp','xuzhou-outer-post.webp','gucheng-approach.webp','gucheng-westgate.webp','gucheng-westgate-inner.webp','runan-camp.webp','xinye-country-road.webp','longzhong-cottage.webp','longzhong-hall.webp','xinye-south-road.webp','xinye-south-rally.webp','fancheng-south-gate.webp','changban-footpath.webp','changban-rearguard.webp','changban-bridgehead.webp','chaisang-river-camp.webp','red-cliffs-water-camp.webp','huarong-road.webp','huarong-refuge-shelter.webp','jiangling-south-landing.webp','southern-jingzhou-valley.webp','changsha-outskirts.webp','guiyang-county-office.webp','jiangkou-envoy-pavilion.webp','fucheng-guest-hall.webp','jiameng-road.webp','luocheng-mountain-path.webp','luocheng-field-hq.webp','bajun-river-camp.webp','bajun-riverbank.webp','jiameng-north-gate.webp','chengdu-outskirts.webp','yangping-valley.webp','dingjun-foothills.webp','hanshui-shu-camp.webp','xiangfan-outskirts.webp','jingzhou-abandoned-ferry.webp','maicheng-night-ford.webp','chengdu-suburban-altar.webp'])fs.copyFileSync(path.join(__dirname,'handbook-world-scenes',name),path.join(target,'shu-scenes',name));
const read=n=>fs.readFileSync(path.join(target,n),'utf8'), write=(n,s)=>fs.writeFileSync(path.join(target,n),s);
function replace(s,p,f){assert.match(s,p);return s.replace(p,f);}
const scope={};scope.window=scope;vm.runInNewContext(read('吞食蜀線資料.js'),scope,{timeout:1000});
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../攻略版本資料.js'),'utf8'),scope,{timeout:1000});
const formalIds=new Set(scope.GuideChapterRows.filter(row=>row[3]==='已實裝').map(row=>row[0]));
if(formalIds.has('18-4'))fs.copyFileSync(path.join(__dirname,'handbook-world-scenes','baidi-evening-hall.webp'),path.join(target,'shu-scenes','baidi-evening-hall.webp'));
if(formalIds.has('18-3'))fs.copyFileSync(path.join(__dirname,'handbook-world-scenes','yiling-forest-retreat.webp'),path.join(target,'shu-scenes','yiling-forest-retreat.webp'));
if(formalIds.has('18-2'))fs.copyFileSync(path.join(__dirname,'handbook-world-scenes','langzhong-expedition-camp.webp'),path.join(target,'shu-scenes','langzhong-expedition-camp.webp'));
const xiaopeiLive=formalIds.has('7-1'), xiapiLive=formalIds.has('7-2'), xiapiChapterLive=formalIds.has('7-3'), xuduLive=formalIds.has('8-1'), xuduOutLive=formalIds.has('8-2'), xuduChapterLive=formalIds.has('8-3'), guchengLive=formalIds.has('9-1'), guchengGateLive=formalIds.has('9-2'), guchengChapterLive=formalIds.has('9-3'), xinyeLive=formalIds.has('10-1'),longzhongLive=formalIds.has('10-2'), xinyeChapterLive=formalIds.has('10-3'), fanchengLive=formalIds.has('11-1'), changbanLive=formalIds.has('11-2'), changbanEndLive=formalIds.has('11-3'), chaisangLive=formalIds.has('12-1'), waterCampLive=formalIds.has('12-2'),huarongLive=formalIds.has('12-3'),jianglingLive=formalIds.has('13-1'),valleyLive=formalIds.has('13-2'),changshaLive=formalIds.has('13-3'),guiyangLive=formalIds.has('13-4'),envoyLive=formalIds.has('13-5'),fuchengLive=formalIds.has('14-1'),jiamengLive=formalIds.has('14-2'),luochengLive=formalIds.has('14-3'),luochengHQLive=formalIds.has('14-4'),bajunLive=formalIds.has('15-1'),northChapterLive=formalIds.has('15-2'),chengduLive=formalIds.has('15-3'),yangpingLive=formalIds.has('16-1'),dingjunLive=formalIds.has('16-2'),hanshuiLive=formalIds.has('16-3'),xiangfanLive=formalIds.has('17-1'),wildFerryLive=formalIds.has('17-2'),maichengLive=formalIds.has('17-3'),accessionLive=formalIds.has('18-1');
const rounds={
5:{name:'北地結援',home:'beiping',loc:'北平城與北平軍營分開；白狼坡連軍營。平原城與平原驛道分開。',
nodes:{
beiping:['北平城','城鎮',[['北平軍營','camp'],['北地轉場候選','north']],true],
camp:['北平軍營','營地',[['回北平城','beiping'],['前往白狼坡','wolf','march']],false],
wolf:['白狼坡','護民戰點',[['回北平軍營','camp']],false],
north:['北地轉場候選','手冊換區，不代表大地圖直連',[['回北平城','beiping'],['轉看平原城','pingyuan']],false],
pingyuan:['平原城','城鎮',[['回北地轉場','north'],['前往平原驛道','pingroad','roster']],true,'shu-scenes/pingyuan-town.webp'],
pingroad:['平原驛道','章末交接',[['回平原城','pingyuan']],false]},
actions:[
['camp','letter',null,'公孫瓚：領取白馬軍書','已領邊民名冊。此刻仍可回北平整備。'],
['camp','march','letter','軍吏：問白狼坡路線','已問清斷車所在，北平軍營開放前往白狼坡。'],
['wolf','scout','march','趙雲：確認斷車與撤離順序','先接困在斷車旁的邊民；趙雲負責後隊，未加入隊伍。'],
['wolf','win','scout','模擬護送取勝','護送成功。請在白狼坡跟趙雲清點，不會自動過關。'],
['wolf','count','win','趙雲：清點最後一車','清點完成。請走回北平軍營交名冊。'],
['camp','roster','count','公孫瓚：收下邊民名冊','北平已覆命。轉往平原城可走平原驛道。'],
['pingroad','farewell','roster','公孫瓚與趙雲：話別','趙雲仍留白馬軍。接著向驛卒問南方消息。'],
['pingroad','done','farewell','驛卒：詢問徐州難民','北地結援完成。徐州故城新難從北門接應開始。']
]},
6:{name:'徐州救難',home:'xuzhou',loc:'徐州仍用原城主府、役所、城西與街坊。北門接應和泗水渡路是受難期任務轉點。',
nodes:{
xuzhou:['徐州城','原有城鎮',[['赴徐州北門接應點','gate'],['入原城主府','palace']],true,'徐州城內城-v3-王宮役所對調.webp'],
gate:['徐州北門','任務接應點',[['回徐州城','xuzhou'],['前往泗水退路','ford','list']],false],
ford:['泗水退路','渡路／撤民戰點',[['回徐州北門','gate']],false],
palace:['徐州城主府','既有主官場所',[['回徐州城','xuzhou']],false]},
actions:[
['gate','alarm',null,'門吏與陶謙：接徐州急報','陶謙請求先保百姓出城，北門可繼續找糜竺。'],
['gate','list','alarm','糜竺：領撤民名冊','開泗水渡路。請把名冊交給船家。'],
['ford','boat','list','船家：交付名冊、確認船次','已開始有序撤民，可以模擬迎戰曹軍先鋒。'],
['ford','win','boat','模擬守住撤民渡口','先鋒已退。還要在泗水確認最後一船。'],
['ford','count','win','船家：清點最後一船','撤民數已核對。走回徐州，由城內進原城主府。'],
['palace','trust','count','陶謙：託付徐州','先聽託付，再核對未返者名冊。'],
['palace','register','trust','劉備：登記未返者','已團聚的兩個孩子不列未返者；其他未返者另冊尋訪。'],
['palace','seal','register','陶謙：見證交印','交印已見證。救人和交印是兩件事，重訪不再交印。'],
['palace','done','seal','糜竺：聽取小沛求宿軍報','收到小沛館舍事件線索，徐州原場景不撤換。']
]},
7:{name:'徐州易主',home:'xiaopei',loc:'小沛為城，館舍是共用客棧事件；下邳城外水門為戰點，白門樓是處置現場，不是日常設施。',
nodes:{
xiaopei:['小沛城','城鎮',[['入小沛館舍','inn'],['往徐州—下邳轉場候選','east']],true,'shu-scenes/xiaopei-town.webp'],
inn:['小沛館舍','共用客棧／章內事件',[['離開，回小沛城','xiaopei']],false,'共用室內場景/客棧-v1.webp'],
east:['徐州—下邳轉場候選','手冊換區，不代表大地圖直連',[['回小沛城','xiaopei'],['到下邳城外','outskirts']],false],
outskirts:['下邳城外','城外轉點',[['回徐州—下邳轉場','east'],['去下邳水門','water','lantern'],['入下邳城','xiapi','count']],false,'shu-scenes/xiapi.webp'],
water:['下邳水門',xiapiLive?'水門、停船處與撤離乾路':'水門任務外圍水岸；沿用城外候選，未畫水閘',[['回下邳城外','outskirts']],false,xiapiLive?'shu-scenes/xiapi-watergate.webp':'shu-scenes/xiapi.webp'],
xiapi:['下邳城','城鎮（此劇情時段暫管）',[['回下邳城外','outskirts'],['赴白門樓見證後續','tower','count']],true,'shu-scenes/xiapi-town.webp'],
tower:['白門樓','戰後處置事件',[['離開，回下邳城','xiapi']],false,'shu-scenes/baimen-tower.webp']},
actions:[
['inn','lodging',null,'呂布與糜竺：聽求宿與徐州消息','已記下館舍交涉與徐州船隻去向。此處仍能回小沛城。'],
['inn','lantern','lodging','陳登：問水門留燈','問到船人留燈，開下邳水門任務入口。'],
['water','plan','lantern','陳登：確認撤離乾路','確認船與撤離路後才開始水門接戰。'],
['water','win','plan','模擬守住水門撤離口','此勝只算守住撤離口，不在戰鬥結算決定呂布處置。'],
['water','count','win','陳登：核對船與傷者',xiapiChapterLive?'撤離已核對。請回城外，再進下邳城；由城內赴白門樓。':'撤離已核對。請回城外，再進下邳城。手冊可獨立預覽白門樓；正式遊戲尚未開放。'],
['tower','hearing','count','曹操與劉備：見證白門樓處置','戰後處置另記；不是水門戰利品。'],
['tower','done','hearing','糜竺：確認徐州交接','徐州暫交曹軍；不收府印、不發正式武將卡。']
 ]},
8:{name:'許都暗流',home:'xiapiOutside',loc:'許昌就是許都。驛路、城內、官署門前與青梅庭是四處不同的地方。許都外驛的驛舍、驗文和關口分開；徐州外驛是另一座外驛，封城不開。',
nodes:{
xiapiOutside:['下邳城外','已完成白門樓交接後的手冊起點',[['赴許都驛路','xuduRoad']],false,'shu-scenes/xiapi.webp'],
xuduRoad:['赴許都驛路','從石鋪大道入許昌；也可沿路回下邳。專用底圖僅用於手冊重測，不開大地圖捷徑。',[['回下邳城外','xiapiOutside'],['進許昌城內','xuchang']],false,'shu-scenes/xudu-approach.webp'],
xuchang:['許昌城內','許都街巷',[['回許都驛路','xuduRoad'],['去官署門前','office']],false,'shu-scenes/xuchang-town.webp'],
office:['許都官署門前','官署轉點',[['回許昌城內','xuchang'],['入青梅庭','plum']],false,'shu-scenes/xudu.webp'],
plum:['許都青梅庭','庭院與杯案',[['回官署門前','office'],['由東廊往許都外驛','xuduOut','routed']],false,'shu-scenes/xudu-plum-court.webp'],
xuduOut:['許都外驛','驛舍與驗文關口分開',[['回青梅庭','plum'],['入驛舍','house'],['出關走徐州方向驛道','eastRoad','checked']],false,'shu-scenes/xudu-outer-post.webp'],
house:['許都外驛驛舍','聽密信，不開付費驛站服務',[['回許都外驛','xuduOut']],false,'共用室內場景/驛站-v1.webp'],
eastRoad:['徐州方向驛道','出關後的任務驛道，不是徐州外驛',[['回許都外驛','xuduOut'],['赴徐州外驛','xuOut','warned']],false,'shu-scenes/xuzhou-direction-post-road.webp'],
xuOut:['徐州外驛','車冑封城，不可由此進徐州城',[['原路回徐州方向驛道','eastRoad']],false,'shu-scenes/xuzhou-outer-post.webp']},
actions:[
['plum','heard',null,'聽曹操與劉備','雷響後侍者收杯，不把這番話記在名冊上。可先離開；須另外向內侍問路。'],
['plum','routed','heard','內侍：問東廊','內侍只指明驛舍的方向，還沒交信。青梅聞雷完成；若要接 8-2，請自行往東。'],
['house','secret','routed','內侍：聽衣帶密信','密信私下聽取，不把姓名寫上名冊，也不交給驗文的人。'],
['xuduOut','checked','secret','驛卒：驗赴徐州文書','驗的是原有出關文書，只許過驛，不許入城；仍須自行選擇出關。'],
['eastRoad','warned','checked','驛卒：問徐州消息','車冑已封門。衣帶出關完成；留在原驛道，8-3 的外驛須另外前往。'],
['xuOut','parley','warned','車冑：持文書詢問封城','文書只許過驛，封城不會開。可先原路返回整備。'],
['xuOut','win','parley','模擬擊退守軍','取勝仍在外驛；原路返回不算撤出。要分道須走集結岔路。'],
['xuOut','split','win','從集結岔路撤離','沿這條路回徐州方向驛道。只記失散和古城線索，不判誰死亡、不改編隊與收藏。']
 ]},
9:{name:'千里重聚',home:'fromXu',loc:'古城驛道與古城西門外分開。9-1 只問路與安排傷者；9-2 才按鼓號迎蔡陽、進門相認；9-3 可另行去汝南營地。',
nodes:{
fromXu:['徐州方向驛道','已從外驛正式撤離的手冊起點',[['赴古城驛道','guRoad']],false,'shu-scenes/xuzhou-direction-post-road.webp'],
guRoad:['古城驛道','獨立驛棚、往西門及回程',[['回徐州方向驛道','fromXu'],['赴古城西門外','guGate','heard']],false,'shu-scenes/gucheng-approach.webp'],
guGate:['古城西門外','守卒、鼓台與蔡陽來路；第三聲前不開門',[['回古城驛道','guRoad'],['進古城西門內','guInner','drum3']],false,'shu-scenes/gucheng-westgate.webp'],
guInner:['古城西門內','城門內側與名簿，不是城鎮商店',[['回古城西門外','guGate'],['赴汝南營地','runan','roster']],false,'shu-scenes/gucheng-westgate-inner.webp'],
runan:['汝南營地','清點、結援與傳話，非城鎮或商店',[['回古城西門內','guInner']],false,'shu-scenes/runan-camp.webp']},
actions:[
['guRoad','heard',null,'驛卒：聽故人線索','北面來人沒報姓名，只問古城的鼓。劉備先安排傷者；仍須自行走到西門外。'],
['guGate','warned','heard','守卒：詢問西口','追兵到西口，提醒城門別先放箭。線索已記下；古城門、三鼓與相認是下一節。'],
['guGate','oldPact','warned','軍吏：查舊約','軍吏查對舊約；須另看門外關羽本人。'],
['guGate','guanSeen','oldPact','關羽：當面核話','本人已到，依鼓號報到、示警，最後一聲開門。'],
['guGate','drum1','guanSeen','擂第一聲：報到','第一聲只報到，不開門。'],
['guGate','drum2','drum1','擂第二聲：示警','示警已畢，可選迎蔡陽。'],
['guGate','win','drum2','模擬迎擊蔡陽','勝仍在門外；還要自己擂第三聲。'],
['guGate','drum3','win','擂第三聲：開門','西門開，可自選入門，不會自動相認。'],
['guInner','feiSeen','drum3','張飛：當面相認','張飛已現場相認，再核關羽同在。'],
['guInner','reunion','feiSeen','關羽與劉備：核對到場','三人在場已核對，不新增卡片或改戰鬥編隊。'],
['guInner','roster','reunion','名簿：補登確認的人','登記完成，9-2 到此。可回西門外，或另行赴汝南營地。'],
['runan','roll','roster','劉備：清點走散的人','在場逐一核對，未回者留一行，不視為死亡。'],
['runan','zhao','roll','趙雲：本人答允留下','趙雲可成為劇情候補，不自動上陣、不重發卡。'],
['runan','invite','zhao','驛卒：新野邀約','劉表邀約已聽完；第9章完成，仍可原路回古城。赴新野另見第 10 章。']
 ]},
10:{name:'新野立足',home:'runan',loc:'從汝南赴新野安民，接襄陽赴宴與檀溪脫險，再三訪隆中。三訪後入新野城主府部署博望，戰後回城覆命、核戶撤車與火攻，再循南道護送收隊。城內設施可進出；火起後暫不可入城。',
nodes:{
runan:['汝南營地','已聽完劉表邀約的手冊起點',[['赴新野','xinye']],false,'shu-scenes/runan-camp.webp'],
xinye:['新野鄉路','田埂、穀倉與鄉車車印',[['回汝南營地','runan'],['赴隆中茅廬','cottage','shu'],['赴新野南道','south','pledge']],false,'shu-scenes/xinye-country-road.webp'],
cottage:['隆中茅廬外','三次都走同一條原路；前兩訪只在屋外',[['回新野鄉路','xinye'],['進草堂','hall','third']],false,'shu-scenes/longzhong-cottage.webp'],
hall:['隆中草堂','第三訪才可入內見本人',[['回隆中茅廬外','cottage']],false,'shu-scenes/longzhong-hall.webp'],
south:['新野南道','普通回鄉路與安排撤民的南側出口不同',[['回新野鄉路','xinye'],['護送鄉親赴收隊處','rally','win']],false,'shu-scenes/xinye-south-road.webp'],
rally:['南道外・收隊處','實際護送到這裡後再聽斥候',[['回新野南道','south']],false,'shu-scenes/xinye-south-rally.webp']},


actions:[
['xinye','biao',null,'劉表：聽取落腳安排','新野提供立足之地，不替玩家辦戶籍、營防或屯糧。'],
['xinye','bei',null,'劉備：聽安民優先','先讓願意回來的百姓下種。'],
['xinye','shu',['biao','bei'],'徐庶：辨認穀倉外車印','辨明鄉車，不把百姓當敵軍；接續襄陽赴宴與檀溪，徐庶不入隊。'],
['cottage','first',null,'一訪：向童子詢問','先生不在，先回新野鄉路。'],
['cottage','second','firstReturn','二訪：向童子詢問','先生留有一圖，仍未見本人。'],
['cottage','map','second','查看留圖','看清留圖；沒有領取道具。回鄉路後才可第三訪。'],
['cottage','third','secondReturn','三訪：向童子詢問','先生在草堂，須自行進屋。'],
['hall','pledge','third','諸葛亮：聽取參謀承諾','承諾已記為劇情；不改編隊，不發武將卡。可原路離開。'],
['south','retreatRoute','pledge','諸葛亮：辨明南撤路','北道來的是試探；不要把撤民路堵住。'],
['south','civilians','retreatRoute','劉備：先讓鄉親過路','先安排鄉親、保全南路，可回鄉路整備。'],
['south','win','civilians','模擬迎擊曹仁、李典','同一場交戰；勝後留在南道，須另走南側出口護送。'],
['rally','news','win','斥候：聽劉琮已降','照應向南的鄉親，才記本章完成；不自動前往襄陽、樊城或長坂。']

  ]},
11:{name:'長坂危局',home:'rally',loc:'從新野收隊處另赴樊城南門；問得缺車後自選赴長坂坡下；後隊交接結束後可另赴近岸橋頭。橋頭可回坡下，不過橋或前往江夏。',
nodes:{
rally:['南道外・收隊處','已聽完斥候口信的手冊起點',[['赴樊城南門','gate']],false,'shu-scenes/xinye-south-rally.webp'],
gate:['樊城南門外','斥候、名冊與缺車口信；河岸是同圖集合方向',[['回南道外收隊處','rally'],['赴長坂坡下','slope','clue']],false,'shu-scenes/fancheng-south-gate.webp'],
slope:['長坂坡下','土溝車輪與竹籬繞路，並非長坂橋',[['回樊城南門外','gate'],['送孩子到後隊','rear','win']],false,'shu-scenes/changban-footpath.webp'],
rear:['坡下後隊接應處','到此交接後才記救援，不判糜夫人下落',[['回長坂坡下','slope'],['赴長坂橋頭','bridge','child']],false,'shu-scenes/changban-rearguard.webp'],
bridge:['長坂橋頭','只在近岸看橋況與核對名冊，不渡江',[['回坡下後隊接應處','rear']],false,'shu-scenes/changban-bridgehead.webp']},


actions:[
['gate','flag',null,'斥候：察看易旗','城門前仍可走，聽聞改旗不會強制傳送。'],
['gate','roll','flag','劉備：分記行留名冊','願離的先到河邊集合；要留的另記一冊。沒有過河或進城。'],
['gate','clue','roll','軍士：問隊尾缺車','糜夫人車輛未在隊尾，坡上有旗線索；失聯不等於死亡。'],
['slope','zhao',null,'趙雲：聽後隊失散','分頭找後隊，不追驚馬或把戰鬥結果當作找到人。'],
['slope','villager','zhao','鄉民：問斷輪與籬笆','土溝有木輪，竹籬可繞。'],
['slope','wheel','villager','查看土溝車痕','查車痕只留線索，尚未找到孩子。'],
['slope','detour','villager','查看竹籬繞路','確認安全去向，未完成後隊交接。'],
['slope','win',['wheel','detour'],'模擬迎擊曹純、張郃','這場由趙雲出戰；勝利尚未等於孩子已送回。'],
['rear','child','win','向後隊確認交接','孩子送到後隊；糜夫人下落待名冊，橋頭另屬下一段。'],
['bridge','boards','child','橋頭軍士：問通行與木板','先到的鄉親已出橋，木板鬆了，不讓車掉頭。'],
['bridge','register','boards','劉備：核對名冊','只登已到與失聯，不用親疏或戰果判誰死亡。'],
['bridge','offer','register','驛使：聽江夏接應口信','江夏能收容一部分百姓，魯肅過江另議。口信已記，未開江夏或下一章入口。']


  ]},
12:{name:'赤壁聯盟',home:'bridge',loc:'橋頭收完口信後自選赴柴桑江營，軍需安排完成再自選赴赤壁水寨。清點與回報結束後可另赴華容道；能循原路回水寨及柴桑，不過江、不直接到江陵。',
nodes:{
bridge:['長坂橋頭','已聽完驛使口信的手冊起點',[['赴柴桑江營','chaisang']],false,'shu-scenes/changban-bridgehead.webp'],
chaisang:['柴桑江營','迎話空地、軍議棚、接應舟碼頭',[['回長坂橋頭','bridge'],['赴赤壁水寨','water','boats']],false,'shu-scenes/chaisang-river-camp.webp'],
water:['赤壁水寨','岸上接應與清點，碼頭不開過江',[['回柴桑江營','chaisang'],['赴華容道','huarong','luReport']],false,'shu-scenes/red-cliffs-water-camp.webp'],
huarong:['華容道','前哨、泥痕與逃難民車；遠道只看。確認留路後可去近側歇腳棚。',[['回赤壁水寨','water'],['往歇腳棚','huarongRefuge','roadReport']],false,'shu-scenes/huarong-road.webp'],
huarongRefuge:['華容避難歇腳處','新增近側探訪，與原主線分開；沒有捷徑或獎品。',[['回華容道','huarong']],false,'shu-scenes/huarong-refuge-shelter.webp']},


actions:[
['chaisang','lu',null,'魯肅：問兩家如何守江','先議兩家如何合作，不等於接收全部荊州來人。'],
['chaisang','zhou','lu','周瑜：確認船號與風信','撤出時刻先說清楚；還未發船。'],
['chaisang','zhuge','zhou','諸葛亮：登記來者','荊州來者的名冊讓兩家知道交給誰。'],
['chaisang','boats','zhuge','軍需：確認接應舟','火船還未離岸，先確認接應舟安排。此段完成但不開火攻。'],
['water','huang',null,'黃蓋：聽船號與風信','只聽交代，不要求玩家操作兩燈，也不保證能登船。'],
['water','bank','huang','周瑜：確認岸上接應','確認岸上任務，還可先回柴桑整備。'],
['water','win','bank','模擬迎擊曹操、曹仁、張遼','三人同一場；勝後留在原水寨，沒有立即完成接應。'],
['water','tally','win','在岸邊清點接應舟','清點後仍須親自找魯肅，先返柴桑也可回來繼續。'],
['water','luReport','tally','魯肅：確認傷者靠岸','接應完成；可自選赴華容，不自動轉場，也不判人物生死。'],
['huarong','scout',null,'前哨：詢問路況','淤路見遺盔，不急著追人；先辨逃難車。'],
['huarong','helmet','scout','查看泥地遺盔','遺盔只能說明有人經過，不能指認失主或用來判戰果。'],
['huarong','cart','helmet','辨認逃難民車','向逃難者問清，這不是攔截敵將。民車可以先走。'],
['huarong','safe','cart','劉備：先留活路','保持泥濘中的出路，不把路口當成作戰或拘押的地方。'],
['huarong','roadReport','safe','前哨：確認留路','路已留，記下荊南消息；第十二章結束。可以自選進近側木棚，不自動去江陵。'],
['huarongRefuge','refugeTalk',null,'逃難者：在棚下歇腳','這是先前的民車，已在棚下安頓；不給玩家道具。'],
['huarongRefuge','refugeScout',null,'前哨：棚與通路分開','近路原路回華容道，不開別的出口。']



 ]},
13:{name:'荊南立業',home:'road',loc:'在華容道確認留路後，可自行沿岸赴江陵南渡。石階看繫舟，不必登船；原路可以返回華容。南渡分冊後才可另赴荊南河谷，武陵開渡和零陵還糧分開。覆命後另走到長沙城外；兩將答允後可沿原路口另外去桂陽郡署，不從長沙城門出發。桂陽交印後到江口迎使亭受邀，赴京口城內與甘露寺相見，原路回亭再逐條議盟。',nodes:{
road:['華容道','此章從華容民車通行及軍帳覆命後開始；舊存檔沿原門檻',[['赴江陵南渡','jiangling']],false,'shu-scenes/huarong-road.webp'],
jiangling:['江陵南渡','議事、回函、書吏登簿分開操作',[['回華容道','road'],['赴荊南河谷','valley','roll']],false,'shu-scenes/jiangling-south-landing.webp'],
valley:['荊南河谷','左岸武陵渡工與渡冊；右支路是零陵城外糧棚',[['回江陵南渡','jiangling'],['赴長沙城外','changsha','finishValley']],false,'shu-scenes/southern-jingzhou-valley.webp'],
changsha:['長沙城外','閉城門與外倉分開，右側可看糧車',[['回荊南河谷','valley'],['赴桂陽郡署','guiyang',['huangAgree','weiAgree']]],false,'shu-scenes/changsha-outskirts.webp'],
guiyang:['桂陽郡署','欠糧、交接條件、印信與簿冊各有位置；不能登船',[['回長沙城外','changsha'],['赴江口迎使亭','envoyPavilion','guiReport']],false,'shu-scenes/guiyang-county-office.webp'],
envoyPavilion:['江口迎使亭','使船只有觀景，不登船；核條、本人封信與另冊分開',[['回桂陽郡署','guiyang']],false,'shu-scenes/jiangkou-envoy-pavilion.webp']},actions:[
['jiangling','shore',null,'查看石階繫舟','使節日後可走水路；這個字卡只查看，不登舟。'],
['jiangling','lu',null,'魯肅：先議兩軍合作','赤壁後先照顧兩岸，不爭城門。'],
['jiangling','bei','lu','劉備：先問四郡民意','先問百姓，暫不畫界或徵糧。'],
['jiangling','clerk','bei','書吏：得知四郡有回函','現在可分開讀；沒有把回信當成降書。'],
['jiangling','wuling','clerk','查看武陵回函','只記武陵已回覆。'],
['jiangling','changsha','clerk','查看長沙回函','長沙多附了一張未填田契，沒有交地或道具。'],
['jiangling','guiyang','clerk','查看桂陽回函','只記桂陽已回覆。'],
['jiangling','lingling','clerk','查看零陵回函','只記零陵已回覆。'],
['jiangling','envoys',['wuling','changsha','guiyang','lingling'],'魯肅：確認使節與婚盟未定','使節照走江路；婚盟仍要雙方當面同意。'],
['jiangling','roll','envoys','書吏：分冊登記回函','四郡分開登記，先在渡口安營，不開其他郡縣的通行。需另選才走向河谷。'],
['valley','clerkValley',null,'郡吏：問開渡與春糧','武陵願交渡冊，零陵外守軍扣下春糧，兩件事分開。'],
['valley','beiValley','clerkValley','劉備：安排安民告示','把安民告示交給武陵渡工，村里自己推人管倉。'],
['valley','notice','beiValley','武陵渡工：轉交安民告示','已交安民告示，還沒收武陵渡冊。'],
['valley','guard','notice','查看零陵守糧口','城外糧棚另一路；不走城門、不升高糧額。'],
['valley','win','guard','模擬迎擊邢道榮、劉度','同一場；勝後留在河谷，尚未還糧或收冊。'],
['valley','grain','win','零陵開倉：春糧歸還','鄉親拿回被扣春糧，各里共同具名。不發玩家倉物。'],
['valley','ferry','win','武陵渡冊：確認恢復渡運','武陵交來渡冊，另記開渡。玩家不登船。'],
['valley','finishValley',['grain','ferry'],'郡吏與劉備：分別覆命','武陵開渡，零陵還糧。沒有一起攻下兩城。此節完成，長沙另段。'],
['changsha','closedGate',null,'查看長沙城門','關門不等於居民已降。此處不進城。'],
['changsha','huangParley',null,'黃忠：詢問私糧','黃忠受百姓所託守門，先問會不會徵私糧。'],
['changsha','envoyCS','huangParley','蜀軍使節：說明不徵私糧','只比兵；若停戰，讓守方依原路退回。'],
['changsha','grainCart','envoyCS','軍吏：查看攔下的糧車','魏延攔住糧車，沒替誰開城門。'],
['changsha','changshaWin','grainCart','模擬與黃忠比兵','僅黃忠一場，勝後仍留城外，沒有直接招募或進城。'],
['changsha','huangAgree','changshaWin','黃忠：確認本人答允','黃忠要軍中定期清點、欠糧具名，聽完後只開候補，不強制上陣。'],
['changsha','weiAgree','changshaWin','魏延：交還倉匙並答允','倉匙是歸還事件，不入玩家物品；魏延另開候補，不發新卡。兩人都答允才完本節。'],
['guiyang','zhao',null,'趙範：聽郡庫欠糧與流言','長沙已回覆。桂陽欠糧，不拿城換私利。'],
['guiyang','mission','zhao','使者：確認不增百姓糧負','把負擔和交接寫清楚，不在此議私親。'],
['guiyang','guiReport','mission','印信與登冊：請郡吏記錄','各郡分冊，交印只記交接。婚盟使船另議，不在此同意，也不開江路。'],
['envoyPavilion','ships',null,'查看遠處使船','使船在遠處；這個入口只查看，不可登船。'],
['envoyPavilion','sunWord',null,'孫夫人：親自說明條件','聘禮有數，不包含岸上百姓，不能拿婚盟交換荊州。'],
['envoyPavilion','liuWord','sunWord','劉備：不以城換親','不把婚盟寫作換城，不讓旁人代孫夫人應允。'],
['envoyPavilion','luTerms','liuWord','魯肅：逐條確認盟約','使節可渡；邊訊先找人傳；不拿使船延誤作開戰理由。只是條款，不開玩家渡船。'],
['envoyPavilion','sealEnvoy','luTerms','孫夫人本人：封盟信','雙方條件確認後，孫夫人本人決定並封信。小船改載糧僅是敘事，不送道具。'],
['envoyPavilion','recordEnvoy','sealEnvoy','書吏：婚盟另冊與益州來信','婚盟另冊，不改先前四郡印冊。涪城只有一封議事來信，不開新路。']




 ]},
14:{name:'西川之門',home:'jiangkou',loc:'江口另冊之後自選沿陸路赴涪城會館，底門原路回亭。受託守門後可走葭萌關道，分流與回報完成才另赴雒城山徑；軍帳只從山徑另行前往；會報完成後可另進雒城，成都仍須後續交印。',nodes:{
jiangkou:['江口迎使亭','此章驗證以婚盟另冊與涪城來信後為起點',[['赴涪城會館','fucheng']],false,'shu-scenes/jiangkou-envoy-pavilion.webp'],
fucheng:['涪城會館','會館商議戍守與糧界，非官署收國印或新城入口',[['回江口迎使亭','jiangkou'],['赴葭萌關道','jiameng','military']],false,'shu-scenes/fucheng-guest-hall.webp'],
jiameng:['葭萌關道','右側查糧車與糧民，前段回報後才能另赴山道。',[['回涪城會館','fucheng'],['赴雒城山徑','luocheng','passDone']],false,'shu-scenes/jiameng-road.webp'],
luocheng:['雒城山徑','民間稱落鳳坡；沿原路回葭萌。油燈只看，分支確定後才可另赴軍帳。',[['回葭萌關道','jiameng'],['赴雒城軍帳','luochengHQ','luResolved']],false,'shu-scenes/luocheng-mountain-path.webp'],
luochengHQ:['雒城軍帳','兩份文書各獨立，兩者均不是出城的路；下方退回山徑。',[['回雒城山徑','luocheng']],false,'shu-scenes/luocheng-field-hq.webp']},actions:[
['fucheng','zhang',null,'劉璋：聽邀守北門','張魯在北，向劉備邀守；不等於交地。'],
['fucheng','zheng','zhang','法正：確認沿路渡簿','張松託交渡簿，成都人情不等於歸附；簿冊不是背包獎物。'],
['fucheng','tong','zheng','龐統：說清軍糧與界線','先按用糧記帳，各家的兵與糧界要說清楚。'],
['fucheng','military','tong','劉備：只收戍書','收的是守門戍書，不收成都的印；葭萌只安排、不直接傳送。'],
['jiameng','passGuard',null,'關吏：問援糧和旗號','援糧折在關外，旗號還沒核實，不認定來軍身份。'],
['jiameng','fa','passGuard','法正：核對糧路風聲','不能只信旗，也不要不問糧民。'],
['jiameng','cartPass','fa','查看暫停的糧車','確認糧車卡在關外。真戰前可先返涪城。'],
['jiameng','win','cartPass','模擬迎擊楊懷、高沛','同一場岩地戰；勝後留在關道，空滿車仍未分清。'],
['jiameng','folk','win','問糧民：核實空車滿車','按實況登記損糧，沒有把車上的糧發進玩家行囊。'],
['jiameng','cross','folk','關吏：確認空滿車分流','空車先返，滿車可過關；不是玩家進雒城或成都。'],
['jiameng','passDone','cross','龐統：交代留藥給前哨','軍中餘藥留前哨，只是劇情，不發玩家道具；可稍後再另赴雒城山徑。'],
['luocheng','scoutLu',null,'斥候：問軍簿和山道','軍簿寫雒城，民間稱落鳳坡，地名不是人的命運。'],
['luocheng','tongLu','scoutLu','龐統：先問前哨與傷兵','先問前哨和接應傷兵的信號，再決定是否迎敵。'],
['luocheng','luWin','tongLu','模擬迎擊張任、劉璝','勝後回山道，現在只能查證前哨；兵敗或倒下都不定生死。'],
['luocheng','medicLu','luWin','軍醫：核失聯消息','失聯不能寫成死亡；這裡未確認任何人的命運。'],
['luocheng','rescueLu','medicLu','先接龐統與傷兵','前哨接回傷兵，軍醫當面確認龐統還活著；尚未結案。'],
['luocheng','pressLu','medicLu','按主力推進，查前哨戰報','按主力路線推進，另查實際目擊者與軍籍。'],
['luocheng','recoverLu','rescueLu','軍醫：確認生還休養','龐統生還休養，戰報交副將，不立即入隊。'],
['luocheng','witnessLu','pressLu','問親歷目擊者','軍醫不靠失聯猜測，現場目擊者須核人物身分。'],
['luocheng','musterLu','witnessLu','軍吏：核對前哨軍籍','核對同一場戰事的人證和軍籍；還需傳令末句才結案。'],
['luocheng','deadLu','musterLu','傳令：讀完核實戰報','人證與軍籍相符，確認陣亡。這只是本次手冊試走，正式存檔不變。'],
['luochengHQ','clerkHQ',null,'軍吏：辨清東路與北路','東路巴郡、北路葭萌，文書與用途分開。'],
['luochengHQ','liuHQ','clerkHQ','劉備：交代先議安民','各送一份；先議安民，再議沿路守將自己的去留。'],
['luochengHQ','readN','liuHQ','閱讀北路文書','北路走葭萌，只閱讀，不送出，不代表收到回報。'],
['luochengHQ','readE','liuHQ','閱讀東路文書','東路往巴郡，只閱讀，不送出，不代表收到回報。'],
['luochengHQ','sentN','readN','確認傳令兵送北路文書','北路信已送出，還沒有回報。'],
['luochengHQ','sentE','readE','確認傳令兵送東路文書','東路信已送出，還沒有回報。'],
['luochengHQ','closedHQ',['sentN','sentE'],'軍吏：結案登記兩封已送','軍吏分記兩路已送、仍待回報；現在不能去成都。']



 ]},
15:{name:'成都歸心',home:'eastHQ',loc:'從已分別送出文書與完成雒城會報的軍帳出發。東路經巴郡江營到江岸，北路到葭萌北口，先後不限。兩路正式回報後才從軍帳另赴成都城郊。',nodes:{
eastHQ:['雒城軍帳','此試走從兩封文書均已送出但都還沒回報開始。',[['赴巴郡江營','baCamp'],['赴葭萌北口','maNorth'],['赴成都城郊','chengduOuter',['reportYan','reportMa']]],false,'shu-scenes/luocheng-field-hq.webp'],
baCamp:['巴郡江營','出戰與退敗的整備地；另有軍吏記錄東路。',[['回雒城軍帳','eastHQ'],['赴巴郡江岸','baShore']],false,'shu-scenes/bajun-river-camp.webp'],
baShore:['巴郡江岸','木樁只查看，不能去北岸渡口或巴郡城。',[['回巴郡江營','baCamp']],false,'shu-scenes/bajun-riverbank.webp'],
maNorth:['葭萌北口','獨立卸甲／署名處，不是原葭萌關道；山口遠方不是新城出口。',[['回雒城軍帳','eastHQ']],false,'shu-scenes/jiameng-north-gate.webp'],
chengduOuter:['成都城郊','民市與官倉分開，遠城門不開；保持原路可回軍帳。',[['回雒城軍帳','eastHQ']],false,'shu-scenes/chengdu-outskirts.webp']},actions:[
['baShore','scoutYan',null,'蜀軍前鋒：問江岸守情','船借來待命。先確認江岸和退營方向。'],
['baShore','speakYan','scoutYan','嚴顏：先問守城原委','嚴顏仍守在巴郡，只靠喝斥不能勸開城。'],
['baShore','checkYan','speakYan','軍吏：確認江岸退路','只在城外迎戰，敗退先回江營。'],
['baShore','win','checkYan','模擬通過嚴顏守軍','水地真戰在遊戲裡；手冊只試戰果，勝利後仍不代表招募。'],
['baShore','untieYan','win','蜀軍前鋒：先解開繩索','戰後不再綁嚴顏，是否指路由他親自答。'],
['baShore','protectYan','untieYan','軍吏：記守軍安置','不追究昨夜的值名，按實安置原守軍。'],
['baShore','pledgeYan','protectYan','嚴顏：本人答應指渡口','只說明北岸送糧渡口位置，不是開放登船。正式候補由本人同意後才可手動安排。'],
['baCamp','reportYan','pledgeYan','軍吏：登記東路回報','只寫東路回報，北路另冊；不開成都。'],
['maNorth','guardMa',null,'守卒：查北面來書','來人不掛成都旗，已在關外卸甲。'],
['maNorth','talkMa','guardMa','馬超：聽本人來意','不能只憑一場比武就定軍籍；仍須本人簽名。'],
['maNorth','signMa','talkMa','馬超：本人署名','署名不代替本人表示北守，也不把軍馬當物品。'],
['maNorth','horseMa','signMa','使者：軍馬分冊','軍馬另冊；西門外只是兩路援兵預定會合地。'],
['maNorth','pledgeMa','horseMa','馬超：本人願北守','馬超親自答應願守北路；玩家可在編輯所手動編入。'],
['eastHQ','reportMa','pledgeMa','軍吏：覆核北路回報','北路回報另冊，未更動東路報告；兩路都收後才另選成都城郊。'],
['chengduOuter','zhangCD',null,'劉璋：問城民如何安置','城內還有老弱；交印不是戰死。'],
['chengduOuter','clerkCD','zhangCD','府吏：說明官倉與民市','南倉守軍未停；民市與官倉分開核對。'],
['chengduOuter','marketCD','clerkCD','確認民市分開','不把百姓買賣當成軍糧，不起衝突。'],
['chengduOuter','granaryCD','clerkCD','確認官倉分開','確認官倉獨立名冊，不取倉糧。'],
['chengduOuter','winCD',['marketCD','granaryCD'],'模擬迎擊劉循府外守軍','勝利留在城郊，不代表自動交印。'],
['chengduOuter','witnessCD','winCD','府吏：請庫簿與城民同在','公開核對見證，不能把戰果代替交印。'],
['chengduOuter','sealCD','witnessCD','劉璋：在眾人前交印','劉璋本人交印，不判死亡，不發新物品或入隊。'],
['chengduOuter','closedCD','sealCD','劉備：照舊開市，不加新賦','開市政策確認，章末只留漢中消息。']


 ]},
16:{name:'漢中爭鋒',home:'cdAfter',loc:'此試走從成都城郊正式交印、劉備末句結章後開始。赴陽平谷口另自選，可原路回成都城郊；放行可上定軍山麓，再經正式戰報與糧官末句後另赴漢水蜀營。',nodes:{
cdAfter:['成都城郊','已交印、軍民各有冊，僅在本章可另走陽平路。',[['赴陽平谷口','yangping']],false,'shu-scenes/chengdu-outskirts.webp'],
yangping:['陽平谷口','車隊與關道是兩件事，梁燈須另看；原路能退成都城郊。',[['回成都城郊','cdAfter'],['赴定軍山麓','dingjun','closedYP']],false,'shu-scenes/yangping-valley.webp'],
dingjun:['定軍山麓','兩翼分開，陽平急書不當成定軍山軍令。可原路回谷口。',[['回陽平谷口','yangping'],['赴漢水蜀營','hanshui','closedDJ']],false,'shu-scenes/dingjun-foothills.webp'],
hanshui:['漢水蜀營','河岸木排只看，不渡江；可步行回定軍山麓。',[['回定軍山麓','dingjun']],false,'shu-scenes/hanshui-shu-camp.webp']},actions:[
['yangping','grainYP',null,'軍糧官：問前線與糧車','前後輜重由陽平走，不拿民粟補點。'],
['yangping','scoutYP','grainYP','斥候：確認谷口守糧任務','守住本來的路，不追每一面旗。'],
['yangping','win','scoutYP','模擬擊退張郃、徐晃','勝後仍在谷口，未點末車也未確認放行。'],
['yangping','lastYP','win','軍糧官：清點末車','後車已到，仍等梁上之燈確認；不把草圖當作已通行。'],
['yangping','lampYP','lastYP','查看梁上放行燈','燈號已確，車隊可走原路，不用抄近。'],
['yangping','closedYP',['lastYP','lampYP'],'參軍：聽完守糧覆命','輜重已通行；定軍山須另行確認，不自動換場。'],
['dingjun','flagDJ',null,'觀旗兵：看兩營','先辨兩營，未送兩翼軍令。'],
['dingjun','faDJ','flagDJ','法正：交代同一份軍令','兩翼各自收相同內容，陽平來件不重算。'],
['dingjun','leftDJ','faDJ','左翼：確認收令','左翼已收同一軍令，不代右翼簽。'],
['dingjun','rightDJ','faDJ','右翼：確認收令','右翼已收同一軍令，不代左翼簽。'],
['dingjun','winDJ',['leftDJ','rightDJ'],'模擬迎戰夏侯淵、張郃','勝後在山麓，普通敵方倒下不記陣亡。'],
['dingjun','riderLeft','winDJ','第一路驛騎：記所見','第一路證詞不能單獨判定。'],
['dingjun','riderRight','winDJ','第二路驛騎：核同一戰場','第二路對照同場軍報，還要讀完正式戰報。'],
['dingjun','recordDJ',['riderLeft','riderRight'],'讀完正式戰報','同場雙證已核，正式記夏侯淵陣亡，不改其他人物。'],
['dingjun','closedDJ','recordDJ','糧官：末句交代輜重','號角留給車隊只作對話，本節結案；另自選赴漢水蜀營。'],
['hanshui','askHS',null,'參軍：聽北渡軍報','曹操旗簇在江邊，不為追敵跨水。'],
['hanshui','liuHS','askHS','劉備：交代收整前軍與屯糧','兩件都要確認，名位以後另議。'],
['hanshui','frontHS','liuHS','核前軍點名','只核人在原線，不能代替屯糧回報。'],
['hanshui','grainHS','liuHS','核屯糧簿','只核原屯糧，不能代替前軍點名。'],
['hanshui','winHS',['frontHS','grainHS'],'模擬迎擊曹操、曹真、張郃','守原岸；戰勝不渡河，不算受封。'],
['hanshui','reportHS','winHS','聽軍報：曹操撤兵','漢中守備照舊，漢中王只收到推薦、無受封。'],
['hanshui','closeHS','reportHS','荊州使者：讀完來信','遠處渡口消息未明；這是章末口信，不是赴荊州入口。']


 ]},
17:{name:'荊州風雨',home:'hsBefore',loc:'漢水蜀營收完荊州來信才可自選去襄樊外圍。外圍可原路回漢水；軍報收完另走南向陸路到江口荒渡，並不是自動渡江。',nodes:{
hsBefore:['漢水蜀營','已收荊州使者口信，尚未去襄樊。',[['赴襄樊外圍','xiangfan']],false,'shu-scenes/hanshui-shu-camp.webp'],
xiangfan:['襄樊外圍','沿泥路核兩件軍務；遠處城門和淺水不是出入口。',[['回漢水蜀營','hsBefore'],['赴江口荒渡','wildFerry','doneXF']],false,'shu-scenes/xiangfan-outskirts.webp'],
wildFerry:['江口荒渡','舊木船只供查看；右岸小屋查名冊，走原來南向陸路可以折返。',[['回襄樊外圍','xiangfan'],['赴麥城外・夜渡','maicheng','closeFerry']],false,'shu-scenes/jingzhou-abandoned-ferry.webp'],
maicheng:['麥城外・夜渡','乾路往返；三種選擇只是各自派人查證。同一地點回收三位證據，遠景不上船。',[['回江口荒渡','wildFerry']],false,'shu-scenes/maicheng-night-ford.webp']},actions:[
['xiangfan','scoutXF',null,'前哨：問襄樊近況','樊城有人防守，荊州回渡久未有消息。'],
['xiangfan','ordersXF','scoutXF','掌旗官：分開城防與渡口','兩份信問不同事，不能把城防書當作可走渡口。'],
['xiangfan','cityXF','ordersXF','核城防信','仍有人守城，不開城門。'],
['xiangfan','ferryXF','ordersXF','核渡口信','沒有先收到放行回條，不能照舊簿走。'],
['xiangfan','win',['cityXF','ferryXF'],'模擬迎擊曹仁、于禁、龐德','水地勝後留在襄樊外圍，不算取下樊城。'],
['xiangfan','routeXF','win','前哨：覆核南面回路','舊渡口未通，南面另查，不能自動上船。'],
['xiangfan','doneXF','routeXF','驛卒：讀完荊州軍報','吳接荊州重鎮，南面人馬改行；未判任何個人生死，可另選去查江口。'],
['wildFerry','ferryMan',null,'守渡人：問船換了誰','渡船換人，荊州重鎮已失，不能憑一隊追回。'],
['wildFerry','agentFerry','ferryMan','聯絡官：分三份舊名冊','三人的消息不能合填，先各自待查。'],
['wildFerry','watchG','agentFerry','查關羽名冊','關羽：待查，消息未合；不推定陣亡或被俘。'],
['wildFerry','watchP','agentFerry','查關平名冊','關平：待查，消息未合；不杜撰已在醫帳或船上。'],
['wildFerry','watchZ','agentFerry','查周倉名冊','周倉：待查，消息未合；不借用他人訊息。'],
['wildFerry','closeFerry',['watchG','watchP','watchZ'],'聯絡官：讀完三份待查回報','三份各記待查；不開船或城，可另按乾路去麥城外。'],
['maicheng','boatMC',null,'渡夫：核關防線索','還有沿水接應、南驛查俘與撤兵路，但各要查實。'],
['maicheng','agentMC','boatMC','聯絡官：辨三線與回報','這場勝利只讓接應與查俘重新有機會，不等於三人有結果。'],
['maicheng','winMC','agentMC','模擬迎擊潘璋、丁奉','勝後仍在夜渡，三人況仍未定；另聽軍吏。'],
['maicheng','briefMC','winMC','軍吏：先說失地與分頭查證','暫不知三人去向。荊州未收復；先選一條查證，不影響既有隊伍。'],
['maicheng','riverMC','briefMC','走夜渡接應查證','分別核對救回與受拘三項，未結案前可改選。'],
['maicheng','innMC','briefMC','走南驛查俘名','核父子俘牒有效，並查到周倉跟使者脫身。'],
['maicheng','withdrawMC','briefMC','循主力撤線核軍報','各人軍報要分別互證；單份戰報不代表三個人。'],
['maicheng','proofG','briefMC','核證關羽','這筆只核關羽，不代替關平或周倉。'],
['maicheng','proofP','briefMC','核證關平','這筆只核關平，不代替關羽或周倉。'],
['maicheng','proofZ','briefMC','核證周倉','這筆只核周倉，不代替關氏父子。'],
['maicheng','endMC',['proofG','proofP','proofZ'],'軍吏：讀完整冊，正式落案','三人各登正式軍籍，仍未收復荊州，不開成都或第18章。']


 ]},
18:{name:'昭烈承漢',home:'fordBefore',loc:'此段從麥城已正式登三人軍籍之後開始。手冊可先試選三份已核分案之一；正式版只讀玩家真結局，不重新選。',nodes:{
fordBefore:['麥城外・夜渡','已登可信軍籍，正式版可自選沿陸路赴成都郊壇。',[['赴成都郊壇','altar','accKnown']],false,'shu-scenes/maicheng-night-ford.webp'],
altar:['成都郊壇','尚書與劉備的禮簿和東行詔分開；壇外小徑不出兵、不進城。',[['回麥城外','fordBefore']],false,'shu-scenes/chengdu-suburban-altar.webp']},actions:[
['fordBefore','rescueAC',null,'手冊試讀：夜渡接應分案','帶入已核的生還與俘虜紀錄，這不是重選正式存檔。'],
['fordBefore','prisonAC',null,'手冊試讀：南驛查俘分案','帶入已核的父子被俘、周倉脫身紀錄；這不是重新救人。'],
['fordBefore','lossAC',null,'手冊試讀：撤線軍報分案','帶入已核的三人陣亡軍報；不把勝敗當成此資料。'],
['altar','shangAC',null,'尚書：說明先奉漢祚','典禮與東征另議，不能拿一份軍報抵兩場。'],
['altar','liuAC','shangAC','劉備：確認行禮與東征分開','先聽正式禮制，不代表傅命出兵。'],
['altar','lookAC','shangAC','尚書：查看麥城分案','三人按已有軍籍各自核對，不在這裡改填救、俘、亡。'],
['altar','ceremonyAC',['liuAC','lookAC'],'確認在郊壇行禮','典禮可另選、可暫緩；最後還要尚書登禮簿。'],
['altar','closedAC','ceremonyAC','尚書：末句登禮簿','即位禮已完成，出征另詔，軍甲另冊；不改三人軍籍或編隊。']
 ]}};
// 18_2_guide
if(formalIds.has('18-2')){
  const r=rounds[18];r.nodes["altar"][2].push(["赴閬中東征營","langzhong","closedAC"]);
  r.nodes["langzhong"]=["閬中東征營","回郊壇的乾路保留；證詞與點兵是兩份記錄，不從此處立即出征。",[["回成都郊壇","altar"]],false,"shu-scenes/langzhong-expedition-camp.webp"];
  r.actions.push(...[["langzhong","guardLz",null,"守營官：聽白甲與督工","先聽實況，風聲並不構成遇害或生還。"],["langzhong","staffLz","guardLz","參軍：問更令與軍務","應由人為整備負責，不以戰鬥倒下或傳聞作證據。"],["langzhong","changeLz","staffLz","換守衛，緩發白甲","這是選整備，還沒見到張飛。證據入簿以前可以改辦。"],["langzhong","keepLz","staffLz","維持整備，先送軍糧","不是判張飛遇害；至少兩處值更各自明述。"],["langzhong","aliveLz","changeLz","護送軍士：當面證實轉帳","護送人當面把張飛交新帳，且人在，須再由醫官簽休養。"],["langzhong","medicalLz","aliveLz","醫官：核休養簽","同一轉帳當面看診；不列這一次出征，不動既有收藏或編隊。"],["langzhong","leftLz","keepLz","鼓樓值更：本處見證","只採這一輪更鼓的本處證詞，不能代替右帳。"],["langzhong","rightLz","keepLz","右帳值更：本處見證","獨立同一更次核身分；尚未由參軍正式落案。"],["langzhong","rescueLz","medicalLz","參軍：正式確認生還","張飛確實接出、休養；不是加發武將卡或自動排入／移出玩家存檔。"],["langzhong","deathLz",["leftLz","rightLz"],"參軍：正式核對兩份值更證詞","本段劇情依同次更鼓記張飛遇害，不把普通戰鬥、猜測或單份話當死訊。"],["langzhong","doneLz","staffLz","參軍：末句確認營務","先核張飛與前營兩冊，此後峽口只聞候船，不開夷陵或其他城市。"]]);
}
// 18_3_guide
if(formalIds.has('18-3')){
  const r=rounds[18];r.nodes["langzhong"][2].push(["赴夷陵山林","yiling","doneLz"]);
  r.nodes["yiling"]=["夷陵山林","走右坡撤離；勝利不是送傷員回營，更不是收復荊州。",[["回閬中東征營","langzhong"]],false,"shu-scenes/yiling-forest-retreat.webp"];
  r.actions.push(...[["yiling","scoutYl",null,"斥候：看林火與退路","查實右坡乾線，不跟火光走。"],["yiling","liuYl","scoutYl","劉備：先護送人與名帖","不拿人命換捷報。"],["yiling","trailYl","liuYl","核右坡","山路實核後才可選交鋒；不是護送隊已回。"],["yiling","winYl","trailYl","模擬迎擊陸遜、韓當、徐盛","林地勝僅守住撤離線。"],["yiling","walkYl","winYl","確認走右坡撤線","沿查實右坡回接應處，不直接進白帝。"],["yiling","countYl","walkYl","清點前後隊與傷員","另核舊俘冊，不把勝利當成解除羈押。"],["yiling","guanYl","countYl","核關羽名券與醫營","只有原列被俘資料與現場交接同證，才在本段補已送醫。"],["yiling","pingYl","countYl","核關平名券與醫營","只有原列被俘資料與現場交接同證，才在本段補已送醫。"],["yiling","lossYl","countYl","核舊訃報與實到傷員","原先三份訃報維持，不造假囚券或救回。"],["yiling","reportYl","countYl","讀本案接應回報","只按上一章實案；前章軍籍保留。"],["yiling","endYl","reportYl","參軍：末句登退報","護送隊已核，荊州未收復；白帝另案，本版不開。"]]);
}
// 18_4_guide
if(formalIds.has('18-4')){
  const r=rounds[18];r.nodes["yiling"][2].push(["赴白帝託孤處","baidi","endYl"]);
  r.nodes["baidi"]=["白帝城・託孤","託孤堂與白帝城內各自可往返。照護、遺命、承統與邊報各自記，不將原有荊州簿改寫。",[["回夷陵山林","yiling"]],false,"shu-scenes/baidi-evening-hall.webp"];
  r.actions.push(...[["baidi","careBd",null,"醫官：確認今夜照護","可聽、不能站著議兵；不替陛下下口授，也不是正式喪報。"],["baidi","mandateBd","careBd","劉備：口授未辦之事","民命先於捷報，北路先查糧簿。"],["baidi","acceptBd","mandateBd","諸葛亮：領命","原先未歸的名冊不會被一道詔書改為已歸。"],["baidi","sealBd","acceptBd","尚書：確認核封遺命","本份正本核過，照護、未辦事項和邊報不併作一冊。"],["baidi","doneBd","sealBd","尚書：末句記劉禪承統","本段承統入冊；吳蜀與南中邊報另案，未開下一章。"]]);
}
// GUIDE19_DATA_BEGIN
const guide19Stages={"19-1":{"title":"兩道詔書","place":"成都尚書臺","oldArt":"chengdu","art":"chengdu-chancellery","fact":"成都尚書臺有獨立底圖，北不入成都內城。東務案和南中問路案分開，送出並不表示回信。","next":"19-2","nodes":{"baidi19":["白帝城・託孤","試走從已核遺命與承統的白帝進入；不寫玩家存檔。",[["赴成都尚書臺","office19","baidiVerified19"]],false,"shu-scenes/baidi-evening-hall.webp"],"office19":["成都尚書臺","兩份文書分桌處理，東渡與山驛分開，不進成都城。",[["回白帝城・託孤","baidi19"]],false,"shu-scenes/chengdu-chancellery.webp"]},"actions":[["baidi19","baidiVerified19",null,"手冊試讀：核對承統末句","已讀完原案劉禪承統；只設定本次試走起點。"],["office19","heard19",null,"劉禪：問南中來書","路稅重與郡吏失守不得混作一封。"],["office19","advised19","heard19","諸葛亮：分清兩書","先與吳通使，再另外查南中；百姓不多負糧。"],["office19","sentEast19","advised19","東務案：確認送東渡","僅記已送，不記吳方已回。"],["office19","sentSouth19","sentEast19","南中問路案：確認送山驛","山驛另簿，只送問路書，不徵糧。"],["office19","done19D",["sentEast19","sentSouth19"],"使節：末句確認兩書分送","兩件分別待回，不提前填回應。"]]},"19-2":{"title":"瀘水採診","place":"瀘水渡口","oldArt":"nanzhong","art":"lushui-ferry","fact":"成都兩份回報仍各自獨立。瀘水專用底圖的右石階只望水，不是渡口出口。","next":"19-3","nodes":{"lushui19":["瀘水渡口","岸上問訊、右石階只看、原陸路可退。",[["回成都尚書臺","office19"]],false,"shu-scenes/lushui-ferry.webp"]},"actions":[["office19","replyEast19","done19D","核東渡回牒","吳方確已接書，只記各自有回牒，未成盟。"],["office19","replySouth19","done19D","核山驛回報","瀘水需要藥隊與嚮導，可另選陸路。"],["lushui19","medical19",null,"醫工：問病者與藥隊","只記本段劇情需要，非現代醫療說明。"],["lushui19","camp19","medical19","諸葛亮：確認岸上秩序","先給嚮導時間，來者同樣可領水。"],["lushui19","guide19","camp19","問嚮導","已核隨行人、岸線與藥隊，還未接戰。"],["lushui19","win19L","guide19","模擬迎董荼那、阿會喃","瀘水通路已打開；戰鬥不點病者、不放人。"],["lushui19","boat19","win19L","核病者渡冊","病者先渡，藥隊和嚮導另點。"],["lushui19","release19L","boat19","確認放回兩名識水道人","兩人各自點接，非歸降亦非招募。"],["lushui19","done19L","release19L","醫工：末句確認瀘水結案","孟獲若願見另議，試走沒有自動轉場。"]],"routes":[["office19",["赴瀘水","lushui19","replySouth19"]]],"retry":{"lushui19":["win19L","office19","模擬撤退，回成都尚書臺，已核問訊保留，不點病者或放人。"]}},"19-3":{"title":"營門兩縱","place":"南中舊驛","oldArt":"nanzhong","art":"nanzhong-old-post","fact":"獨立舊驛底圖兩側各有點位，兩次縱放均在同一舊驛，不建兩座軍寨，不進後段山寨。","next":"19-4","nodes":{"oldPost19":["南中舊驛","一個舊驛、兩份名簿及兩次獨立放行；不假裝新戰。",[["回瀘水渡口","lushui19"]],false,"shu-scenes/nanzhong-old-post.webp"]},"actions":[["oldPost19","firstProof19",null,"核第一冊","兵敗入營、名籍及押送記錄各核過。"],["oldPost19","firstRel19","firstProof19","確認第一回放行","第一隊回耕，沒有署降。"],["oldPost19","secondProof19","firstRel19","核第二冊","嚮導交錯路、進營簿與回條分開核。"],["oldPost19","secondRel19","secondProof19","確認第二回放行","這一隊另冊放回，不複用第一份。"],["oldPost19","meng19","secondRel19","孟獲：問兩次放行","兩次簿記可驗，不改當事人歸屬。"],["oldPost19","zhu19","meng19","諸葛亮：分說兩回","先保人耕種、問清何以走錯，不急著處置嚮導。"],["oldPost19","done19P","zhu19","孟獲：末句拒降","帶俘兵回家，不帶降表。"]],"routes":[["lushui19",["赴南中舊驛","oldPost19","done19L"]]]},"19-4":{"title":"山寨再會","place":"南中山寨","oldArt":"nanzhong","art":"nanzhong-hill-stockade","fact":"山寨專用底圖只用寨外點位；第三和第四回是不同簿路，第五回原生戰，第六回換嚮導與放人。","next":"19-5","nodes":{"stockade19":["南中山寨","第五回交鋒與第六回互換另冊，仍是山寨外。",[["回南中舊驛","oldPost19"]],false,"shu-scenes/nanzhong-hill-stockade.webp"]},"actions":[["stockade19","third19",null,"核第三回山徑","第三回有獨立山徑回條。"],["stockade19","fourth19","third19","核第四回渡冊","第四回另冊，不把瀘水醫工簿直接拼入。"],["stockade19","envoy19","fourth19","寨使：第五回來訊","先清民寨行人，不排俘展示。"],["stockade19","rong19","envoy19","祝融：清寨口","只留寨外軍道。"],["stockade19","care19","rong19","諸葛亮：兩軍傷者均可領走","約定護傷不等勝利。"],["stockade19","win19S","care19","模擬迎擊祝融、孟獲","仍須分點兩方傷者。"],["stockade19","injureC19","win19S","核寨方傷者","寨方簿不能替蜀方簽。"],["stockade19","injureS19","win19S","核蜀方傷者","蜀方另簿結收。"],["stockade19","withdraw19",["injureC19","injureS19"],"祝融：兩軍撤到寨外","各方已接傷者，沒有盟約。"],["stockade19","guide6","withdraw19","核第六回兩寨嚮導","水漲時只互引嚮導，未再戰。"],["stockade19","release6","guide6","確認第六回放回孟獲","人放，木牌另記；不簽盟約。"],["stockade19","done19S","release6","軍記官：末句覆第六回","兩軍傷者和嚮導各有紀錄，未成盟。"]],"routes":[["oldPost19",["赴南中山寨","stockade19","done19P"]]],"retry":{"stockade19":["win19S","oldPost19","模擬撤退，回南中舊驛，前四回與使者查簿保留，未點傷者、未放孟獲。"]}},"19-5":{"title":"七縱定盟","place":"南中山寨","oldArt":"nanzhong","art":"nanzhong-hill-stockade","fact":"沿用同一南中山寨底圖，不是新場景。三案分開簽證，先養兩季，北伐另議。","next":"20-1","nodes":{"accord19":["南中山寨","同一底圖，由第六回另議第七回；不是新場景。",[["回南中舊驛","oldPost19"]],false,"shu-scenes/nanzhong-hill-stockade.webp"]},"actions":[["accord19","heard19A",null,"孟獲：第七回前重申規矩","前回放人不代替議盟。"],["accord19","split19A","heard19A","諸葛亮：分民寨與軍寨","民寨不出兵、不徵糧。"],["accord19","must19A","split19A","傳令兵：核藤甲陣訊","第七回軍訊已核。"],["accord19","win19A","must19A","模擬迎擊孟獲、祝融、兀突骨","守陣退，不能當成勝後已盟。"],["accord19","clear19A","win19A","確認軍寨撤線","軍民分界仍在，只開議盟。"],["accord19","ferry19A","clear19A","核章：渡口自治","渡口管理人仍由寨裡自選。"],["accord19","route19A","clear19A","核章：借路不憑兵符徵糧","借路、取糧分開，民寨不負擔。"],["accord19","books19A","clear19A","核章：兩地各存同文盟冊","南中、成都各持完整同文。"],["accord19","consent19A",["ferry19A","route19A","books19A"],"孟獲：本人正式同意","三條合意，最後仍須諸葛亮分交盟冊。"],["accord19","done19A","consent19A","諸葛亮：末句正式記盟","南路照條通行，先養兩季，北伐另議。"]],"routes":[["stockade19",["另議第七回","accord19","done19S"]]],"retry":{"accord19":["win19A","oldPost19","模擬撤退到南中舊驛，保留前置但沒有成立盟約；再赴山寨可續查。"]}}};
const guide19Known={"19-1":{"steps":["白帝已由尚書正式公布劉禪承統才開入口。循陸路自選赴成都尚書臺，可暫緩，也能原路回白帝城・託孤。","先聽劉禪問路稅及郡吏情形，再由諸葛亮分清東渡通使與南中問路。尚書臺不是成都全城。","前往東務案，自選確認送東渡並讀完交代。南中問路案可先看，正式分送仍先通吳再交山驛；兩案各寫一次。","兩封都送出才可向使節覆問，讀完「兩事分回，不牽連地方商旅」結案。可返回再續，不把東渡或山驛的回報合寫。","無戰鬥或獎品，不徵百姓糧、不把送出當成回信、結盟或南中已平。瀘水另屬19-2。"],"summary":"劉禪承統正式入冊後，自選往尚書臺。先交東渡通使書，再送南中山驛問書；讀完使節末句才算分送完成。"},"19-2":{"steps":["成都尚書臺完成分送末句後可查兩份回報。東回只證吳方接了書，並非同盟；只核東回不開瀘水。","真正讀完南驛回報，才可自選沿岸陸路赴瀘水，不從石階搭船。先問醫工、諸葛亮，再等本地嚮導核人。","自選迎董荼那、阿會喃。水地撤敗回尚書臺，留問訊和嚮導準備；原路可再試。","勝只打開通路。分開核病者優先渡冊、確認把兩名識水道人放回，再讀完醫工末句。","無招募或額外獎品，釋放不當投降，並非南中已平。孟獲另見後續，未自動前往南中舊驛。"],"summary":"兩書已送後另核山驛回報，才可沿陸路到瀘水。水地戰勝後須另點病者、放回兩人，醫工末句才結案。"},"19-3":{"steps":["瀘水真戰後須查病者、放回兩名識水道人並完成醫工末句。此時另行陸路赴南中舊驛；可稍後、回瀘水。","第一回查兵敗後入營簿、本人姓名和押送記錄。玩家確認縱放，讀完才正式記第一回；不是瀘水放回的兩人。","第二回另查嚮導交錯的路和進營簿。確認第二回放行，各留當次回條；不把第一次覆蓋，也不先責罰。","兩回有實據後按孟獲、諸葛亮、孟獲順序讀原話。孟獲末句帶人回家、拒絕降表才結案。","本段無新戰、無招募、無盟約或獎品。可回瀘水，後續山寨另開。"],"summary":"瀘水正式覆命後可自選赴舊驛。第一回、第二回分查分放；原稿孟獲拒降末句才結案，沒有招募。"},"19-4":{"steps":["舊驛兩次縱放及孟獲拒降末句都完成才可另赴山寨，去寨外接第五回使者，不走寨門進民寨。","第三回山徑、第四回渡冊及第五回使者各分開核，再聽祝融清寨口、諸葛亮先接兩方傷者。","自選迎戰祝融、孟獲；森林退敗回舊驛，已核準備保留。真正勝只開兩邊傷者接手，不等結盟。","寨方與蜀方傷者各點；祝融確認撤出。第六回另核雙方嚮導互換，再由玩家確認放孟獲回寨、木牌留營。","最後軍記官結第六回，不招人、不收降、不重打前四回。去議第七回是19-5另外確認。"],"summary":"舊驛拒降後自選赴山寨，先核第三、四回。第五回林地戰後須分點兩方傷者；第六回另驗嚮導、木牌與放回，未成盟。"},"19-5":{"steps":["第六回嚮導互換、木牌放回與軍記官最後一行正式完成後，才可在同山寨自選「另議第七回」。可暫緩、不換成另一張寨圖。","孟獲與諸葛亮先分清民寨和軍寨，傳令兵第七回軍報才開戰；民寨不出兵。","迎孟獲、祝融、兀突骨，森林退敗回舊驛，可原路重試。勝後先確認軍寨撤線，不等全殲或同盟。","分別核渡口自治、借路不得憑符徵糧、南中成都各存同文一冊；三證可獨立完成。孟獲本人同意後，仍須讀完諸葛亮最後一句。","只依三條正式盟款維持南路；不收孟獲入隊、不直接出師、不進祁山。北伐另案，沒有額外獎品。"],"summary":"第六回結束後在同一山寨另議第七回。森林戰只開議盟；核三條、聽孟獲同意及諸葛亮末句才成立，北伐另案。"}};
const guide19Frontier=Object.keys(guide19Stages).filter(k=>formalIds.has(k)).at(-1);
const guide19State=()=>guide19Frontier?('已實裝至 '+guide19Frontier+' '+guide19Stages[guide19Frontier].title+'；'+(guide19Frontier==='19-5'?'第20章另案。':guide19Stages[guide19Frontier].next+' 起未開放。')):'正式路線尚未開放。';
rounds[19]={name:'南中定心',home:'baidi19',loc:'從白帝正式承統的舊案出發。每次試走獨立，不讀玩家檔。兩道詔書、回報、兩軍傷者與末段三條盟約逐份核對。',nodes:{},actions:[],retry:{}};
for(const [k,g] of Object.entries(guide19Stages)){
 if(!formalIds.has(k))continue;
 const r=rounds[19];Object.assign(r.nodes,g.nodes||{});r.actions.push(...g.actions);Object.assign(r.retry,g.retry||{});
 for(const [from,to] of g.routes||[])r.nodes[from][2].push(to);
 fsSafeStage19(g);
}
function fsSafeStage19(g){if(typeof fs==='undefined')return;fs.copyFileSync(path.join(__dirname,'handbook-world-scenes',g.art+'.webp'),path.join(target,'shu-scenes',g.art+'.webp'));}
// GUIDE20_BEGIN
const guide20Known={"20-1":{"steps":["南中山寨需完成同一次七縱的渡口自治、借路不憑兵符徵糧與兩地同文盟冊，並聽完正式議盟末句。再由玩家另行選沿漢中陸路赴祁山，可暫緩。","在祁山南口先讀出師表與漢中道冊，確認沿用前軍報號；再問關吏。郡縣回覆各異，無人替姜維答應歸蜀。","自選與姜維、曹真打一場岩地戰。撤退或戰敗回南中山寨，已核道冊與關吏回話保留；勝後仍留祁山。","與姜維本人談去留，記下代問其母且不連坐鄉人，另由諸葛亮最後一行核登入軍。可暫緩、往返再續。","軍令和郡縣降書分開。姜維只成為可手動配置的劇情武將，既有編隊、收藏與人物裝備不變；不會自動上陣或前往街亭。"],"summary":"軍令和郡縣降書分開。姜維只成為可手動配置的劇情武將，既有編隊、收藏與人物裝備不變；不會自動上陣或前往街亭。"},"20-2":{"steps":["祁山軍籍正本入冊後，自選到街亭石口，可暫緩或返回祁山。","先聽王平談井口與山脊，再和諸葛亮說明軍務；實際選一條優先路線，這時並未取勝。","保井口與撤路，或接山脊前哨與散兵。接戰前可以改派；一場張郃、曹真岩地戰，敗退返祁山保留先前問訊，可重派。","勝後在街亭實地查本場選定路線。井口案留後勤路，山脊案接回人但水線未穩；同一場不能宣稱兩者都保。","軍吏最後登下本場護路與路糧結果才完成。下一節另改後勤方向赴陳倉，未自動改軍籍或發補給。"],"summary":"軍吏最後登下本場護路與路糧結果才完成。下一節另改後勤方向赴陳倉，未自動改軍籍或發補給。"},"20-3":{"steps":["街亭軍吏正式登好本場路糧後，從後勤線改道前往陳倉城外；不是沿街亭前線硬催，也不進城。","先讀郝昭「各守其城」回信，再由姜維說明不拖車久耗。後勤簿隨本次街亭結果，不會自動多給糧。","核後勤簿，再自選迎擊郝昭的城外追軍，同一場平地戰。可暫緩；敗退回街亭，保留準備。","勝仍在城外，普通返街亭不算收軍。另從田徑實走可守補給線，最後向軍吏覆報。","陳倉城印不易手；武都及陰平是另案鄉人告示。保留原返回路線，不派新軍、不自行開城。"],"summary":"陳倉城印不易手；武都及陰平是另案鄉人告示。保留原返回路線，不派新軍、不自行開城。"},"20-4":{"steps":["陳倉收軍且聽完覆報後，可另選沿西道赴武都山道；始終可回陳倉城外。","地方嚮導說兩地相通但不同郡署，再向參軍確認保民，不私分民田。","自選與郭淮打一場岩地戰。退敗返陳倉保留查問；勝回武都山道。","分別找武都、陰平簿吏核冊，先後不限，一冊不替另一冊；不是兩郡都降。","兩冊都完備後才聽郡吏末句；山口留燈，五丈原軍令另議，不徵人、不改編隊。"],"summary":"兩冊都完備後才聽郡吏末句；山口留燈，五丈原軍令另議，不徵人、不改編隊。"},"20-5":{"steps":["武都、陰平分冊且末句交代後，另選赴五丈原秋營，可暫緩，或原路返武都山道。","先問姜維北坡與營燈，另聽諸葛亮口授交班；燈短不是身故證據。","自選與司馬懿、郭淮打一場平地守線。退敗返武都山道，勝亦只守住整軍線；須另讀史官末記。","可先撤傷兵與糧戶（分別點收），或先交前線協守令（分別核後軍接令及換哨）。查首份實證前可改，之後同局不翻案。","只在兩證齊全且姜維讀完相應末句才正式收束，仍可原路返回。沒有新章、沒有一統，也不改先前生死。"],"summary":"只在兩證齊全且姜維讀完相應末句才正式收束，仍可原路返回。沒有新章、沒有一統，也不改先前生死。"}};
// 空城計增補，舊存檔保持原後續，不重置街亭兩策。
guide20Known['20-2'].steps[4]='軍吏登下本場護路與路糧結果後，自行前往西城。依序核警、核糧、縣衙定計、城門安排、安定街坊、城樓撫琴、核退兵與回衙交接；完成後才回街亭改道陳倉。更新前已開始街亭的舊檔可選擇回訪，不強制重做。';
guide20Known['20-2'].summary='保留街亭兩策的本場結果，再進西城核糧、定計、登樓撫琴，退兵後回衙交接；沿原路回街亭接陳倉。';
guide20Known['20-3'].steps[0]='街亭軍吏正式登好本場路糧，且本次新增西城空城段的人糧交接完成後，回街亭由後勤線改道陳倉城外。更新前已開始街亭的舊檔沿原路銜接，不倒退補做；仍不是沿前線硬催，也不進城。';
const guide20Stages={"20-1":{"title":"出師與祁山","place":"祁山南口","slug":"qishan-south-mouth","previous":"stockade","back":"循原路返南中","enter":"赴祁山","enterFlag":"acc20","winFlag":"winQ","fact":"祁山岩地，一局姜維、曹真。軍籍由本人同意與諸葛亮末句另登。","action":[["briefQ",null,"諸葛亮：讀出師表與道冊","漢中道冊核妥，前軍不另訂報號。"],["guardQ","briefQ","關吏：問祁山郡縣","各縣另冊，無人替姜維答應。"],["winQ","guardQ","模擬迎擊姜維、曹真（岩地）","只打通山徑；勝利不等於入軍。"],["consentQ","winQ","姜維：本人答允去軍帳","要代問天水家中，不能連坐鄉人。"],["doneQ","consentQ","諸葛亮：核登姜維軍籍","入屯軍令不是郡縣降書；不改上陣或存檔。"]]},"20-2":{"title":"街亭兩策","place":"街亭石口","slug":"jieting-stone-mouth","previous":"20-1","back":"原路回祁山","enter":"赴街亭","enterFlag":"doneQ","winFlag":"winJ","fact":"井口與山脊可分辨。岩地擊退張郃、曹真後，須查選定的實地，再讀軍吏會報。","action":[["pingJ",null,"王平：問井口與山脊","低處水路、高處前哨不是同一處。"],["officerJ","pingJ","諸葛亮：確認只選優先一路","先選，戰報到手才核後續糧線。"],["supplyJ","officerJ","先保井口與撤路","只記當前命令；接戰前可改派。"],["rescueJ","officerJ","先接回山脊前哨與散兵","先接人，水線待查；接戰前可改派。"],["winJ","officerJ","模擬迎擊張郃、曹真（岩地）","回街亭。查本場命令相符的一路，而非直接覆報。"],["wellJ",["winJ","supplyJ"],"核井口撤路","水隊能與後軍接旗，缺水前鋒已護送。"],["ridgeJ",["winJ","rescueJ"],"核山脊前哨","前哨已回，水線仍不穩，補給另列。"],["doneJ","winJ","軍吏：登街亭路糧會報","一局只報實核的一條路，傷兵可返漢中休整。"]]},"20-3":{"title":"陳倉回策","place":"陳倉城外","slug":"chencang-outer-town","previous":"20-2","back":"循原後路回街亭","enter":"改道赴陳倉","enterFlag":"doneJ","winFlag":"winC","fact":"平地戰在城外；郝昭退兵不等於交印，還需從安全補給線收軍。","action":[["letterC",null,"守門信使：讀郝昭回信","各守其城，不將民夫拖進攻城。"],["jiangC","letterC","姜維：只打到能收軍處","不把前一關糧車全拖進陳倉。"],["supplyC","jiangC","軍吏：核後勤簿","照街亭同一份會報分列，不送補給。"],["winC","supplyC","模擬迎擊郝昭（平地）","追軍退了，仍在陳倉城外。"],["withdrawC","winC","走田徑轉入可守補給線","只收本軍，沒有進城，也沒有接印。"],["doneC","withdrawC","軍吏：末句覆報","陳倉城印未易手；武都、陰平另案。"]]},"20-4":{"title":"武都陰平","place":"武都山道","slug":"wudu-yinping-path","previous":"20-3","back":"原路返陳倉城外","enter":"赴武都山道","enterFlag":"doneC","winFlag":"winW","fact":"郭淮岩地一戰，武都、陰平不同郡署、兩冊分開。","action":[["guideW",null,"地方嚮導：說兩地通路","兩地通行相連，不合併郡署。"],["officerW","guideW","參軍：確認保民條件","拒絕私分民田。"],["winW","officerW","模擬迎擊郭淮（岩地）","只通聯絡山道，還沒有核兩地冊。"],["wuduW","winW","核武都冊","只照武都的行糧、護村，不代陰平。"],["yinpingW","winW","核陰平冊","陰平另簿，不以武都冊作證。"],["doneW",["wuduW","yinpingW"],"郡吏：末句覆報兩地冊","兩冊明確留存，五丈原軍令已送，不加徵。"]]},"20-5":{"title":"五丈原燈","place":"五丈原・秋營","slug":"wuzhang-autumn-camp","previous":"20-4","back":"原路返武都山道","enter":"赴五丈原秋營","enterFlag":"doneW","winFlag":"winZ","fact":"秋營內兩種交班只擇一，防線穩定不算全軍大捷，也不改諸葛亮生死。","action":[["jiangZ",null,"姜維：問北坡與營燈","營燈短不是身故證據。"],["kongmingZ","jiangZ","諸葛亮：親口交代軍令","逐營核查，不以舊軍令催傷兵。"],["winZ","kongmingZ","模擬迎擊司馬懿、郭淮（平地）","只守住整軍線，尚未交班。"],["histZ","winZ","史官：讀尚未到齊的軍報","不為空白之處造勝報。"],["withdrawZ","histZ","完整交班，先撤傷兵與糧戶","先選撤線；首份證據前仍可另議。"],["holdZ","histZ","保住營地，先交前線協守之令","先交前線令；首份證據前仍可另議。"],["woundedZ","withdrawZ","分點已返傷兵","只確認傷兵，糧戶另點。"],["householdZ","withdrawZ","分點已返糧戶","只確認糧戶及車隊，不代傷兵。"],["receivedZ","holdZ","核後軍親收協守令","確認本人收令，尚未查夜哨。"],["watchZ","holdZ","核營火下換哨","哨線只守本營，不追敵。"],["endWithdrawZ",["woundedZ","householdZ"],"姜維：末句確認撤線交班","各軍按冊回營，留未竟事，不把今夜寫成捷報。"],["endHoldZ",["receivedZ","watchZ"],"姜維：末句確認營地接守","後軍接手此營防線，不等同一統。"]]}};
const guide20Frontier=Object.keys(guide20Stages).filter(k=>formalIds.has(k)).at(-1);
const guide20State=()=>guide20Frontier==='20-5'?'第20章五段已實裝；兩種正式交班，不是一統。':guide20Frontier?'第20章已實裝至 '+guide20Frontier+' '+guide20Stages[guide20Frontier].title+'；下一節未開放。':'第20章正式入口尚未開放。';
function route20Can(s,k){
 const f=s.flags;
 if(k==='acc20')return ['ferry20','pass20','ledger20','meng20'].every(x=>f.has(x));
 if(k==='meng20')return ['ferry20','pass20','ledger20'].every(x=>f.has(x));
 if(k==='winJ')return f.has('supplyJ')!==f.has('rescueJ');
 if(k==='supplyJ'||k==='rescueJ')return !f.has('winJ');
 if(k==='doneJ')return f.has('wellJ')!==f.has('ridgeJ');
 if(k==='withdrawZ'||k==='holdZ')return !['woundedZ','householdZ','receivedZ','watchZ'].some(x=>f.has(x));
 return true;
}
function route20Set(s,k,text){
 const f=s.flags;
 if(k==='supplyJ')f.delete('rescueJ');
 if(k==='rescueJ')f.delete('supplyJ');
 if(k==='withdrawZ')f.delete('holdZ');
 if(k==='holdZ')f.delete('withdrawZ');
 if(k==='supplyC')return f.has('supplyJ')?'街亭井口及後線可接；保留給後軍，不移民夫車。':'街亭接回前哨，水線仍未穩；重列補給，不向民夫追糧。';
 return text;
}
rounds[20]={name:'出師北伐',home:'stockade',loc:'由南中山寨已完成的盟約出發。手冊試讀只核入場條件和交接，不重新打南中、不讀寫玩家存檔。',nodes:{stockade:['南中山寨','另議出師前，三條盟約及兩人的正式回話分開核對。',[],false,'shu-scenes/nanzhong-hill-stockade.webp']},actions:[
 ['stockade','ferry20',null,'試讀盟約：渡口自治','渡口由當地自選主管。'],
 ['stockade','pass20',null,'試讀盟約：借路不憑兵符徵糧','通行不代表可憑兵符取糧。'],
 ['stockade','ledger20',null,'試讀盟約：兩地各留同文盟冊','南中與成都各留一份，不是同一件已確認兩次。'],
 ['stockade','meng20',null,'試讀孟獲本人正式同意','三條盟約俱全，再讀本人答允。'],
 ['stockade','acc20',null,'試讀諸葛亮末句：正式記盟','南路通行，先養兩季，北伐另行議定；不是立即出發。']
],retry:{}};
for(const [k,g] of Object.entries(guide20Stages)){
 if(!formalIds.has(k))continue;
 const r=rounds[20];r.nodes[k]=[g.place,g.fact,[[g.back,g.previous]],false,'shu-scenes/'+g.slug+'.webp'];
 r.nodes[g.previous][2].push([g.enter,k,g.enterFlag]);r.actions.push(...g.action.map(a=>[k,...a]));
 r.retry[k]=[g.winFlag,g.previous,'模擬撤退：回原出發地，保留已做整備，不完成軍務。'];
 if(typeof fs!=='undefined')fs.copyFileSync(path.join(__dirname,'handbook-world-scenes',g.slug+'.webp'),path.join(target,'shu-scenes',g.slug+'.webp'));
}
const steps={...Object.fromEntries(Object.entries(guide20Known).map(([k,v])=>[k,v.steps])),...Object.fromEntries(Object.entries(guide19Known).map(([k,v])=>[k,v.steps])),
'5-1':['討董正式整隊離營後，在陳留選「任務：應北地邀約」，再確認北行，到北平城內；可選稍後再去。','從城內經同圖城門進軍營，向公孫瓚領邊民名冊，再向軍吏問斷車位置。','問得路線後才出現「白狼坡」字卡。可選擇前往白狼坡；需另外確認待援車隊，不會自動開戰。','可循城門回北平城內，客棧與役所可以往返；不開免費大地圖路或驛站捷徑。','5-1 不戰鬥、不發獎、不招募趙雲，也不開平原。救援、清點、交回名冊留到下一節。'],
'5-2':['持名冊由北平軍營走白狼坡，先與趙雲確認後隊與斷車。','戰前可退回軍營，撤退或失敗不記護送成功。','確認待援車隊後選迎敵，挑戰兩名邊塞騎兵與兩名北地斥候；可先回營整備。','勝後仍在白狼坡，先跟趙雲清點最後一車，再走回北平軍營找公孫瓚交名冊。','交回名冊才完成本節；回訪不重結算。普通戰鬥照常結算，無固定成就或武將入隊；交冊後可自行接續 5-3。'],
'5-3':['北平交名冊後，從軍營自行選赴平原城。先抵城內，經城門走到獨立的平原驛道。','到驛道先聽公孫瓚交代安置，再向路旁的趙雲道別。他留在白馬軍，不加入編隊。','再問驛卒取得徐州難民線索；只讀公孫瓚對話不算收到軍報。','可以退回平原城，也不會被對話強制傳到徐州。','收到口信才完成本節。可從平原驛道再確認赴徐州；本節不發固定獎勵，也不新增大地圖捷徑。'],
'6-1':['在平原驛道從驛卒接到口信後，自行確認赴徐州，先抵達原徐州內城；也可稍後再出發。','從內城步行到北門，先和書吏交談，再當面聽陶謙交代撤民。','完成陶謙的對話後向糜竺領撤民名冊。舊護糧劇情不必重打。','可回內城整備及重訪北門，原有城市服務照常，名冊不重複領取。','領冊後可由北門步行往泗水渡口接續 6-2。本段不開戰、不交印、也無固定獎勵。'],
'6-2':['在徐州北門領冊後，從北門另行前往泗水渡口；先把撤民名冊交給船家。','在糧車旁找劉備安置百姓，再查明岔路軍情，自選迎戰曹仁、李典。','撤退或敗北回徐州北門，已交冊和安置進度保留，可回渡口重試。','勝後回到同一渡口，找船家點清末船；可以先回城，之後再來清點，不必重打。','點清末船才完成本節。只使用一般戰鬥結算，不另發章節獎；點清後可原路回城主府接續 6-3。'],
'6-3':['船家清點末船後，從渡口回北門、走回徐州內城，進原城主府；只打贏而未清點，仍不能接交印。','先聽陶謙託付，再由劉備登記未返名單。兩個已在渡口團聚的孩子不列入名單。','完成登簿後請陶謙在府吏與糜竺見證下交印；最後向糜竺聽小沛來報，至此才完成本節。','每個階段皆可從原出口回內城再來，對話進度保留。接到來報後仍在徐州，不會自動跳城。','交印只記一次，不另發府印道具或固定獎。'+(xiaopeiLive?'聞報後可從徐州內城自行赴小沛。':'正式 7-1 小沛求宿尚未開放，可在手冊獨立試走。')+''],
'7-1':xiaopeiLive?['徐州交印後，在城主府聽完糜竺的小沛來報。回徐州內城自行選赴小沛，先經驛路進城，再進館舍。','聽呂布說明求宿，可以暫緩再議，也可准他暫借館舍；不交城防，只登記一次。','准借後先問糜竺軍報。徐州易主後暫居小沛，經孫乾求援、轅門議和、射戟退兵與回城覆命，再另聽陳登水門留燈，才記下下邳交界的去向。','離館原路回小沛，驛路也可走回徐州。'+(xiapiLive?'聽完留燈後，由下邳交界自行前往城外，接續 7-2。':'下邳交界只供確認去向，不進水門戰或下邳城內。'),'本段不發固定獎、不授呂布卡；'+(xiapiChapterLive?'水門任務另進 7-2；白門樓交接另屬 7-3。':xiapiLive?'水門任務另進 7-2，白門樓處置仍為規劃。':'7-2 水門戰及 7-3 白門樓處置仍為後續規劃。')]:['先進小沛城，再入館舍。館舍用共用客棧入口，離開必回小沛，不能跳到徐州。','呂布求宿與糜竺的徐州消息在館舍觸發，不讓事件畫面替代整座小沛。','與陳登問清下邳水門的留燈，才開下邳城外的水門入口。','可先退回小沛整備；跨城交通的正式鄰接另核，不把館舍出口寫成去下邳。','此段不判戰勝、不授呂布卡；水門戰、白門樓處置各有地點。'],
'7-2':['在小沛館舍聽完陳登的水門留燈，再從小沛經下邳交界步行到下邳城外。找舟人問燈號，再由城外進水門。','在水門找陳登確認船與乾路，再主動迎戰高順、張遼。撤退或敗退回下邳城外，保留撤離安排，可再來迎戰。','勝後回到同一座水門；向陳登核對船、人、傷者才完成，可先離開再回來清點，不用重打。','清點後沿原路回下邳城外，再進下邳城。'+(xiapiChapterLive?'可從城內自行去白門樓，處置與交接另屬 7-3。':xiapiLive?'正式遊戲尚不能進白門樓；手冊的處置預覽另計。':'手冊可從城內試走白門樓。'),'守住撤離口不等於下邳易主；不觸發呂布死亡或武將入列，也沒有新增固定成就或獎勵。'],
'7-3':['7-2 在原水門核對船、人、傷者後，由下邳城外自行進城內，再從城內前往白門樓。','先見曹操與劉備。曹操說呂布已遭縛、處置另議；劉備請先登記城中傷者和滯留戶口。此處不另開一場戰鬥。','再找糜竺確認徐州暫由曹軍接手，由糜竺確認交接後才算全章完成。','可先離開再回來；白門樓只回下邳城內。交接後仍在原地，不會自動赴許都。','沒有府印、武將入隊或固定獎勵；許都安排屬下一章。'+(xuduLive?'交接後需從白門樓原路出城，再另行確認赴許都。':'')],
'8-1':['白門樓完成糜竺交接後，由樓內原路回下邳城內，再到下邳城外。選「赴許都」確認出發，也能稍後再去。','走任務驛路進許昌城內（即許都），從城內進官署門前，再入獨立青梅庭。街巷可查看，不替代官署入口。','聽曹操問英雄、劉備以救民作答；響雷後侍者收杯，這番話不入名冊。聽完才可另外向內侍問東廊。','聽內侍指向東廊並提醒避開點名廊，才完成此節。從庭院回官署、回許昌城內、再走原驛路回下邳城外，中途離開仍可續接。','東廊口信只告知方向，不是在庭內交衣帶信或驗文書。'+(xuduOutLive?'聽完才可從東廊自行赴許都外驛，接續 8-2。':'正式外驛另屬 8-2。')+'本節沒有戰鬥、固定獎勵或武將入隊，也不開共享大地圖捷徑。'],
'8-2':['青梅庭問完內侍東廊線索後，由東廊自行前往許都外驛；點名廊不是出口，仍可以原路回庭院。','先進外驛的驛舍，私下聽完內侍的密信。勿把姓名抄到名冊，也不把密信交給驗文的人。','回到外院，另向驛卒驗原有赴徐州文書。文書只許過驛，不許帶兵進城；聽過密信不等於已驗文。','驗文後還要玩家自行出關，到徐州方向的驛道另問驛卒封城消息。聽完才完成，可以原路返回許都。','本節不發新道具、固定獎勵或武將，不開徐州外驛、車冑戰與分隊；都留給 8-3；聽完封城口信才出現赴外驛的選項。'],
'8-3':['8-2 在徐州方向驛道聽完封城消息後，再主動赴徐州外驛。這時城門關閉，不能由外驛進徐州城。','到封門前向車冑說明文書和接應來意。交涉後才能自行選擇迎敵，也可先回驛道整備。','撤退或戰敗回徐州方向驛道，交涉及準備保留，可重新出戰。打贏只退開守軍，仍回原外驛，不算已撤出。','普通回驛道不會分道。勝後從左側集結岔路確認撤離、回到徐州方向驛道，才記失散和古城會合的線索。','失聯不等同身故，不移除任何已收藏武將，也不改主編隊或共享大地圖。沒有新增固定獎；古城正式旅程留給第 9 章。'+(guchengLive?' 可從回到的驛道點「古城去向」另行出發。':'')],
'9-1':['徐州分道後回到徐州方向驛道，選「古城去向」再確認赴古城；仍可稍後再走，也可原路回許都。','在古城驛道找驛卒。北面有人只問古城的鼓，沒有報姓名；劉備先安排傷者，不等於玩家或整隊被傳進城。','聽完才自選赴古城西門外。西門不開，問守卒西口追兵與暫緩放箭的提醒。','聽完守卒才完成；可在西門外原路回古城驛道，再回徐州方向驛道。','故人尚未確認，不敲鼓、不入城、不開戰、不排關張入隊、不發新增固定獎。蔡陽、三鼓與相認另屬 9-2。'],
'9-2':['9-1 聽完守卒西口消息後，在古城西門外找軍吏核舊約，另與門外關羽本人交談。收藏有卡或戰鬥編隊有他，不替代劇情到場。','第一聲報到、第二聲示警，各由玩家操作；再選主動迎擊蔡陽。這是同一場戰，不是敲三聲打三場。','退敗回古城驛道，前兩聲及整備保留可重試；勝留西門外仍不能進城，第三聲要在勝後另外敲。','第三聲開門，再自行進古城西門內。先與張飛本人相認，再核對關羽與劉備實際在場，最後補登名簿才完成。','門內可循同門回西門外。不更改戰鬥編制、收藏或人物生死；無額外固定獎，汝南再結援另屬9-3。'],
'9-3':['古城西門前庭完成登簿後，玩家可另行選赴汝南營地，也可稍後；營地保留回古城前庭的原路。','到營地先跟劉備清點走散的人；未回者留一行，不替他答到、不判死亡。','趙雲答允留下後，可在編輯所自行配置他的劇情同行位置；既有收藏與養成照舊，不強制上陣、不重發卡。','最後問驛卒劉表的新野邀約，才完成本章，仍在汝南營地，可原路返回。','沒有新增戰鬥或固定獎，不會自動到新野。第 10 章另屬後續。'],
'10-1':['在汝南營地聽完驛卒轉達的劉表邀約，再自行確認赴新野；也可暫緩。','抵達新野鄉路，聽劉表說明落腳安排、劉備交代先安民。兩人的對話都要聽完。','到穀倉外向徐庶問車印；接著向劉備詢問襄陽邀宴，入城見府吏、宴廳聽伊籍示警，再到檀溪脫險，回新野向趙雲報平安。','可從下方原路回汝南營地，再回古城。途中離開可回同地繼續聽，已聽完的不必重來。','不另開戰、不發固定獎、不招募徐庶。新野城內可循鄉路進出；隆中與南道須依後續任務前置開啟，不新增共享大地圖捷徑。'],
'10-2':['新流程先完成新野辨車印與檀溪歸來，再自行赴隆中。更新前已過安民的舊檔保留原通行。','初訪聽童子說先生不在，回新野鄉路再來；第二訪問童子並查看留圖，不把圖收入行囊。','二訪看完留圖後要原路回鄉路，第三訪才知先生在草堂，並須自行選擇入內。','在草堂聽完諸葛亮本人承諾參謀才完成。隨時可回茅廬外，再沿原路返鄉路；重訪不重複處理。','只記劇情承諾，不裝進戰鬥編隊、不新增收藏或獎勵，不會自動前往新野南道，另見 10-3。'],
'10-3':['三訪答覆後回新野城主府，聽諸葛亮部署博望，赴谷口確認伏火並迎戰夏侯惇、李典。勝後問趙雲、回府覆命，再聽撤民安排，核役所住戶與城門車隊，至南門外望城火起；回鄉路與劉備確認後才赴南道。舊檔已通行者不強迫重打。','南道先聽諸葛亮辨北道軍情，再與劉備安排百姓先走。可循原路回鄉路及汝南整備。','自選迎曹仁、李典，同一場戰。敗退回鄉路，先前部署保留；打贏回同一條南道，不等於已撤。','勝後自行從南側護送到「南道外・收隊處」，另聽斥候報劉琮已降才算完成。普通的回鄉路出口不算撤民，可由收隊處原路返南道。','只用正常戰鬥結算，不另發章節固定獎，不更換隊伍，也不會自動前往襄陽、樊城或長坂。'],
'11-1':['在南道外收隊處完成 10-3、聽完斥候口信後，才可自行確認赴樊城南門，也可稍後再去。','先問門外斥候，得知城頭改旗與後方追兵；不以旗況冒充進城。','再聽劉備安排：願走的到河邊集合，留城的另外登冊。只記安排，不宣稱已渡河。','最後向現場軍士問到隊尾缺車、坡上旗標才完成。原路可返收隊處及南道，離開或重載可接回進度。','只留糜夫人車輛失聯與坡上旗標線索，不判生死、不觸發救援戰、不帶趙雲上陣，也不會自動前往長坂坡下。'],
'11-2':['樊城南門外向軍士得缺車線索後，可自行前往長坂坡下，也可先返回整備。','在坡下先與趙雲、鄉民問訊，另查土溝斷輪及竹籬繞路，不能以收藏卡片替代實際劇情。','依原救援編隊，趙雲這一戰實際在陣。候補或臨時借將只限本戰，回復主編隊、不發卡。自行迎曹純、張郃，敗退可返整備。','勝利回坡下仍未完成救援，手動選送孩子到後隊，並在接應處完成交接；可循原路回坡下和樊城。','只確認孩子送達。糜夫人需另查名冊，不判生死；不開橋頭、江夏或下一段，也不發固定獎。'],
'11-3':['坡下後隊交接孩子並聽完趙雲末句，才可在接應處自行選赴長坂橋頭；也可稍後出發。','在橋的近岸問軍士，先聽鄉親前隊已出橋、木板鬆動，車不得掉頭；只查看，不渡橋。','找劉備核名簿，已接的照錄、未返的列失聯。糜夫人沒有因一場戰勝或缺車就被判生死。','最後聽驛使說江夏能收容一部分人、魯肅另行議事，才完成本章。可原路返後隊接應處。','本段不另開戰、不強排張飛或改原隊，不發章節固定獎；也不會自動渡江、進江夏或開啟下一段。'],
'12-1':['在長坂橋頭聽完驛使江夏與魯肅口信後，再由玩家確認依約赴柴桑江營。也能稍後，橋仍不過。','在迎話空地與魯肅先議合作，接著到軍議棚向周瑜確認船號、風信和撤出時刻。','再和諸葛亮討論荊州來人的名冊。他以先前參謀承諾出席，不必在戰鬥編隊內。','最後到繫舟處向軍需確認接應舟，聽完才完成。可返回長坂橋頭、原路重來，中途不丟已聽完的對話。','不會自動上船、點火或開戰，不改編隊也不發固定獎。水寨與華容道另見 12-2、12-3。'],
'12-2':['柴桑江營整備完成後進議盟廳，聽張昭、諸葛亮、周瑜與孫權定盟。前往觀江臺看兩軍船陣，再到借箭船埠備船。','霧江草船依序擂鼓、轉向、收鼓，回船埠交箭；回議盟廳聽黃蓋苦肉與闞澤詐降，再去觀江臺聽龐統連環計、七星壇核風。火攻觀江臺發號後才赴接應水寨，向黃蓋、周瑜聽部署。','十四項安排逐一保存。曹操、曹仁和張遼的原生接應戰保留；敗退回柴桑，可再出戰。舊檔已開始接應部署或戰鬥者沿原流程續做，新橋段可用獨立重測補看，不重置戰果。','勝後在戰後江岸清點接應舟，再向魯肅聽傷者靠岸回報。普通返回柴桑不等於清點，能再回水寨，不必重打。','只照原生戰鬥規則結算，不另發固定獎或武將卡，也不判敵將身故。完成後自行走陸路赴華容；借箭、火攻與戰後原圖均保存，遊戲及重測共用同一套流程。'],
'12-3':["赤壁水寨清點及魯肅回報後，自行赴華容。從近側進軍議帳，聽諸葛亮下令、關羽立軍令，再回華容道。","原前哨、看軍盔、問逃難者、劉備與確認留路仍依序完成；民車通行後才向探路軍士核明曹軍來向，進華容山口。","山口親見曹操，再聽關羽念及舊恩、讓開道路。巡路軍士核曹軍已過，再由底部出口回華容道。","回軍議帳聽關羽請罪、劉備求情與諸葛亮記過，末句才完成新增軍務。新開始華容者須兩段都完成才開江陵；更新前已開始的舊檔不回退，可自由補看。","此段不另開戰、不發獎，義釋不算勝利或俘虜；民車救助與軍務各自保存。可進歇腳棚探望，再原路返回；關羽按古城實際相認點名出場，不依收藏或戰鬥編隊。"],
'13-1':['新華容流程先完成民車通行與軍帳覆命，再由華容道自選赴江陵南渡；更新前已開始華容的舊檔沿原通行續做，可暫緩而不丟進度。','到江陵南渡先和魯肅議合作，再聽劉備先問百姓的安排，由書吏說明已收四郡回函。','武陵、長沙、桂陽、零陵的回函分開查閱；只有長沙附未填的田契，不是交地，也不進行囊。','等四封都讀過，再聽魯肅交代使節與婚盟須當面商議，由書吏分冊登記才算完成；半途可原路返華容。','石階只看繫舟，不開渡船、攻城或發獎，不確認婚盟。只在南渡安營，不開其他郡縣；玩家要再選荊南河谷才能接 13-2。'],
'13-2':['江陵書吏分冊後自行選赴荊南河谷，可稍後再出發，或原路回江陵南渡。','在河谷先向郡吏聽武陵願交渡冊、零陵春糧被扣，再問劉備安民安排，實際把告示交給武陵渡工。','去右支路查看零陵守糧口，再自選迎擊邢道榮和劉度，同一場。撤退或失敗回江陵，交告示與查口仍保留。','勝利後留在河谷，自己到右棚確認零陵歸還春糧，也要到左岸收武陵渡冊；兩件可任意先後，中途離谷可再回，不必重打。兩件都齊才覆命。','此段不把二郡寫成一起攻下的城，不加徵糧、不向玩家另發倉物或武將卡，不開渡船或零陵城門；長沙城外是下一段，需要玩家自行走。'],
'13-3':['在荊南河谷分別還糧、核渡冊並聽完覆命後，自行確認到長沙城外；仍可稍後再走。','閉城門只查看。先聽黃忠守私糧，與使節釐清不徵百姓私糧，再向軍吏看外倉糧車。','自選和黃忠比兵，只打一場。退敗回河谷可重試，保存前段交涉，不判守將身故。','打贏留在城外。黃忠本人說清糧務並答允後才開候補；魏延另行交還倉匙、答允效力，兩件各自核對。可原路返河谷再來談，不必重打。','達成兩人意願才完成。編隊不強換；舊檔已持有的角色、卡與裝備原樣保留，無新的固定卡獎或倉匙物品；桂陽郡署要再選，另屬下一段。'],
'13-4':['長沙城外要聽完黃忠與魏延各自答允，再自行確認沿陸路赴桂陽郡署。可稍後，沿城外原路出發；長沙兩將答允後另可進城整備。','到郡署先與趙範談欠糧和流言，再向使者確認不額外徵收百姓糧食，不談私親交換。','議妥後到右廊印信案，自選請郡吏登冊，或先暫緩。交印是官署記錄，不是物品或獎勵。','讀完郡吏的末句才結本節，只登記一次。拜訪中可以原路回長沙，再赴郡署補做。','婚盟的使船只提為後續；此時不開渡江、戰鬥或招募，也不改各郡通行；赴使亭須另行自選，是下一段。'],
'13-5':['新行程先到迎使亭聽魯肅邀請，經京口城內上甘露寺，喬國老引見、吳國太相看、孫夫人本人應允，再經前庭與京口原路回亭。舊檔已開始婚盟不強制重走。在桂陽郡署確實讀完郡吏分冊末句後，玩家可自行沿陸路到江口迎使亭，或留在原地。亭外可以原路回桂陽，不登使船。','先聽孫夫人表明百姓與土地不能當聘禮，再聽劉備同意不拿城池交易、不替人決定婚盟。','魯肅核使節往返與邊訊條件。三段對話還不是議定；可暫緩，由孫夫人親自表態並封信。','封後還要找荊南書吏另冊，讀到益州涪城來信才結章。可原路再來補登，不重封、不複領，不改先前交印。','涪城只留來信，不自動切換第 14 章。要另選由陸路赴涪城。遠處舟船只看，改載糧是劇情，不入玩家行囊；不開新戰或出陣。'],
'14-1':['在江口迎使亭親自封信、請荊南書吏另冊並聽完涪城來信後，自行確認沿陸路到涪城。可稍後，會館可原路回迎使亭。','在涪城會館先聽劉璋邀守北門，再向法正確認張松交來的沿路渡簿。這不是成都歸附。','與龐統說清軍糧和界線。未聽完前，不能直接找劉備接戍書。','聽完劉備最後一句才完成。節名沿用「接印」，實際只接守門戍書，不收成都印，也不把渡簿或戍書加入行囊。','新行程收到荊州急報後，轉入截江接應，原路回涪城覆報再赴葭萌；會館不開成都，赴葭萌要另外確認接下一段，不發固定獎或改地方歸屬。'],
'14-2':['在涪城會館收戍書、聽完劉備末句後，才可自行選赴葭萌關道，也可稍後或先整備。','抵關道先聽關吏說援糧折損，向法正核風聲，再親自查關外糧車；旗號不足以斷定追兵身份。','從守糧路口自選和楊懷、高沛打一場岩地戰。撤退或敗回涪城會館，已問過的消息和查車保留。','勝後回同一關道，先問糧民辨空車、滿車，再進關內守備署向關吏確認分流；聽完署內龐統末句才結。若先折返仍可補回報，不必重打。','空車返、滿車過關只記糧運。空滿車之外不分配物品；完成後可另赴雒城山徑，也可自選向關吏領一次前哨留藥。'],
'14-3':['葭萌分流、聽完龐統回報後，從關道自選赴雒城山徑；可先整備，山道可沿原路回葭萌。','先問斥候的軍簿與地名，再聽龐統談前哨和傷兵，才可選與張任、劉璝交戰。','石地戰撤退或敗返葭萌，戰前問訊保留；勝後回山道。勝敗與一般武將倒下都不判生死，先聽軍醫說明。','可暫緩；走救援要接回傷兵、聽完軍醫末句才記龐統生還休養。走主力須有親歷人證、軍吏對本次軍籍，聽完傳令末句才記確認陣亡。結案前可改路，原路尚未確認的證詞不沿用；結案後不能重選。','可回葭萌找軍醫或軍吏問結果；不更換原編隊或武將卡、不自動入隊；軍帳要另確認，在此不開巴郡或成都。戰鬥一般結算，無固定章節獎。'],
'15-1':['在雒城軍帳兩封文書均送出、軍吏正式會報完後，自行選向東赴巴郡江營。從江營另走巴郡江岸；兩地都可退回原入口。','在江岸問蜀軍前鋒、聽嚴顏說難處，再由軍吏確認戰鬥只在城外、失利可退。','選擇迎戰嚴顏守軍；水地戰退敗回江營，準備不重做。勝後仍在江岸，先解繩，不把勝利當成對方答允。','記妥守軍安置、不追究昨夜值名，等嚴顏本人答應協助和說明北岸渡口後，再回巴郡江營由軍吏單獨登記東路回報。','嚴顏可手動編入，已持有則保留原卡、裝備和編隊；沒有自動上陣、重發同行武將、北岸乘船或成都；北口另從軍帳出發。'],
'15-2':['在雒城軍帳已正式完成東北送信後，自行確認去葭萌北口；不用先完成巴郡東路，抵北口也可原路回軍帳。','新行程先讀張飛與馬超關外夜戰，鳴金後進關內守備署議事，再回北口問守卒與馬超；已有進度的舊檔不強迫補做。','由馬超本人署名，再請使者把軍馬另外登冊；此時仍沒有本人願北守的承諾。西門外只是一則會合線索。','馬超本人答應北守，才可透過編輯所手動安排。原路回雒城軍帳，找軍吏覆核北冊並聽完末句，北路才算收到回報。','未改之前東路回報、舊收藏、裝備或隊形，不發軍馬物品、不開戰、不進成都。'],
'16-1':['在成都城郊已完成兩路回報和公開交印，聽完劉備末句後，才可自選前往陽平谷口，可稍後再去。','先向軍糧官問車隊，再向斥候照實核谷口守糧，不追山後遠旗。','從谷口自選迎張郃、徐晃的援軍；岩地戰退敗返成都城郊，已確認的守糧準備保留。勝後回谷口。','先在谷口清點末車，再看梁上放行燈。照原路放車後，進關內守備署讀完參軍末句才算覆命；可原路回成都後再跑剩下交接。','即使戰勝亦不自動放行；不發固定額外獎、不添武將，覆命後可另行確認上山，不會直接傳送。'],
'16-2':['陽平末車與梁燈已核、參軍末句正式放行後，再自選赴定軍山麓；途中可返回或暫緩。','先登望臺察敵，再回中軍帳與法正議計；兩翼各收同令後，返回望臺待敵疲乏、讀完出擊旗號。','從山麓自選迎戰夏侯淵、張郃；岩地退敗回陽平，兩翼收令仍保留。勝回原山麓，戰鬥倒下不當作死亡。','戰後回中軍帳，兩路驛騎各自報告同一勝場。核對戰報才記夏侯淵陣亡，再找糧官收尾；已進行中的舊檔保留原地回報。','號角給車隊只是劇情對話，不給道具或固定章節獎，不動其他人的戰鬥狀態；正式結案後才可另赴漢水。'],
'17-1':['在漢水蜀營聽完荊州使者及章末口信後，自行確認赴襄樊外圍。途中可暫緩，也可原路回漢水蜀營。','先問前哨和襄樊掌旗官，再各自核城防、渡口兩封信；城防有人守，渡口尚缺回條。','新行程先完成高埠觀水、水淹七軍與軍醫所療傷，再迎徐晃、曹仁援軍；已進行中的舊戰保留原敵隊。撤退或戰敗回漢水，保留原來查問進度；勝後仍留外圍。','真勝不奪樊城。再由前哨核南面回路，讀完驛卒所報吳已接荊州重鎮、南面轉往麥城才結案。','不開城或上船；末句後可另選陸路查江口，本段不判關羽、關平與周倉的個人結果。'],
'17-2':['在襄樊外圍已核回路、讀完驛卒南路消息後，才可另行選走陸路到江口荒渡。不強迫前進，可原路回襄樊。','新行程先沿巡江岸查問白衣渡江經過，再回荒渡問守渡人與聯絡官；三個人的消息不能合寫。','從舊冊分開查關羽、關平與周倉。三冊都只列待查、消息未合，順序不限，讀到當前末句才記；分冊不是任何人的救亡證據。','中途可離開再回，三項已查仍保留。三冊都查後，回頭聽完聯絡官最後一句才結案。','無戰鬥、過河、進城或發獎。不把失聯改為俘虜、生還、陣亡，正式三冊後可另行確認南側乾路去麥城外，並非渡船。'],
'18-1':['麥城軍吏正式登記完成，從夜渡原地另確認走陸路赴成都郊壇；可暫緩，也可原路返回。','尚書說明先奉漢祚、東征另案，聽劉備與麥城分案的各自說明。','自行選確認行即位禮；未聽完可停讀。救回、俘虜或陣亡三類只按照正式上一章各人證明，仍有俘虜的人不當成已入隊。','讀完尚書最後一句才登禮簿，不把前份軍報當成本禮已成。再訪不重辦。','不打仗或發軍甲；東行另詔，不開校場；成都城內沿先前城郊入口往返，郊壇不另開捷徑；閬中另選陸路，不自動出征，不改武將收藏與隊伍。'],
"18-2":["成都郊壇須由尚書讀完即位禮末句才出現赴閬中。可暫緩，走陸路往返獨立東征營，不進城。","守營官交代白甲與督工，參軍說明改衛責任。可換衛緩發白甲，也可維持整備先送軍糧；首份現場證據記下前能改辦。","改衛須在新帳當面核活人與醫官簽休養，再由參軍確認生還。維持整備須兩處值更以同更鼓各記，參軍最後一句才記本段遇害。","不論哪一條，張飛回報皆另行；聽到參軍最後確認營務後才完本段。可回郊壇再來，不重辦。","不開戰、不發軍甲或道具，不改張飛的收藏、隊伍或既有荊州三人軍籍。峽口只是候船消息，若有下一段，夷陵仍須本段末句後另選，不自動出兵。"],
"18-3":["閬中更鼓須核張飛去向、參軍末句完營務，才自選沿陸路赴夷陵山林。可暫緩與原路退。","先問斥候與劉備，再親自查右坡乾路；選陸遜、韓當、徐盛的原生林地戰。退敗回閬中保留查路；勝仍回山林。","真勝仍要另選右坡撤線，實走接應處點清傷員與隊列。按麥城原案掃名券：救援案只核原俘關平；俘牒案各核關羽與關平；軍報案保三名故將原訃。","名券、使者實際交付、醫營親收都核過才記本段救回；只有救援案真核關平後才有本人說話。最後參軍讀完整退報，不覆蓋原軍籍。","勝利不算收復荊州。不增固定獎、武將卡或改編隊；白帝需在本段退報末句後依下一節另選，不自動起行。"],
"18-4":["夷陵參軍需先讀完護送隊正式退報，才可由山林自選循退線赴白帝城・託孤；可暫緩，也可回夷陵。","先由醫官確認照護與病力，劉備另行口授未辦事項；照護記錄不等同正式遺命，也不替人物增寫死訊。","諸葛亮另領命，維持麥城、夷陵及其他舊報；再由尚書案前自選核封遺命，可暫待。","遺命核封與承統分開，尚書最後一句才真記劉禪承統。讀到半頁、重載或返回皆不提前登簿，已登不重辦。","吳蜀及南中線索只是邊報另案。白帝城內可沿原路往返，不發詔書道具或新戰、不改舊人物與陣容，不自動進第19章；下一節可在白帝另確認赴成都尚書臺。"],
'17-3':['江口荒渡三人已分冊、聯絡官末句閉案後，才可另選沿南岸乾路去麥城外・夜渡。可暫緩，仍可走回荒渡，不上船。','先問渡夫與聯絡官，再自選迎戰潘璋、丁奉。平地撤敗回荒渡，不寫命運；勝後回夜渡服查證。','聽軍吏說明後選一條；夜渡接應查關羽、周倉抵醫營與關平被拘；南驛查關羽、關平俘牒及周倉脫身；撤線分別核三份互證戰報。','每一人都要有該條路的個人證據；尚未結案時可改選或先返荒渡，未提交的散證丟棄。三人同場次核實，另外確認、聽完軍吏最後一句才登軍籍。','只記此劇情的三人結果與荊州失守；不改正式收藏、裝備或編隊、不自動走成都、不進第18章，不發額外獎。'],
'16-3':['定軍山戰後在中軍帳核雙路戰報、讀完糧官末句，再回山麓自選赴漢水。','先在蜀營問參軍，入中軍帳聽劉備交代；到營門接應歸隊，再回帳核屯糧，最後到營門看偃旗息鼓。','營門準備完成後接原有曹操、曹真、張郃戰鬥。撤退或敗北回定軍山麓，已查資訊保留；勝後回蜀營，不跨江。','戰後先到營門收隊，再回中軍帳讀撤兵軍報與漢中王推薦；推薦不等於受封。最後聽荊州使者來信。','讀完來信後可回營地另選赴襄樊；回訪不重領獎勵，已開始本段的舊檔沿原流程銜接。'],
'15-3':['雒城軍帳已收到巴郡與北口的兩次正式回報後，自行選赴成都城郊；不是送信或聽到會合地就自動出發。','先和劉璋與府吏談清民生，再各自核對民市、官倉。兩項都查，不能把市場當官糧。','平地戰只與拒停戰的劉循府外守軍交戰；撤退或敗回軍帳，保留查問。戰勝仍回城郊，不自動發官印或判劉璋生死。','先由府吏請庫簿與城民到場，再讓劉璋本人交印。人民見證和劉備末句「照舊開市，不加新賦」分開，後者講完才結章。','漢中是後續消息，不是立即傳送。交印完成後可自行入城整備；不額外發章節獎勵；不把劉璋交印當死亡。'],
'14-4':['在雒城山徑完成前哨查證、確認一條分支後，再自行確認赴雒城軍帳。可以稍後或原路回山徑。','先聽軍吏辨東巴郡、北葭萌，以及前哨原先結果；不讓龐統再次出場或更動命運。','劉備交代各送一封會合文書；若沿途有守將願降，先問百姓安置，再問守將本人去留。','東、北各自讀文書、選確認，再聽完各自傳令末句才算送出。次序自由，離開或重載後可續，不重送。兩封送出後仍要找軍吏聽完末句才結案。','兩路都只記已送、未回報。不發獎、不招募、不調編隊；不開巴郡、葭萌北口或成都。']
};
require('./install-city-guide-routes.cjs')(rounds);
function newState(n){assert.ok(rounds[n]);return {place:rounds[n].home,origin:null,flags:new Set()};}
function visible(n,s){const r=rounds[n];return r.nodes[s.place][2].filter(x=>!x[2]||(x[2]==='accKnown'?(s.flags.has('rescueAC')||s.flags.has('prisonAC')||s.flags.has('lossAC')):x[2]==='luResolved'?(s.flags.has('recoverLu')||s.flags.has('deadLu')):Array.isArray(x[2])?x[2].every(f=>s.flags.has(f)):s.flags.has(x[2])));}
function luAction(s,key){
 const l=s.flags; if(['changeLz','keepLz'].includes(key)&&(l.has('aliveLz')||l.has('leftLz')||l.has('rightLz')))return false;
 if(key==='doneLz'&&!(l.has('rescueLz')||l.has('deathLz')))return false;
 if(['rescueAC','prisonAC','lossAC'].includes(key)&&s.flags.has('closedAC'))return false;
 if(['guanYl','pingYl','lossYl','reportYl'].includes(key)){const f=s.flags, r=f.has('rescueAC'), c=f.has('prisonAC'), d=f.has('lossAC');if(key==='guanYl')return c;if(key==='pingYl')return r||c;if(key==='lossYl')return d;return r&&f.has('pingYl')||c&&f.has('guanYl')&&f.has('pingYl')||d&&f.has('lossYl');}
 const path=s.flags.has('riverMC')||s.flags.has('innMC')||s.flags.has('withdrawMC');
 if(['riverMC','innMC','withdrawMC'].includes(key)&&s.flags.has('endMC'))return false;
 if(['proofG','proofP','proofZ','endMC'].includes(key)&&!path)return false;
 const f=s.flags, resolved=f.has('recoverLu')||f.has('deadLu');
 if(key==='rescueLu')return !resolved&&!f.has('rescueLu');
 if(key==='pressLu')return !resolved&&!f.has('pressLu');
 return !(['recoverLu','witnessLu','musterLu','deadLu'].includes(key)&&resolved);
}
function perform(n,s,verb,key){
 const r=rounds[n], node=r.nodes[s.place];
 if(!s.origin && verb==='route' && visible(n,s).some(x=>x[1]===key)){if(n===10&&s.place==='cottage'&&key==='xinye'){if(s.flags.has('map'))s.flags.add('secondReturn');else if(s.flags.has('first'))s.flags.add('firstReturn');}if(n===17&&s.place==='maicheng'&&key==='wildFerry'&&!s.flags.has('endMC'))for(const f of ['riverMC','innMC','withdrawMC','proofG','proofP','proofZ'])s.flags.delete(f);if(n===19&&key==='accord19')s.flags.add('accordEntered19');if(n===19&&key==='stockade19'&&s.flags.has('accordEntered19'))key='accord19';s.place=key;return '抵達'+r.nodes[key][0]+'。';}
 if(verb==='rooms' && node[3]){if(s.origin) return '';s.origin=s.place;return '可以瀏覽共用室內；離開會回到入口來源。';}
 if(verb==='return' && s.origin){s.place=s.origin;s.origin=null;return '已回到'+r.nodes[s.place][0]+'。';}
 if(s.origin) return '';
 const gate=r.retry?.[s.place];
 if(verb==='retry'&&gate){const p=r.actions.find(a=>a[0]===s.place&&a[1]===gate[0]);if(p&&(n!==20||route20Can(s,p[1]))&&!s.flags.has(p[1])&&(!p[2]||(Array.isArray(p[2])?p[2].every(f=>s.flags.has(f)):s.flags.has(p[2])))){s.place=gate[1];return gate[2];}return '';}
 const winKey=n===18&&s.place==='yiling'?'winYl':n===17&&s.place==='maicheng'?'winMC':n===16&&s.place==='hanshui'?'winHS':n===16&&s.place==='dingjun'?'winDJ':n===15&&s.place==='chengduOuter'?'winCD':n===14&&s.place==='luocheng'?'luWin':n===13&&s.place==='changsha'?'changshaWin':'win';
 if(verb==='retry' && r.actions.some(x=>x[0]===s.place&&x[1]===winKey&&(Array.isArray(x[2])?x[2].every(f=>s.flags.has(f)):s.flags.has(x[2])))&&!s.flags.has(winKey)){if(n===18&&s.place==='yiling'){s.place='langzhong';return '模擬撤退，回閬中東征營，已核退線保留；沒有救回或結案。';}if(n===17&&s.place==='maicheng'){s.place='wildFerry';return '模擬撤退，回江口荒渡，沒有判人物結果。';}if(n===17&&s.place==='xiangfan'){s.place='hsBefore';return '模擬撤退，回漢水蜀營，兩份軍務保留，未判樊城或人員結果。';}if(n===16&&s.place==='hanshui'){s.place='dingjun';return '模擬撤退，回定軍山麓，已核前軍與屯糧保留，未結算。';}if(n===16&&s.place==='dingjun'){s.place='yangping';return '模擬撤退，回陽平谷口，兩翼軍令保留，未結勝場或生死。';}if(n===16&&s.place==='yangping'){s.place='cdAfter';return '模擬撤退，回成都城郊，守糧對話保留，未點末車或放行。';}if(n===15&&s.place==='chengduOuter'){s.place='eastHQ';return '模擬撤退，回雒城軍帳，保存兩路回報及民市／官倉查詢。';}if(n===15&&s.place==='baShore'){s.place='baCamp';return '模擬撤退，回巴郡江營，保留江岸問訊，不記勝利或招募。';}if(n===14&&s.place==='luocheng'){s.place='jiameng';return '模擬撤退，回葭萌關道，保留問訊；不記勝利或生死。';}if(n===14&&s.place==='jiameng'){s.place='fucheng';return '模擬撤退，回涪城會館，保留關道問訊與查車。';}if(n===13&&s.place==='changsha'){s.place='valley';return '模擬撤退，回荊南河谷，保留前段交涉。';}if(n===13&&s.place==='valley'){s.place='jiangling';return '模擬撤退，回江陵南渡，保留告示與守糧口查問。';}if(n===12&&s.place==='water'){s.place='chaisang';return '模擬撤退，回柴桑江營，保留上次問訊與部署。';}if(n===11&&s.place==='slope'){s.place='gate';return '模擬撤退，回樊城南門外，保留原找車準備。';}if(n===10&&s.place==='south'){s.place='xinye';return '模擬撤退，原路回新野鄉路，先前問訊保留。';}if(n===9&&s.place==='guGate'){s.place='guRoad';return '模擬撤退，回古城驛道，可保留已擂兩聲再來。';}if(n===8&&s.place==='xuOut'){s.place='eastRoad';return '模擬撤退，回徐州方向驛道，交涉及整備進度保留；未記勝利或分道。';}return '模擬撤退，原地可退回整備；未記勝利，也沒有開戰後出口。';}
 if(verb==='act'){const t=r.actions.find(x=>x[0]===s.place&&x[1]===key&&(!x[2]||(Array.isArray(x[2])?x[2].every(f=>s.flags.has(f)):s.flags.has(x[2])))&&!s.flags.has(x[1])&&luAction(s,x[1])&&(n!==20||route20Can(s,x[1])));if(t){if(key==='changeLz'||key==='keepLz')for(const f of ['changeLz','keepLz','aliveLz','medicalLz','leftLz','rightLz','rescueLz','deathLz','doneLz'])s.flags.delete(f);if(key==='rescueLu'||key==='pressLu')for(const f of ['rescueLu','pressLu','witnessLu','musterLu'])s.flags.delete(f);if(['riverMC','innMC','withdrawMC'].includes(key))for(const f of ['riverMC','innMC','withdrawMC','proofG','proofP','proofZ'])s.flags.delete(f);if(['rescueAC','prisonAC','lossAC'].includes(key))for(const f of ['rescueAC','prisonAC','lossAC','shangAC','liuAC','lookAC','ceremonyAC','closedAC'])s.flags.delete(f);s.flags.add(key);if(n===8&&key==='split'&&s.place==='xuOut')s.place='eastRoad';
 if(n===18&&key==='reportYl')return s.flags.has('rescueAC')?'關平當面持囚簿已入醫營，才有本人對話。':s.flags.has('prisonAC')?'關羽與關平分別由名券及醫營核收，仍不列作出戰。':'只撤回傷員，沿用三位已核訃報，不造俘券、不復生。';
 if(n===18&&key==='lookAC')return s.flags.has('rescueAC')?'關羽周倉生還、關平仍為俘。軍籍已核，不在此發起東征。':s.flags.has('prisonAC')?'關羽、關平兩人仍列俘名，周倉已回；不能寫成兩人死亡。':'三名已核陣亡各具姓名；軍令仍不可擅殺降兵。';
 if(n===17&&s.place==='maicheng'&&['proofG','proofP','proofZ','endMC'].includes(key)){
  const states=s.flags.has('riverMC')?['關羽已在醫帳休養','關平在吳營受拘','周倉已在醫帳休養']:s.flags.has('innMC')?['關羽的俘牒仍有效','關平的俘牒仍有效','周倉已隨使者脫身']:['關羽的陣亡軍報已互證','關平的陣亡軍報已互證','周倉的陣亡軍報已互證'];
  return key==='endMC'?states.join('；')+'。只在本次手冊試走登冊，未改正式軍籍。':states[['proofG','proofP','proofZ'].indexOf(key)]+'，其餘人物須分開查。';
 }
 return n===20?route20Set(s,key,t[4]):t[4];}}
 return '';
}
function selfTest(){
 const move=(n,s,k)=>assert.ok(perform(n,s,'route',k),k);
 const act=(n,s,k)=>assert.ok(perform(n,s,'act',k),k);
 let s=newState(5);assert.equal(perform(5,s,'route','wolf'),'');move(5,s,'beiping-客棧');move(5,s,'beiping');move(5,s,'beiping-役所');move(5,s,'beiping-編輯所');move(5,s,'beiping');assert.equal(s.place,'beiping');assert.equal(s.flags.size,0);
 move(5,s,'camp');assert.equal(perform(5,s,'route','wolf'),'');act(5,s,'letter');assert.equal(perform(5,s,'route','wolf'),'');act(5,s,'march');move(5,s,'wolf');act(5,s,'scout');assert.ok(perform(5,s,'retry'));assert.ok(!s.flags.has('win'));act(5,s,'win');assert.equal(perform(5,s,'act','roster'),'');act(5,s,'count');move(5,s,'camp');act(5,s,'roster');move(5,s,'beiping');move(5,s,'north');move(5,s,'pingyuan');move(5,s,'pingroad');act(5,s,'farewell');act(5,s,'done');assert.equal(perform(5,s,'act','done'),'');
 s=newState(6);move(6,s,'palace');assert.equal(perform(6,s,'act','seal'),'');move(6,s,'xuzhou');move(6,s,'gate');act(6,s,'alarm');act(6,s,'list');move(6,s,'ford');act(6,s,'boat');act(6,s,'win');act(6,s,'count');move(6,s,'gate');move(6,s,'xuzhou');move(6,s,'palace');assert.equal(perform(6,s,'act','seal'),'');act(6,s,'trust');assert.equal(perform(6,s,'act','seal'),'');act(6,s,'register');act(6,s,'seal');act(6,s,'done');assert.equal(perform(6,s,'act','seal'),'');
 s=newState(7);move(7,s,'east');move(7,s,'outskirts');assert.equal(perform(7,s,'route','water'),'');assert.equal(perform(7,s,'route','xiapi'),'');move(7,s,'east');move(7,s,'xiaopei');move(7,s,'inn');act(7,s,'lodging');act(7,s,'lantern');move(7,s,'xiaopei');move(7,s,'east');move(7,s,'outskirts');move(7,s,'water');act(7,s,'plan');act(7,s,'win');assert.equal(perform(7,s,'route','tower'),'');act(7,s,'count');move(7,s,'outskirts');move(7,s,'xiapi');assert.ok(perform(7,s,'rooms'));assert.ok(perform(7,s,'return'));assert.equal(s.place,'xiapi');move(7,s,'tower');act(7,s,'hearing');act(7,s,'done');move(7,s,'xiapi');assert.ok(s.flags.has('done'));
 s=newState(8);assert.equal(perform(8,s,'act','heard'),'');move(8,s,'xuduRoad');move(8,s,'xuchang');move(8,s,'office');move(8,s,'plum');assert.equal(perform(8,s,'act','routed'),'');act(8,s,'heard');move(8,s,'office');move(8,s,'plum');act(8,s,'routed');move(8,s,'xuduOut');assert.equal(perform(8,s,'act','checked'),'');assert.equal(perform(8,s,'route','eastRoad'),'');move(8,s,'house');act(8,s,'secret');move(8,s,'xuduOut');assert.equal(perform(8,s,'route','eastRoad'),'');act(8,s,'checked');move(8,s,'eastRoad');act(8,s,'warned');move(8,s,'xuOut');act(8,s,'parley');assert.ok(perform(8,s,'retry'));assert.equal(s.place,'eastRoad');move(8,s,'xuOut');assert.equal(perform(8,s,'act','split'),'');act(8,s,'win');move(8,s,'eastRoad');assert(!s.flags.has('split'));move(8,s,'xuOut');act(8,s,'split');assert.equal(s.place,'eastRoad');move(8,s,'xuduOut');move(8,s,'plum');move(8,s,'office');move(8,s,'xuchang');move(8,s,'xuduRoad');move(8,s,'xiapiOutside');
 s=newState(9);move(9,s,'guRoad');assert.equal(perform(9,s,'route','guGate'),'');act(9,s,'heard');move(9,s,'guGate');act(9,s,'warned');assert.equal(perform(9,s,'route','guInner'),'');act(9,s,'oldPact');act(9,s,'guanSeen');act(9,s,'drum1');act(9,s,'drum2');assert.ok(perform(9,s,'retry'));move(9,s,'guGate');act(9,s,'win');assert.equal(perform(9,s,'route','guInner'),'');act(9,s,'drum3');move(9,s,'guInner');act(9,s,'feiSeen');act(9,s,'reunion');act(9,s,'roster');move(9,s,'runan');assert.equal(perform(9,s,'act','zhao'),'');act(9,s,'roll');act(9,s,'zhao');act(9,s,'invite');assert.equal(perform(9,s,'route','xinye'),'');move(9,s,'guInner');move(9,s,'guGate');move(9,s,'guRoad');move(9,s,'fromXu');
 s=newState(10);assert.equal(perform(10,s,'act','shu'),'');move(10,s,'xinye');act(10,s,'bei');assert.equal(perform(10,s,'act','shu'),'');move(10,s,'runan');move(10,s,'xinye');act(10,s,'biao');act(10,s,'shu');assert.equal(perform(10,s,'act','shu'),'');move(10,s,'cottage');assert.equal(perform(10,s,'act','second'),'');act(10,s,'first');assert.equal(perform(10,s,'act','second'),'');move(10,s,'xinye');move(10,s,'cottage');act(10,s,'second');move(10,s,'xinye');move(10,s,'cottage');assert.equal(perform(10,s,'act','third'),'');act(10,s,'map');assert.equal(perform(10,s,'route','hall'),'');move(10,s,'xinye');move(10,s,'cottage');act(10,s,'third');move(10,s,'hall');act(10,s,'pledge');move(10,s,'cottage');move(10,s,'xinye');move(10,s,'south');assert.equal(perform(10,s,'route','rally'),'');act(10,s,'retreatRoute');act(10,s,'civilians');assert.ok(perform(10,s,'retry'));move(10,s,'south');act(10,s,'win');move(10,s,'xinye');assert(!s.flags.has('news'));move(10,s,'south');move(10,s,'rally');act(10,s,'news');move(10,s,'south');move(10,s,'xinye');move(10,s,'runan');
 s=newState(11);move(11,s,'gate');assert.equal(perform(11,s,'act','clue'),'');act(11,s,'flag');move(11,s,'rally');move(11,s,'gate');act(11,s,'roll');act(11,s,'clue');move(11,s,'slope');assert.equal(perform(11,s,'route','rear'),'');act(11,s,'zhao');act(11,s,'villager');act(11,s,'wheel');assert.equal(perform(11,s,'act','win'),'');act(11,s,'detour');assert.ok(perform(11,s,'retry'));move(11,s,'slope');act(11,s,'win');move(11,s,'rear');assert.equal(perform(11,s,'route','bridge'),'');act(11,s,'child');move(11,s,'bridge');assert.equal(perform(11,s,'act','offer'),'');act(11,s,'boards');act(11,s,'register');act(11,s,'offer');move(11,s,'rear');move(11,s,'slope');move(11,s,'gate');move(11,s,'rally');
 s=newState(12);move(12,s,'chaisang');assert.equal(perform(12,s,'act','boats'),'');act(12,s,'lu');move(12,s,'bridge');move(12,s,'chaisang');act(12,s,'zhou');act(12,s,'zhuge');act(12,s,'boats');move(12,s,'water');assert.equal(perform(12,s,'act','win'),'');act(12,s,'huang');act(12,s,'bank');assert.ok(perform(12,s,'retry'));move(12,s,'water');act(12,s,'win');move(12,s,'chaisang');assert(!s.flags.has('tally'));move(12,s,'water');assert.equal(perform(12,s,'act','luReport'),'');act(12,s,'tally');act(12,s,'luReport');move(12,s,'huarong');assert.equal(perform(12,s,'act','safe'),'');act(12,s,'scout');act(12,s,'helmet');act(12,s,'cart');act(12,s,'safe');move(12,s,'water');assert(!s.flags.has('roadReport'));move(12,s,'huarong');act(12,s,'roadReport');move(12,s,'water');move(12,s,'chaisang');move(12,s,'bridge');
 s=newState(13);move(13,s,'jiangling');assert.equal(perform(13,s,'act','roll'),'');act(13,s,'shore');act(13,s,'lu');act(13,s,'bei');act(13,s,'clerk');act(13,s,'changsha');act(13,s,'wuling');move(13,s,'road');assert(!s.flags.has('roll'));move(13,s,'jiangling');assert.equal(perform(13,s,'act','envoys'),'');act(13,s,'lingling');act(13,s,'guiyang');act(13,s,'envoys');assert.equal(perform(13,s,'route','valley'),'');act(13,s,'roll');move(13,s,'valley');act(13,s,'clerkValley');act(13,s,'beiValley');act(13,s,'notice');act(13,s,'guard');assert.ok(perform(13,s,'retry'));move(13,s,'valley');act(13,s,'win');act(13,s,'ferry');assert.equal(perform(13,s,'act','finishValley'),'');move(13,s,'jiangling');move(13,s,'valley');act(13,s,'grain');act(13,s,'finishValley');move(13,s,'changsha');assert.equal(perform(13,s,'act','huangAgree'),'');act(13,s,'huangParley');act(13,s,'envoyCS');act(13,s,'grainCart');assert.ok(perform(13,s,'retry'));move(13,s,'changsha');act(13,s,'changshaWin');act(13,s,'weiAgree');assert.equal(perform(13,s,'route','guiyang'),'');move(13,s,'valley');move(13,s,'changsha');act(13,s,'huangAgree');move(13,s,'guiyang');assert.equal(perform(13,s,'act','guiReport'),'');act(13,s,'zhao');act(13,s,'mission');move(13,s,'changsha');assert(!s.flags.has('guiReport'));move(13,s,'guiyang');act(13,s,'guiReport');move(13,s,'envoyPavilion');act(13,s,'ships');assert.equal(perform(13,s,'act','sealEnvoy'),'');act(13,s,'sunWord');act(13,s,'liuWord');act(13,s,'luTerms');move(13,s,'guiyang');assert(!s.flags.has('sealEnvoy'));move(13,s,'envoyPavilion');act(13,s,'sealEnvoy');assert(!s.flags.has('recordEnvoy'));act(13,s,'recordEnvoy');move(13,s,'guiyang');move(13,s,'changsha');move(13,s,'valley');move(13,s,'jiangling');move(13,s,'road');
 s=newState(14);move(14,s,'fucheng');assert.equal(perform(14,s,'act','military'),'');act(14,s,'zhang');act(14,s,'zheng');move(14,s,'jiangkou');move(14,s,'fucheng');act(14,s,'tong');act(14,s,'military');move(14,s,'jiameng');assert.equal(perform(14,s,'act','win'),'');act(14,s,'passGuard');act(14,s,'fa');act(14,s,'cartPass');assert.ok(perform(14,s,'retry'));move(14,s,'jiameng');act(14,s,'win');assert.equal(perform(14,s,'act','cross'),'');act(14,s,'folk');move(14,s,'fucheng');move(14,s,'jiameng');move(14,s,'jiamengInner');move(14,s,'jiamengOffice');act(14,s,'cross');act(14,s,'passDone');move(14,s,'jiamengInner');move(14,s,'jiameng');move(14,s,'luocheng');act(14,s,'scoutLu');act(14,s,'tongLu');assert.ok(perform(14,s,'retry'));move(14,s,'luocheng');act(14,s,'luWin');assert.equal(perform(14,s,'act','pressLu'),'');act(14,s,'medicLu');act(14,s,'pressLu');assert.equal(perform(14,s,'act','deadLu'),'');act(14,s,'witnessLu');act(14,s,'musterLu');let saved={...s,flags:new Set(s.flags)};act(14,s,'rescueLu');assert.equal(perform(14,s,'act','deadLu'),'');act(14,s,'recoverLu');assert.equal(perform(14,s,'act','pressLu'),'');act(14,saved,'deadLu');assert.equal(perform(14,saved,'act','rescueLu'),'');for(const q of [s,saved]){move(14,q,'luochengHQ');assert.equal(perform(14,q,'act','readE'),'');act(14,q,'clerkHQ');act(14,q,'liuHQ');act(14,q,'readE');assert.equal(perform(14,q,'act','closedHQ'),'');act(14,q,'sentE');move(14,q,'luocheng');move(14,q,'luochengHQ');assert.equal(perform(14,q,'act','sentE'),'');act(14,q,'readN');act(14,q,'sentN');act(14,q,'closedHQ');move(14,q,'luocheng');}move(14,s,'jiameng');move(14,s,'fucheng');move(14,s,'jiangkou');
 s=newState(15);move(15,s,'baCamp');assert.equal(perform(15,s,'act','reportYan'),'');move(15,s,'baShore');act(15,s,'scoutYan');act(15,s,'speakYan');act(15,s,'checkYan');assert.ok(perform(15,s,'retry'));move(15,s,'baShore');act(15,s,'win');assert.equal(perform(15,s,'act','pledgeYan'),'');act(15,s,'untieYan');act(15,s,'protectYan');act(15,s,'pledgeYan');move(15,s,'baCamp');act(15,s,'reportYan');move(15,s,'eastHQ');s=newState(15);assert.equal(perform(15,s,'act','reportMa'),'');move(15,s,'maNorth');act(15,s,'guardMa');act(15,s,'talkMa');assert.equal(perform(15,s,'act','pledgeMa'),'');act(15,s,'signMa');act(15,s,'horseMa');act(15,s,'pledgeMa');move(15,s,'eastHQ');act(15,s,'reportMa');assert(!s.flags.has('reportYan'));assert.equal(perform(15,s,'route','chengduOuter'),'');move(15,s,'baCamp');move(15,s,'baShore');for(const f of ['scoutYan','speakYan','checkYan','win','untieYan','protectYan','pledgeYan'])act(15,s,f);move(15,s,'baCamp');act(15,s,'reportYan');move(15,s,'eastHQ');move(15,s,'chengduOuter');act(15,s,'zhangCD');act(15,s,'clerkCD');act(15,s,'marketCD');assert.equal(perform(15,s,'act','winCD'),'');act(15,s,'granaryCD');assert.ok(perform(15,s,'retry'));move(15,s,'chengduOuter');act(15,s,'winCD');assert.equal(perform(15,s,'act','sealCD'),'');act(15,s,'witnessCD');act(15,s,'sealCD');act(15,s,'closedCD');move(15,s,'eastHQ');s=newState(16);move(16,s,'yangping');assert.equal(perform(16,s,'act','win'),'');act(16,s,'grainYP');act(16,s,'scoutYP');assert.ok(perform(16,s,'retry'));move(16,s,'yangping');act(16,s,'win');assert.equal(perform(16,s,'act','closedYP'),'');act(16,s,'lastYP');act(16,s,'lampYP');move(16,s,'yangpingInner');move(16,s,'yangpingOffice');act(16,s,'closedYP');move(16,s,'yangpingInner');move(16,s,'yangping');move(16,s,'dingjun');act(16,s,'flagDJ');act(16,s,'faDJ');act(16,s,'rightDJ');assert.equal(perform(16,s,'act','winDJ'),'');act(16,s,'leftDJ');assert.ok(perform(16,s,'retry'));move(16,s,'dingjun');act(16,s,'winDJ');act(16,s,'riderLeft');assert.equal(perform(16,s,'act','recordDJ'),'');act(16,s,'riderRight');act(16,s,'recordDJ');act(16,s,'closedDJ');move(16,s,'hanshui');act(16,s,'askHS');act(16,s,'liuHS');act(16,s,'grainHS');assert.equal(perform(16,s,'act','winHS'),'');act(16,s,'frontHS');assert.ok(perform(16,s,'retry'));move(16,s,'hanshui');act(16,s,'winHS');assert.equal(perform(16,s,'act','closeHS'),'');act(16,s,'reportHS');act(16,s,'closeHS');move(16,s,'dingjun');move(16,s,'yangping');move(16,s,'cdAfter');s=newState(17);move(17,s,'xiangfan');act(17,s,'scoutXF');act(17,s,'ordersXF');act(17,s,'ferryXF');assert.equal(perform(17,s,'act','win'),'');act(17,s,'cityXF');assert.ok(perform(17,s,'retry'));move(17,s,'xiangfan');act(17,s,'win');assert.equal(perform(17,s,'act','doneXF'),'');act(17,s,'routeXF');act(17,s,'doneXF');move(17,s,'wildFerry');act(17,s,'ferryMan');act(17,s,'agentFerry');act(17,s,'watchZ');assert.equal(perform(17,s,'act','closeFerry'),'');move(17,s,'xiangfan');move(17,s,'wildFerry');act(17,s,'watchP');act(17,s,'watchG');act(17,s,'closeFerry');move(17,s,'maicheng');act(17,s,'boatMC');act(17,s,'agentMC');assert.ok(perform(17,s,'retry'));move(17,s,'maicheng');act(17,s,'winMC');act(17,s,'briefMC');assert.equal(perform(17,s,'act','proofG'),'');act(17,s,'riverMC');act(17,s,'proofG');act(17,s,'innMC');assert(!s.flags.has('proofG'));act(17,s,'proofG');act(17,s,'proofP');assert.equal(perform(17,s,'act','endMC'),'');act(17,s,'proofZ');act(17,s,'endMC');assert.equal(perform(17,s,'act','withdrawMC'),'');move(17,s,'wildFerry');move(17,s,'xiangfan');move(17,s,'hsBefore');s=newState(18);assert.equal(perform(18,s,'route','altar'),'');act(18,s,'rescueAC');move(18,s,'altar');assert.equal(perform(18,s,'act','closedAC'),'');act(18,s,'shangAC');act(18,s,'lookAC');assert.equal(perform(18,s,'act','ceremonyAC'),'');act(18,s,'liuAC');act(18,s,'ceremonyAC');act(18,s,'closedAC');move(18,s,'fordBefore');
 if(formalIds.has('18-2')){
  move(18,s,'altar');move(18,s,'langzhong');assert.equal(perform(18,s,'act','doneLz'),'');act(18,s,'guardLz');act(18,s,'staffLz');act(18,s,'keepLz');act(18,s,'changeLz');
  const left={...s,flags:new Set(s.flags)};act(18,s,'aliveLz');assert.equal(perform(18,s,'act','keepLz'),'');assert.equal(perform(18,s,'act','rescueLz'),'');act(18,s,'medicalLz');act(18,s,'rescueLz');act(18,s,'doneLz');
  act(18,left,'keepLz');act(18,left,'rightLz');assert.equal(perform(18,left,'act','deathLz'),'');move(18,left,'altar');move(18,left,'langzhong');act(18,left,'leftLz');act(18,left,'deathLz');act(18,left,'doneLz');
 }
 if(formalIds.has('18-3')){
  for(const branch of ['rescueAC','prisonAC','lossAC']){
   const q=newState(18);act(18,q,branch);move(18,q,'altar');for(const k of ['shangAC','liuAC','lookAC','ceremonyAC','closedAC'])act(18,q,k);
   move(18,q,'langzhong');for(const k of ['guardLz','staffLz','changeLz','aliveLz','medicalLz','rescueLz','doneLz'])act(18,q,k);
   move(18,q,'yiling');for(const k of ['scoutYl','liuYl','trailYl'])act(18,q,k);assert.ok(perform(18,q,'retry'));assert.equal(q.place,'langzhong');move(18,q,'yiling');
   act(18,q,'winYl');assert.equal(perform(18,q,'act','reportYl'),'');act(18,q,'walkYl');act(18,q,'countYl');assert.equal(perform(18,q,'act','reportYl'),'');
   if(branch==='lossAC'){assert.equal(perform(18,q,'act','pingYl'),'');act(18,q,'lossYl');}else{if(branch==='prisonAC'){act(18,q,'guanYl');assert.equal(perform(18,q,'act','reportYl'),'');}act(18,q,'pingYl');}
   act(18,q,'reportYl');act(18,q,'endYl');
  }
 }
 if(formalIds.has('18-4')){
  const q=newState(18);act(18,q,'lossAC');move(18,q,'altar');for(const k of ['shangAC','liuAC','lookAC','ceremonyAC','closedAC'])act(18,q,k);
  move(18,q,'langzhong');for(const k of ['guardLz','staffLz','changeLz','aliveLz','medicalLz','rescueLz','doneLz'])act(18,q,k);
  move(18,q,'yiling');assert.equal(perform(18,q,'route','baidi'),'');for(const k of ['scoutYl','liuYl','trailYl','winYl','walkYl','countYl','lossYl','reportYl','endYl'])act(18,q,k);
  move(18,q,'baidi');assert.equal(perform(18,q,'act','doneBd'),'');act(18,q,'careBd');act(18,q,'mandateBd');act(18,q,'acceptBd');move(18,q,'yiling');move(18,q,'baidi');assert.equal(perform(18,q,'act','doneBd'),'');act(18,q,'sealBd');act(18,q,'doneBd');
 }
}
selfTest();
const chapterSummaries={"5-1":"在陳留自主北行，經北平城與城門到軍營領名冊、問清白狼坡方向後可接續 5-2。","5-2":"與趙雲確認護送隊伍，擊退追兵後清點末車，再回北平軍營覆命。","5-3":"回平原安置百姓，與公孫瓚、趙雲話別，從驛卒得知徐州的難民消息。","6-1":"從徐州內城到北門問訊，聽陶謙交代、向糜竺領冊，安排泗水撤民。","6-2":"把名冊交給船家、安置百姓並擊退先鋒；清點最後一船後原路回城。","6-3":"回城主府聽陶謙託付，由劉備登記未返者，再見證交印、聽取小沛來報。","7-1":"先在小沛館舍聽求宿與徐州易主，接轅門射戟解圍；回城後另聽陳登的下邳水門消息。","7-2":"在下邳水門確認撤離路線、主動迎戰；戰後回同一水門核對船、人、傷者，再由城外入城。","7-3":"從下邳城到白門樓見證處置，再找糜竺確認徐州交接，留下許都後續線索。","8-1":"從下邳城外自行赴許都；經許昌城內、官署門前入青梅庭，聽完問答再問內侍東廊。","8-2":"許都外驛私下聽信，再向驛卒驗原有文書；主動出關後另問徐州封城消息。","8-3":"在徐州外驛向車冑交涉、迎敵，勝後走集結岔路才正式撤出；失散不判身故。","9-1":"從徐州方向驛道自選赴古城，聽驛卒線索再到西門外找守卒；不入城。","9-2":"門外核舊約、前兩鼓與蔡陽戰；勝後第三鼓、手動進門相認與登簿。","9-3":"古城點名後自選赴營，清點、趙雲答允、最後聽新野邀約。","10-1":"汝南應邀，自選赴新野鄉路，分別聽劉表、劉備，再找穀倉外徐庶辨車印。","10-2":"自行赴隆中，前兩訪各須返回鄉路再來；三訪到草堂見本人，聽完承諾才完成。","10-3":"先完成博望伏火迎敵、城內覆命與新野核戶撤車，再接南道曹仁、李典戰與護送；勝利、撤民與覆命分開。","11-1":"從收隊處自選赴樊城，先察易旗、再分行留名冊，最後向軍士查到缺車落點線索。","11-2":"坡下辨車痕、趙雲出戰迎曹純張郃，再送孩子至後隊交接；不提前認定糜夫人下落。","11-3":"坡下後隊交接完再赴橋頭，先問軍士、核名冊，再聽江夏口信；不開渡江。","12-1":"從橋頭依約赴柴桑江營，四次議事到確認接應舟；不提前上船或進水寨。","12-2":"柴桑沿岸赴水寨，聽黃蓋與周瑜後單戰，勝後清點接應舟再向魯肅覆命。","12-3":"聽完魯肅回報再從水寨沿陸路赴華容，問前哨、查遺盔與民車，留路後回報結章。","13-1":"華容結章後自選往江陵南渡；四郡分讀並登記，不開渡船，也不確認婚盟。","13-2":"另赴荊南河谷，交告示再一戰，勝後確認武陵開渡與零陵還糧才覆命。","13-3":"赴長沙城外，先談私糧再一戰；兩將戰後各自答允、只開候補。","13-4":"抵桂陽郡署，談欠糧、不加徵，請郡吏分冊交印；私親不在此議定。","13-5":"受邀赴京口甘露寺，客堂相看與本人應允後原路回亭，再核條、封信與另冊。","14-1":"赴涪城會館逐人議北門、渡簿和軍糧，最後只收戍書，不收成都印。","14-2":"葭萌關道先查援糧，岩地一戰後問糧民、分流空滿車與收尾。","14-3":"援糧分流後另赴雒城山徑；迎敵後查證，可確認龐統生還休養或在雙證和末句後確認陣亡。","14-4":"雒城軍帳分送北路葭萌、東路巴郡兩份文書；送信不是收到回報。","15-1":"從江營赴巴郡江岸，戰後解繩，安置守軍並聽嚴顏本人表意，再回營另記東路。","15-2":"葭萌北口本人署名、軍馬另冊，自願北守後回軍帳覆核北路。 ","15-3":"兩路交報才赴城郊；分官倉民市，勝後由劉璋公開交印，劉備維持開市不加賦。","16-1":"成都交印後赴陽平，真戰守糧後仍須末車、梁燈及參軍覆命。","16-2":"登望臺、入帳議計與兩翼收令，再待旗出擊；勝後回帳核雙路戰報。","16-3":"入帳議守營、接應歸隊，再到營門偃旗息鼓；戰後回帳核軍報與荊州來信。","17-1":"襄樊外圍分核兩信、水地守戰、再次核南面回路才由驛卒正式回報。","17-2":"江口荒渡分查關羽、關平、周倉，三冊仍待查，由聯絡官最後收。 ","17-3":"麥城外夜渡各有原案查證，勝後仍須選一路、三人分錄，最後軍吏才完成。","18-1":"麥城軍籍核畢，自選赴成都郊壇奉漢祚。行禮與東征分開。","18-2":"閬中白甲與兩位督工另核，戰報不是普通倒下。","18-3":"夷陵須處置撤路，先前人員軍籍各辦。","18-4":"白帝夜燈傳封遺命、後續承統與兩路口信。"};
chapterSummaries["18-2"]="成都郊壇尚書末句登禮後，自選赴閬中。轉帳與醫官簽護，或兩處值更分證；參軍先核張飛，再點兵結案。無夷陵入口。";
chapterSummaries["18-3"]="閬中營務完成才赴夷陵。森林戰只打通撤線；實走右坡、點後隊，按麥城各案核原俘或訃報，最後參軍才登記。";
chapterSummaries["18-4"]="護送隊的夷陵退報正式入冊後，自選赴白帝。醫官、劉備口授與諸葛領命分寫；另核封遺命，尚書末句才正式記承統。";
for(const [k,v] of Object.entries(guide19Known))chapterSummaries[k]=v.summary;
for(const [k,v] of Object.entries(guide20Known))chapterSummaries[k]=v.summary;
const chapterList=n=>'<ul class="story-cardlist">'+scope.SWALLOW_SHU_CHAPTERS.find(x=>x.chapter===n).stages.map(s=>'<li><strong>'+a(d(s.id),s.id+' '+s.title)+'</strong><br>'+html(chapterSummaries[s.id])+'</li>').join('')+'</ul>';
const links=n=>scope.SWALLOW_SHU_CHAPTERS.find(x=>x.chapter===n).stages.map(s=>a(d(s.id),s.id+' '+s.title)).join('　');
function ui(n){
 if(n===16)return '<section id="world-route"><h2>漢中爭鋒・連續重測</h2><p>陽平守糧、關內覆命、定軍山觀旗與漢水守營使用目前劇情的同一套條件，可往返、暫收對話、模擬撤退並重試。</p><p><a href="漢中經典互動模擬.html">從16-1陽平開始</a> · <a href="漢中經典互動模擬.html?episode=dingjun">16-2定軍山</a> · <a href="漢中經典互動模擬.html?episode=hanshui">16-3漢水</a></p></section>';
 const roadPins=true?'<style>.shu-route .xudu-map{position:relative;width:min(100%,350px)}.shu-route .xudu-map button{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%);font-size:.84rem;background:#fff3d6;box-shadow:0 1px 3px #3b332680;white-space:nowrap}</style>':'';
 const roadMarkup=true?['<div class="xudu-map" data-route="map">','</div>']:['',''];
 const css='<style>.shu-route{padding:1rem;border:1px solid #a7ac94;background:#fbfaf1;border-radius:10px}.shu-route .choices{display:flex;gap:.6rem;flex-wrap:wrap}.shu-route button{font:inherit;color:#23483d;background:#f0efdf;padding:.6rem .75rem;min-height:44px;border:1px solid #788c75;border-radius:5px;cursor:pointer}.shu-route button:focus-visible{outline:3px solid #245f66}.shu-route .task{background:#dde9e0}.shu-route img{width:100%;max-width:350px;height:auto;display:block;border-radius:6px}.shu-route img[hidden]{display:none}.shu-route [role=status]{min-height:1.3em}</style>';
 const js='(()=>{const rounds='+JSON.stringify({[n]:rounds[n]})+';const xuzhouPins='+JSON.stringify(require('./xuzhou-atlas-markers.cjs').journeyPins[n]||{})+';'+[newState,visible,luAction,route20Can,route20Set,perform].join('\n')+'\n'+
 'const assert={ok(){}};const n='+n+',r=rounds[n],host=document.querySelector(".shu-route");let s=newState(n),msg="";const by=k=>host.querySelector("[data-route="+k+"]");'+
 'function button(label,verb,key'+(true?',area="choices"':'')+'){const b=document.createElement("button");b.type="button";b.textContent=(verb==="route"||verb==="return")?SceneSign.label(label):SceneSign.text(label);if(verb==="act")b.classList.add("task");b.addEventListener("click",()=>{if(verb==="reset"){s=newState(n);msg="已重新開始此章候選路線。";}else msg=perform(n,s,verb,key);render();by("where").focus();});'+(true?'by(area).append(b);return b;':'by("choices").append(b);')+'}'+
 'function render(){const node=r.nodes[s.place];by("where").textContent=s.origin?"共用室內設施":SceneSign.text(node[0]);by("kind").textContent=s.origin?"僅測試設施分流與返回；不交易、不收費。":node[1];by("status").textContent=SceneSign.text(msg);by("choices").replaceChildren();const art=by("image");if(!s.origin&&node[4]){art.src=node[4];art.alt=node[0]+(s.place==="outskirts"||(s.place==="water"&&node[4].endsWith("/xiapi.webp"))?"・城外水岸圖（非水閘）":s.place==="water"?"・水門專用底圖":"・攻略場景底圖");art.hidden=false;by("caption").textContent=art.alt;}else{art.hidden=true;art.removeAttribute("src");by("caption").textContent="";}'+
 'const map=by("map");for(const pin of map.querySelectorAll("button"))pin.remove();if(!s.origin){for(const [label,target,x,y] of (node[5]||[])){if(!visible(n,s).some(e=>e[1]===target))continue;const pin=button(label,"route",target,"map");SceneSign.apply(pin,label,x,y);pin.style.setProperty("--x",pin.style.left);pin.style.setProperty("--y",pin.style.top);}for(const [label,verb,key,x,y]of(xuzhouPins[s.place]||[])){const allowed=verb==="route"?visible(n,s).some(e=>e[1]===key):r.actions.some(t=>t[0]===s.place&&t[1]===key&&!s.flags.has(key)&&(!t[2]||(Array.isArray(t[2])?t[2].every(f=>s.flags.has(f)):s.flags.has(t[2]))));if(!allowed)continue;const pin=button(label,verb,key,"map");SceneSign.apply(pin,label,x,y);pin.style.setProperty("--x",pin.style.left);pin.style.setProperty("--y",pin.style.top);}}'+
 'if(s.origin){by("kind").textContent="役所與主官場所分開；另保留客棧、驛站、道具／武器／防具鋪與編輯所。此處只驗返回來源城。";button("離開設施，回"+node[0],"return");return;}'+
 'for(const e of visible(n,s))button(e[0],"route",e[1]);if(node[3])button("查看共用室內設施","rooms");for(const t of r.actions.filter(x=>x[0]===s.place&&(!x[2]||(Array.isArray(x[2])?x[2].every(f=>s.flags.has(f)):s.flags.has(x[2])))&&!s.flags.has(x[1])&&luAction(s,x[1])&&(n!==20||route20Can(s,x[1])))){button(t[3],"act",t[1]);if(r.retry?.[s.place]?.[0]===t[1]||t[1]==="win"||t[1]==="changshaWin"||t[1]==="luWin"||t[1]==="winCD"||t[1]==="winDJ"||t[1]==="winHS"||t[1]==="winMC"||t[1]==="winYl")button("模擬撤退，不結算","retry");}button("重置此章候選","reset");}render();})();';
 return css+roadPins+'<section class="shu-route" id="world-route"><h2>城鎮與任務轉點｜路線驗證</h2><p><strong>手冊候選，非正式遊戲。</strong>只測試此章的地點、任務入口、戰後回址及覆命。每章可獨立驗證，重新整理清空；不讀寫玩家存檔。「模擬取勝」不是實際戰鬥，跨城換區按鈕不是已定案的驛站或相鄰道路。</p><p>'+html(rounds[n].loc)+'</p><p>'+html(({5:"本段從收到虎牢營地邀約後的北平開始。",6:"本段從已在平原驛道收到徐州線索後開始。",7:"本段從徐州城主府已得知小沛求宿後開始。",8:"本段從已完成白門樓交接的下邳城外開始。試走可從許都一路到徐州外驛；封城不開，勝利和撤離分開。",9:"本段從已正式撤離徐州外驛後的驛道開始；再接西門外三鼓、蔡陽及進門相認；再可到汝南營地聽邀約；赴新野另列第 10 章。",10:"本段從汝南已聽完邀約開始，試走新野安民、隆中三訪與南道撤民；戰鬥僅模擬結果，勝後仍需選南側出口和收隊。",11:"此試走以已在南道外收隊處聽完口信為起點，驗樊城門外、坡下後隊與橋頭點名；江夏只記口信。",12:"從已在橋頭聽到江夏口信起，試走柴桑軍議、赤壁水寨岸援、模擬戰與清點，最後到華容察看泥路並留出退路。" ,19:'本章自白帝承統後開始，各場景試走不會連到正式遊戲。' })[n]||'')+'</p><h3 data-route="where" tabindex="-1"></h3><p data-route="kind"></p>'+roadMarkup[0]+'<img data-route="image" width="1024" height="1536" alt="" hidden>'+roadMarkup[1]+'<p data-route="caption"></p><div class="choices" data-route="choices"></div><p data-route="status" role="status"></p></section><script>'+js+'</script>';
}
let pages=read(detail),outline=read(plan),articles='';
for(const n of [5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]){
 const r=rounds[n], chapter=scope.SWALLOW_SHU_CHAPTERS.find(x=>x.chapter===n), sibling=links(n);
 let page=read(ch(n));page=replace(page,/<section id="stage-/ ,()=>ui(n)+'<section id="stage-');
 for(const s of chapter.stages){
  const content=steps[s.id],formal=formalIds.has(s.id);assert.equal(content.length,5);
  const header=['前置與抵達','現地問訊與操作','任務觸發與分支','返回與覆命','解鎖邊界'];
  const stage18Facts={"18-2":"閬中東征營獨立底圖，可回成都郊壇；首份現場證據入記前可暫緩或改辦，不以選項或戰鬥決定張飛去向。","18-3":"夷陵山林有獨立底圖與右坡；勝後仍須實走撤線、清點後隊並依原俘冊查證。","18-4":"白帝託孤室內有獨立底圖，可以原路回夷陵；照護、口授、領命、核封與承統分記，白帝城內已有獨立入口與設施，託孤室內與城內可往返。"};
  const stage19Fact=formal&&guide19Stages[s.id]?.fact;
  const facts=[['已有','保留 '+s.place+' 原候選的事件插圖與對白；「城鎮與任務轉點」已可測這一章的路線條件。'],['素材與接入狀態',n===20?(formal?guide20Stages[s.id]?.fact:'保留原事件畫與規劃，正式入口未開放。'):n===19?(stage19Fact||'保留原事件插畫及規劃，正式入口未開放。'):n===18?(formal?(stage18Facts[s.id]||'成都郊壇有專用底圖，原路回麥城外，典禮跟東征各案處理。'):'保存原事件插圖；正式尚未開放。'):n===17?(s.id==='17-3'&&formal?'麥城外有獨立夜渡底圖，三線只查證，不自動登船或進下一章。':s.id==='17-2'&&formal?'江口荒渡有獨立底圖，三冊可個別查，原路回襄樊、不過河。':formal?'襄樊外圍獨立底圖，可自選原路回漢水；戰前兩書與勝後回路分開。':'保持原荊州和麥城事件插畫；本節正式未開。'):n===16?(s.id==='16-3'&&formal?'漢水蜀營、中軍帳與營門可往返；偃旗息鼓後原生接戰，勝後回帳，不渡水追兵。':s.id==='16-2'&&formal?'定軍山麓、望臺與中軍帳可往返；待旗出擊與原生戰鬥分開，兩路戰報在帳內核實。':formal?'陽平谷口有獨立底圖，原路可回成都城郊；車隊點名、梁燈及末句分開。':'原漢中事件圖保留，正式入口尚未開放。'):n===15?(s.id==='15-3'&&formal?'獨立成都城郊，民市與官倉可分開查看，劉璋交印與劉備收尾分開，交印完成後另可進成都城內。':s.id==='15-2'&&formal?'葭萌北口有獨立場景，沿原路回軍帳；不需先跑東路。':formal?'巴郡江營、江岸是兩幅底圖，原事件插圖另保留；水地退敗回營，勝後還要分開勸降與回報。':'原插圖保留，未接其正式場景。'):n===14?(s.id==='14-4'&&formal?'軍帳獨立底圖有兩份文書，北與東能分開送；原路退回山徑。':s.id==='14-3'&&formal?'雒城山徑有獨立底圖，戰後分支按各自證據結案，山道可回葭萌。':s.id==='14-2'&&formal?'葭萌關道有獨立底圖，戰前問訊與戰後分流分開、可回涪城。':formal?'涪城會館獨立底圖，用前門原路回迎使亭。':'原事件圖保留，不代表已開正式路線。'):n===13?(s.id==='13-5'&&formal?'江口迎使亭、京口城內、甘露寺前庭及客堂可連續往返；京口設施可用，相見與回亭封信分開。':s.id==='13-4'&&formal?'桂陽郡署有獨立底圖，交印可暫緩、原路回長沙。':s.id==='13-3'&&formal?'長沙城外有獨立閉門、談判和外倉場景；兩人答允分開，在隊配置不改。':s.id==='13-2'&&formal?'荊南河谷有獨立底圖，右側還糧、左岸核渡冊，可先回江陵。':formal?'江陵南渡有獨立圖、兩位議事人、書吏及四封回函，可原路回華容。':'保留原圖及原規劃，尚未接正式場景。'):n===12?(s.id==='12-3'&&formal?'華容道與民車流程保留，另有華容軍議帳、山口及兩張義釋事件圖；可返水寨、回帳或探望歇腳棚。':s.id==='12-2'&&formal?'赤壁水寨有獨立岸上底圖，勝利、清點與魯肅回報分開，可返柴桑。':formal?'柴桑江營使用獨立底圖，碼頭只確認接應舟，可原路回橋頭。':'原事件插畫保留，正式路線未開放。'):n===11?(s.id==='11-3'&&formal?'長坂橋頭近岸有獨立底圖；只能查看木板、點名及聽口信，可返回坡下後隊。':s.id==='11-2'&&formal?'長坂坡下與後隊接應處各有專用底圖；勝利及接應分開，長坂橋頭須在後隊完成交接後自行前往。':formal?'樊城南門外有獨立底圖，河岸是同一場景的集合方向；沒有另開渡口或城內。':'保留原長坂事件插圖，正式路線尚未開放。'):n===10?(s.id==='10-3'&&formal?'新野南道及南道外收隊處各有底圖；從哪一條出口走，會決定是否完成護送。':s.id==='10-2'&&formal?'隆中茅廬外與草堂各有底圖；每次重新拜訪要真的回到原鄉路。':formal?'新野鄉路有獨立底圖，須從汝南自行前往；可原路返回。':'保留原事件插畫與對話，正式路線尚未開放。'):n===6?'正式遊戲沿用徐州內城、獨立北門、泗水渡口與原城主府；第 6 章攻略仍可獨立試走。':n===9?(guchengChapterLive?'古城驛道、西門內外、汝南營地各有對應場景。營地可原路回古城，赴新野另列 10-1。':guchengGateLive?'古城驛道、西門外、西門內各有專圖。只有 9-2 勝後第三鼓才開門，汝南尚未開放。':'古城驛道及西門外各有專圖。9-1 不開城門；9-2 三鼓與汝南規劃保留。'):n===8?'許昌城內與青梅庭使用各自的專用底圖，官署門前沿用原官署圖。'+(xuduChapterLive?'許都外驛、徐州方向驛道與獨立徐州外驛皆已接；徐州城門仍封閉。':xuduOutLive?'許都外驛和驗文已接入，但徐州外驛仍待後續。':'只正式開放 8-1 的庭院與線索。')+'':n===5?'北平城、北平軍營、白狼坡、平原城與平原驛道皆已有可走的正式場景；手冊路線驗證依然獨立。':xiapiChapterLive?'小沛、下邳城外、水門、城內與白門樓皆可走；白門樓用城內側門樓及前庭原圖。圖鑑可看底圖，手冊試走另存。':xiapiLive?'小沛城與館舍可走；下邳交界、城外及專用水門皆已接入。清點後可入下邳城；白門樓只留在手冊規劃與獨立模擬。':xiaopeiLive?'7-1 已接入正式遊戲，沿用小沛城圖及共用館舍；下邳交界圖只供查看方向。水門戰、下邳城內與白門樓仍是攻略規劃，不是 7-1 可進的地點。':'小沛城與館舍目前可在手冊試走，下邳城內與白門樓為攻略路線；本章正式機制尚未接入。'],['保留','正式遊戲目前到 '+scope.GuideEditions.swallow.last+'；事件圖和逐段重測保留，不拿來取代正式場景。']];
  articles+='<article data-chapter="'+s.id+'" hidden><p>'+a(plan+'#world-ch'+n,'‹ 主章節與副章節目錄')+'　'+a(ch(n)+'#world-route','開啟本章路線驗證')+'</p><h1>'+s.id+'．'+html(s.title)+'｜'+html(r.name)+'</h1><nav class="story-path" aria-label="本章副章節">'+sibling+'</nav><p class="story-provenance">'+(formal?'<strong>吞食蜀線 '+s.id+' 已實裝。</strong>以下為正式玩法；重測另行保存。':'<strong>續篇規劃・正式遊戲未開放。</strong>原事件插畫不代表已完成城鎮或關卡。')+'</p><h2>場所與人物</h2><p>'+html(s.id==='5-1'?'陳留 → 北平城內 → 北平城門 → 北平軍營。名冊由公孫瓚交付，斷車位置由軍吏說明。':r.loc+' 本段發生於'+s.place+'。')+'</p><p>'+html([...new Set([...s.intro,...s.outro].map(x=>x[0]))].join('、'))+'</p>'+(formal&&s.id==='12-3'?'<p><strong>華容避難歇腳處（新增、可選）：</strong>正式留路完成後，到華容道左側選「往歇腳棚」。可探望原來的逃難者和前哨，再原路回華容道；不改主線或生死，不開新出口或給獎。</p>':'')+(formal&&s.id==='14-2'?'<p><strong>前哨留藥（可選）：</strong>正式走完 14-2 覆命後，回葭萌關道找關吏的「前哨留藥」，確認才領。存活的上陣武將、軍師與糧官各最多補最大生命 25%，按缺額回復。不復活、不補計策值、不發道具，無人適合用藥不扣次數。前後兩種雒城結局都可原路再回，不改命運。</p>':'')+(formal&&s.id==='12-1'?'<p><strong>江營醫糧（可選）：</strong>12-1 完成後，在柴桑江營找軍需領用，全程只可領一次，也可先留著。存活上陣武將、軍師與糧官各最多恢復 25% 生命，隊伍最多恢復 20% 計策值，按缺額回復，不復活、不發道具。12-2 從水寨返回不會自動補滿，仍須親自向軍需領用。</p>':'')+(formal&&s.id==='8-1'?'<p><strong>許昌市集（可選）：</strong>從許昌城內可點武器店、防具店或道具店。進店跟掌櫃講完即可查看商品，離店回到許昌城內。武器與防具是許昌自己的第三階零售貨架；道具店加售赤心丹（30 金幣）。其他城市的供貨與野外掉落不因此改變。</p>':'')+'<h2>劇情順序</h2><ol>'+content.map((x,i)=>'<li><h3>'+header[i]+'</h3><p>'+html(x)+'</p></li>').join('')+'</ol><h2>分支與前置條件</h2><p>'+html(content[2]+' '+content[3])+'</p><h2>對話草案</h2><details><summary>展開原對白與戰後交接（劇透）</summary><ul>'+[...s.intro,...s.outro].map(x=>'<li>'+html(x.join('：'))+'</li>').join('')+'</ul></details><h2>獎勵與解鎖</h2><p>'+html(content[4])+(formal?' 手冊本身不讀寫正式存檔，也不發獎。':' 正式數值、獎勵與存檔未接；手冊本身不發獎。')+'</p><h2>與原有內容的對照</h2><div class="scroll"><table><tbody>'+facts.map(x=>'<tr><th scope="row">'+html(x[0])+'</th><td>'+html(x[1])+'</td></tr>').join('')+'</tbody></table></div><p>'+a(ch(n)+'#stage-'+s.id,'查看原事件圖與獨立重測')+'</p></article>';
  const re=new RegExp('(<section id="stage-'+s.id+'"><h2>[^<]+<\\/h2>)');
  page=replace(page,re,(_,p)=>p+'<p>'+a(d(s.id),(formal?'完整副章節解析（已實裝）':'完整副章節解析（續篇規劃）'))+'</p>');
  const stageImages={...Object.fromEntries(Object.entries(guide20Stages).map(([k,g])=>[k,[k==='20-5'?'wuzhang':'qishan',g.slug,g.place,'原北伐事件']])),...Object.fromEntries(Object.entries(guide19Stages).map(([k,g])=>[k,[g.oldArt,g.art,g.place,'原南中或成都事件']])),"18-4":["baidi","baidi-evening-hall","白帝城・託孤","原白帝事件"],"18-3":["yiling","yiling-forest-retreat","夷陵山林","原夷陵事件"],"18-2":["chengdu","langzhong-expedition-camp","閬中東征營","原昭烈事件"],'7-2':['xiapi','xiapi-watergate','下邳水門','原下邳城外水岸'], '7-3':['xiapi','baimen-tower','白門樓','原下邳城外水岸'], '8-1':['xudu','xudu-plum-court','許都青梅庭','原許都官署門前'], '8-2':['xudu','xudu-outer-post','許都外驛','原許都官署門前'], '8-3':['xudu','xuzhou-outer-post','徐州外驛','原事件'], '9-1':['guandu-gucheng','gucheng-approach','古城驛道','原古城門外遠景'], '9-2':['guandu-gucheng','gucheng-westgate-inner','古城西門內','原古城門外遠景'], '9-3':['guandu-gucheng','runan-camp','汝南營地','原事件'], '10-1':['jingzhou-camp','xinye-country-road','新野鄉路','原荊州營地'], '10-2':['jingzhou-camp','longzhong-cottage','隆中茅廬外','原荊州營地'], '10-3':['jingzhou-camp','xinye-south-road','新野南道','原荊州營地'], '11-1':['changban','fancheng-south-gate','樊城南門外','原長坂事件'], '11-2':['changban','changban-footpath','長坂坡下','原長坂事件'], '11-3':['changban','changban-bridgehead','長坂橋頭','原長坂事件'], '12-1':['red-cliffs','chaisang-river-camp','柴桑江營','原赤壁事件'], '12-2':['red-cliffs','red-cliffs-water-camp','赤壁水寨','原赤壁事件'], '12-3':['red-cliffs','huarong-road','華容道','原赤壁事件'], '13-1':['southern-jingzhou','jiangling-south-landing','江陵南渡','原荊南事件'], '13-2':['southern-jingzhou','southern-jingzhou-valley','荊南河谷','原荊南事件'], '13-3':['southern-jingzhou','changsha-outskirts','長沙城外','原荊南事件'], '13-4':['southern-jingzhou','guiyang-county-office','桂陽郡署','原荊南事件'], '13-5':['southern-jingzhou','jiangkou-envoy-pavilion','江口迎使亭','原荊南事件'], '14-1':['jiameng-pass','fucheng-guest-hall','涪城會館','原葭萌事件'], '14-2':['jiameng-pass','jiameng-road','葭萌關道','原葭萌事件'], '14-3':['jiameng-pass','luocheng-mountain-path','雒城山徑','原雒城事件'], '14-4':['jiameng-pass','luocheng-field-hq','雒城軍帳','原雒城事件'], '15-1':['chengdu','bajun-riverbank','巴郡江岸','原成都歸心事件'], '15-2':['jiameng-pass','jiameng-north-gate','葭萌北口','原葭萌事件'], '15-3':['chengdu','chengdu-outskirts','成都城郊','原成都事件'], '16-1':['hanzhong','yangping-valley','陽平谷口','原漢中事件'], '16-2':['hanzhong','dingjun-foothills','定軍山麓','原漢中事件'], '16-3':['hanzhong','hanshui-shu-camp','漢水蜀營','原漢中事件'], '17-1':['southern-jingzhou','xiangfan-outskirts','襄樊外圍','原荊州事件'], '17-2':['southern-jingzhou','jingzhou-abandoned-ferry','江口荒渡','原荊州事件'], '17-3':['maicheng','maicheng-night-ford','麥城外・夜渡','原麥城事件'], '18-1':['chengdu','chengdu-suburban-altar','成都郊壇','原昭烈事件']};
  const imgPair=stageImages[s.id];
  if(formal&&imgPair){
   const [old,newName,title,oldLabel]=imgPair;
   const start=page.indexOf('<section id="stage-'+s.id+'">'),stop=page.indexOf('</section>',start);
   assert(start>=0&&stop>start);
   const stageHtml=page.slice(start,stop);
   const imageRx=new RegExp('<img[^>]*src="shu-scenes/'+old+'[.]webp"[^>]*>');
   page=page.slice(0,start)+replace(stageHtml,imageRx,()=>'<figure><img loading="lazy" decoding="async" src="shu-scenes/'+newName+'.webp" alt="'+title+'正式場景底圖" width="1024" height="1536" style="width:100%;max-width:360px;height:auto;display:block;border-radius:8px"><figcaption>'+title+'・正式場景底圖</figcaption></figure><details><summary>查看'+oldLabel+'參照圖</summary><img loading="lazy" decoding="async" src="shu-scenes/'+old+'.webp" alt="'+oldLabel+'參照圖" width="900" height="1350" style="width:100%;max-width:360px;height:auto;display:block;border-radius:8px"></details>')+page.slice(stop);
  }
 }
 if(n===10&&longzhongLive){page=replace(page,/(<section id="stage-10-2"><h2>[^<]+<\/h2>)/,(_,head)=>head+'<figure><img loading="lazy" decoding="async" src="shu-scenes/longzhong-hall.webp" alt="隆中草堂正式場景底圖" width="1024" height="1536" style="width:100%;max-width:360px;height:auto;display:block;border-radius:8px"><figcaption>隆中草堂・第三訪才能進入</figcaption></figure>');}
 if(n===10&&xinyeChapterLive){page=replace(page,/(<section id="stage-10-3"><h2>[^<]+<\/h2>)/,(_,head)=>head+'<figure><img loading="lazy" decoding="async" src="shu-scenes/xinye-south-rally.webp" alt="南道外收隊處正式場景底圖" width="1024" height="1536" style="width:100%;max-width:360px;height:auto;display:block;border-radius:8px"><figcaption>南道外・收隊處</figcaption></figure>');}
 if(n===11&&changbanLive){page=replace(page,/(<section id="stage-11-2"><h2>[^<]+<\/h2>)/,(_,head)=>head+'<figure><img loading="lazy" decoding="async" src="shu-scenes/changban-rearguard.webp" alt="坡下後隊接應處與原路返回" width="1024" height="1536" style="width:100%;max-width:360px;height:auto;display:block;border-radius:8px"><figcaption>坡下後隊接應處</figcaption></figure>');}
 if(n===8){page=page.replace('alt="許都外驛場景"','alt="許都官署參照圖（非外驛實景）"').replace('alt="徐州外驛場景"','alt="原事件參照圖（非徐州外驛實景）"');}
 if(n===18&&formalIds.has('19-1'))page=replace(page,/<section class="shu-route"/,()=>'<p>'+a(d('19-1'),'下一章：兩道詔書（另行赴尚書臺）')+'</p><section class="shu-route"');
 write(ch(n),page);
 outline=replace(outline,new RegExp('(<tr data-design-chapter="'+n+'">(?:<td rowspan="[0-9]+">[^<]*</td>)?<td>)([^<]+)(<\/td>)'),(_,open,title,close)=>open+a('#world-ch'+n,title)+close);
 outline=replace(outline,/<section><h2>已定案或持續規劃的支線/,()=>'<section id="world-ch'+n+'"><h2>第 '+n+' 章・'+html(r.name)+'</h2><p>'+html(r.loc)+'</p>'+chapterList(n)+(n===5?'<p>第 5 章 5-1 至 5-3 均已開放。</p>':n===20?'<p>'+html(guide20State())+'</p>':n===19?'<p>第19章'+html(guide19State())+'</p>':n===18?(formalIds.has('18-4')?'<p>第18章已全數開放，至 18-4 白帝夜燈。第19章另案。</p>':formalIds.has('18-3')?'<p>第18章已實裝至 18-3 夷陵退路；18-4 起未開放。</p>':formalIds.has('18-2')?'<p>第18章已實裝至 18-2 閬中更鼓；18-3 起未開放。</p>':accessionLive?'<p>第18章已實裝至 18-1 成都即位；18-2 起未開放。</p>':'<p>第18章仍為原案規劃。</p>'):n===17?(maichengLive?'<p>第17章已全數開放，至 17-3 麥城三路；成都另見第18章。</p>':wildFerryLive?'<p>第17章已實裝至 17-2 江口失守，17-3 尚未開放。</p>':xiangfanLive?'<p>第17章已實裝至 17-1 襄樊軍報，17-2 起尚未開放。</p>':'<p>第17章仍為原案規劃。</p>'):n===16?(hanshuiLive?'<p>第16章已全數開放，至 16-3 漢水迴營；襄樊另見第17章。</p>':dingjunLive?'<p>第16章已開放至 16-2 定軍山令，16-3 尚未開放。</p>':yangpingLive?'<p>第16章已開放 16-1 陽平守糧；16-2、16-3 尚未開放。</p>':'<p>第16章仍為規劃。</p>'):n===15?(chengduLive?'<p>第15章已全數開放，至 15-3 成都交印；陽平另見第16章。</p>':northChapterLive?'<p>第15章已開放東路巴郡與北路葭萌，可分開完成；15-3 尚未開放。</p>':bajunLive?'<p>第15章已開放 15-1 巴郡釋嚴顏；15-2、15-3 尚未開放。</p>':'<p>第15章仍為規劃。</p>'):n===14?(luochengHQLive?'<p>第14章已全數開放，至 14-4 雒城會報；巴郡東路另見第15章。</p>':luochengLive?'<p>第14章前3節已開放，至 14-3 雒城雁信；14-4 尚未開放。</p>':jiamengLive?'<p>14-1 涪城接印與 14-2 葭萌迎援已開放，14-3、14-4 尚未開放。</p>':fuchengLive?'<p>14-1 涪城接印已開放，實收戍書、不收成都印；14-2 至 14-4 尚未開放。</p>':'<p>第 14 章仍為規劃。</p>'):n===13?(envoyLive?'<p>第 13 章 13-1 至 13-5 均已開放；涪城另見第 14 章。</p>':guiyangLive?'<p>第 13 章開放到 13-4 桂陽安民；13-5 尚未開放。</p>':changshaLive?'<p>第 13 章開放到 13-3 長沙兩將；13-4、13-5 尚未開放。</p>':valleyLive?'<p>13-1 江陵議盟、13-2 武陵零陵已開放；13-3 至 13-5 尚未開放。</p>':jianglingLive?'<p>13-1 江陵議盟已開放；13-2 至 13-5 尚未開放。</p>':'<p>第 13 章仍屬規劃。</p>'):n===12?(huarongLive?'<p>第 12 章 12-1 至 12-3 均已開放；荊南路線另見第 13 章。</p>':waterCampLive?'<p>12-1 江上會議及 12-2 赤壁應火已開放；12-3 尚未開放。</p>':chaisangLive?'<p>12-1 江上會議已開放；12-2、12-3 尚未開放。</p>':'<p>赤壁聯盟正式未開放。</p>'):n===11?(changbanEndLive?'<p>第 11 章 11-1 至 11-3 均已開放；柴桑江營另見 12-1。</p>':changbanLive?'<p>11-1 樊城改旗及 11-2 坡下找車已開放；11-3 尚未開放。</p>':fanchengLive?'<p>11-1 樊城改旗已開放；11-2、11-3 尚未開放。</p>':'<p>長坂危局正式未開放。</p>'):n===10?(xinyeChapterLive?'<p>第 10 章 10-1 至 10-3 均已開放；另見 11-1 樊城改旗。</p>':longzhongLive?'<p>10-1 新野安民與 10-2 茅廬三訪已開放；10-3 尚未開放。</p>':xinyeLive?'<p>10-1 新野安民已開放；10-2、10-3 保留規劃，尚未開放。</p>':'<p>新野立足尚未開放。</p>'):n===9?(guchengChapterLive?'<p>第 9 章 9-1 至 9-3 均已開放；新野鄉路另見 10-1。</p>':guchengGateLive?'<p>9-1 前路有故人及 9-2 城門三聲已開放；9-3 汝南再結援仍是規劃。</p>':'<p>9-1 前路有故人已開放；9-2 城門三聲、9-3 汝南再結援仍是規劃。</p>'):n===8?(xuduChapterLive?'<p>第 8 章 8-1 至 8-3 均已開放；古城的後續旅程在第 9 章另列。</p>':xuduOutLive?'<p>8-1 青梅聞雷與 8-2 衣帶出關已開放；8-3 徐州分道仍是規劃。</p>':'<p>8-1 青梅聞雷已開放；8-2 衣帶出關、8-3 徐州分道仍是規劃。</p>'):n===6?'<p>第 6 章 6-1 至 6-3 均已開放。</p>':(xiapiChapterLive?'<p>第 7 章 7-1 至 7-3 均已開放，許都另屬下一章。</p>':xiapiLive?'<p>7-1 小沛求宿與 7-2 下邳水門已開放；7-3 白門樓仍是規劃。</p>':xiaopeiLive?'<p>7-1 小沛求宿已開放；7-2 水門、7-3 白門樓仍是規劃。</p>':'<p>以下為續篇架構，正式遊戲尚未開放。</p>'))+'</section><section><h2>已定案或持續規劃的支線');
}
write(detail,replace(pages,/<p id="story-unknown"/,()=>articles+'<p id="story-unknown"'));write(plan,outline);
fs.copyFileSync(path.join(__dirname,'handbook-world-scenes','xudu-approach.webp'),path.join(target,'shu-scenes','xudu-approach.webp'));
const inboundCard={id:'xudu-road-guide',name:'赴許都驛路',group:'許都',image:'shu-scenes/xudu-approach.webp',status:'攻略互動模擬',desc:'下邳往許昌的任務驛路。專用圖只接入手冊重測，正式地圖未改。',guide:'沿城外石道可進許昌，也可原路返回下邳。',preview:'蜀線第8章攻略.html#world-route'};
fs.copyFileSync(path.join(__dirname,'handbook-world-scenes','xuzhou-direction-post-road.webp'),path.join(target,'shu-scenes','xuzhou-direction-post-road.webp'));
const eastRoadCard={id:'xuzhou-direction-post-road-guide',name:'徐州方向驛道',group:'徐州',image:'shu-scenes/xuzhou-direction-post-road.webp',status:'攻略互動模擬',desc:'許都外驛與徐州外驛之間的田間驛道，不是入徐州城的道路入口。新圖只接手冊，正式遊戲不變。',guide:'第 8 章出關後問驛卒才可往徐州外驛；第 9 章以已確認撤離的獨立狀態重訪，同圖不共用旗標。',preview:'蜀線第8章攻略.html#world-route'};
write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nStorySceneGuide.places.push('+JSON.stringify(inboundCard)+','+JSON.stringify(eastRoadCard)+');\n');
console.log('Swallow handbook only: structured stage details and independent chapter routes through chapter 10; state assertions passed.');
