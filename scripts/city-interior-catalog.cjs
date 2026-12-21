'use strict';
// Scene placement catalogue. formal=false means artwork/guide only, never a game unlock.
const towns=[
 ['gucheng-town','古城城內',9,'古城西門前庭',[44,22],[77,35],[20,37],[82,20],[25,63],[79,66],[24,78],[79,77]],
 ['runan-town','汝南城內',9,'汝南營地',[65,25],[27,40],[79,59],[22,19],[26,72],[42,76],[81,75],[81,49]],
 ['xinye-town','新野城內',10,'新野鄉路',[33,29],[72,26],[79,55],[81,79],[23,45],[32,50],[82,73],[47,17]],
 ['chaisang-town','柴桑城內',12,'柴桑江營',[45,26],[21,47],[81,45],[16,64],[46,67],[60,67],[82,71],[78,85]],
 ['jiangling-town','江陵城內',13,'江陵南渡',[77,30],[78,51],[70,83],[90,70],[28,66],[28,79],[28,47],[22,35]],
 ['changsha-town','長沙城內',13,'長沙城外',[37,29],[81,38],[36,51],[79,72],[23,71],[47,72],[76,83],[78,19]],
 ['guiyang-town','桂陽城內',13,'桂陽郡署',[34,25],[22,44],[77,64],[30,84],[69,44],[82,46],[76,74],[26,69]],
 ['fucheng-town','涪城城內',14,'涪城會館',[36,29],[76,39],[29,54],[77,74],[20,77],[36,77],[81,57],[77,19]],
 ['luocheng-town','雒城城內',14,'雒城軍帳',[71,25],[26,33],[70,77],[87,79],[17,80],[30,80],[69,57],[23,55]],
 ['bajun-town','巴郡城內',15,'巴郡江營',[35,23],[71,34],[36,52],[75,78],[22,75],[39,74],[72,54],[78,17]],
 ['chengdu-town','成都城內',15,'成都城郊',[50,18],[78,39],[28,51],[77,62],[17,64],[34,64],[76,51],[82,18]],
 ['hanzhong-town','漢中城內',16,'漢水蜀營',[33,27],[77,28],[30,49],[79,75],[23,69],[42,69],[76,55],[79,37]],
 ['langzhong-town','閬中城內',18,'閬中東征營',[73,27],[22,48],[76,46],[72,69],[23,83],[51,83],[81,83],[24,29]],
 ['maicheng-town','麥城城內',17,'麥城外・夜渡',[30,30],[79,44],[24,48],[78,64],[24,67],[31,85],[75,87],[79,27]],
 ['baidi-town','白帝城內',18,'白帝城・託孤',[74,28],[23,24],[24,46],[78,45],[18,65],[42,66],[77,66],[76,86]],
 ['wudu-town','武都城內',20,'武都山道',[24,28],[78,27],[76,47],[25,83],[76,65],[80,76],[26,59],[26,43]],
 ['yinping-town','陰平城內',20,'武都山道',[64,28],[26,45],[75,45],[78,71],[27,67],[27,81],[70,81],[78,64]]
].map(([id,name,chapter,front,office,civic,inn,post,weapon,armor,items,home])=>({id,name,chapter,front,formal:false,image:name+'-v1.webp',original:name+'-v1.png',points:[['城主府',...office,'城主府一'],['役所',...civic,'役所'],['客棧',...inn,'客棧'],['驛站',...post,'驛站'],['武器店',...weapon,'武器店'],['防具店',...armor,'防具店'],['道具店',...items,'道具店'],['民居',...home,'民居'],['返回城外',50,93,'@front']]}));
const access={
 'gucheng-town':['GuchengDrumsUI',false], 'runan-town':['RunanSupportUI',false], 'xinye-town':['XinyeReliefUI',false],
 'chaisang-town':['ChaisangCouncilUI',false], 'jiangling-town':['JianglingCouncilUI',true], 'changsha-town':['ChangshaNegotiationUI',true],
 'guiyang-town':['GuiyangSettlementUI',false], 'fucheng-town':['FuchengGarrisonUI',false], 'luocheng-town':['LuochengConferenceUI',true],
 'bajun-town':['BajunParleyUI',true], 'chengdu-town':['ChengduSealUI',true],
 'hanzhong-town':['HanshuiCampUI',true], 'langzhong-town':['LangzhongWatchUI',false], 'maicheng-town':['MaichengRoutesUI',true],
 'baidi-town':['BaidiTestamentUI',false], 'wudu-town':['WuduRegistersUI',true], 'yinping-town':['WuduRegistersUI',true]
};
for(const [i,t]of towns.entries()){t.formal=true;[t.owner,t.afterComplete]=access[t.id];t.cityId=t.id.replace('-town','');t.weapons=i%2?['sword','lance','halberd','fan','staff']:['blade','spear','axe','bow'];t.horse=i%2?'良馬':'驛馬';t.entry=t.id==='wudu-town'?[26,72]:t.id==='yinping-town'?[74,72]:[82,82];t.localLine=t.name.replace('城內','')+'城中仍有百姓過日子。主官議事與日常役所分開，客棧、驛站和鋪子各有其用。';t.officeReturnsFront=['guiyang','fucheng','baidi'].includes(t.cityId);if(t.cityId==='baidi')t.points[0][0]='託孤堂';if(t.cityId==='guiyang')t.points[0][0]='郡署';if(t.cityId==='fucheng')t.points[0][0]='會館';}
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),c={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../variants/five-v-five/關城內景.js'),'utf8'),c);
const fronts={sishui:['汜水關前陣',4,'軍吏'],hulao:['虎牢關前陣',4,'斥候'],jiameng:['葭萌關道',14,'關吏／龐統'],yangping:['漢中陽平谷口',16,'參軍']};
const passes=Object.entries(c.window.PassInteriorScenes.layouts).map(([id,d])=>({id:id+'-inner',name:d.name+'關內',image:d.image,original:d.image.replace('.webp','.png'),chapter:fronts[id][1],front:fronts[id][0],formal:true,pass:true,officer:fronts[id][2],points:[['守備署',...d.office,'役所'],['兵舍',...d.barracks,'@兵舍'],['糧庫',...d.grain,'@糧庫'],['軍械所',...d.armory,'@軍械所'],['馬廄',...d.stable,'@馬廄'],['返回關外',50,93,'@front']]}));
const xuchang=[
 {id:'xuchang-ward',name:'許昌市坊',chapter:8,front:'許昌城內',formal:true,image:'許昌市坊-v1.webp',original:'許昌市坊-v1.png',points:[['役所',32,28,'役所'],['驛站',69,37,'驛站'],['客棧',26,54,'客棧'],['編輯所',11,66,'編輯所'],['民居',66,69,'#xuchang-home'],['回內城',50,91,'@front']]},
 {id:'xuchang-home',name:'許昌市坊民居',chapter:8,front:'許昌市坊',formal:true,image:'許昌市坊民居-v1.webp',original:'許昌市坊民居-v1.png',points:[['居民',29,34,'@居民'],['回市坊',50,91,'#xuchang-ward']]}
];
// Existing early-city artwork and quest routes stay in their owners. Add services only.
const earlyTowns=[
 {id:'beiping-town-atlas',name:'北平城內',chapter:5,owner:'WhiteHorseUI',cityId:'beiping',image:'北平城內-v1.webp',guideImage:'sishui-walkthrough/beiping.webp',guidePlace:'town',aliases:{北平役所:'役所',北平客棧:'客棧'},points:[['役所',74,52,'役所'],['客棧',27,66,'客棧'],['縣衙',33,28,'縣衙'],['驛站',85,65,'驛站'],['武器店',90,37,'武器店'],['防具店',83,27,'防具店'],['道具店',66,20,'道具店'],['民居',26,79,'民居']],weapons:['blade','spear','axe','bow'],horse:'驛馬',localLine:'軍營在城外，公孫將軍的軍令到營中交接。役所受理城中戶籍，縣衙與鋪子各有門戶。'},
 {id:'pingyuan-town-atlas',name:'平原城內',chapter:5,owner:'PingyuanUI',cityId:'pingyuan',image:'平原城內-v1.webp',guideImage:'sishui-walkthrough/pingyuan.webp',guidePlace:'pingyuan',points:[['縣衙',23,20,'縣衙'],['役所',46,20,'役所'],['客棧',89,27,'客棧'],['驛站',70,27,'驛站'],['武器店',22,42,'武器店'],['防具店',82,48,'防具店'],['道具店',30,60,'道具店'],['民居',81,61,'民居']],weapons:['sword','lance','halberd','fan','staff'],horse:'良馬',localLine:'城外驛道是行旅歇腳處，城裡的役所整理住戶名冊。軍情請循原路問當值軍士。'},
 {id:'xiaopei-lodge-continuous',name:'小沛城內',chapter:7,owner:'XiaopeiStayUI',cityId:'xiaopei',image:'小沛城內-v1.webp',guideImage:'shu-scenes/xiaopei-town.webp',guidePlace:'xiaopei',positions:{進館舍:[51,24],回驛路:[52,90]},points:[['客棧',22,37,'客棧'],['驛站',34,75,'驛站'],['役所',84,18,'役所'],['道具店',65,47,'道具店'],['武器店',67,59,'武器店'],['防具店',35,63,'防具店'],['民居',84,32,'民居']],weapons:['blade','spear','axe','bow'],horse:'驛馬',localLine:'客棧接待行旅，館舍另作暫住登記。城防、軍報與借宿要到館舍問明；日常役所不代辦軍令。'}
].map(d=>({...d,front:d.name,formal:true,existing:true,followSupply:true}));
module.exports={towns,earlyTowns,passes,xuchang,all:[...passes,...xuchang,...towns]};
