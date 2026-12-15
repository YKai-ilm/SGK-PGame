'use strict';
// 對應現行劇情頁的場景 ID；不另存一套對白。
window.SceneTestScenes={};
for(const [id,name,scene] of [['taoyuan','劉備家','home'],['village','桃源村','village'],['east','桃源村東','east'],['west','桃源村西','west'],['chiefHome','村長家','chiefHome'],['zhangHome','張飛家','zhangHome']])SceneTestScenes[id]={name,scene,group:'桃源村',engine:'taoyuan',url:'桃園起兵.html'};
for(const [id,name,scene] of [['xuzhou','徐州內城','內城'],['xuzhouWest','徐州城西','城西'],...['城主府','役所','驛站','客棧','酒樓','武器店','防具店','訓練店','編輯所','道具店','曹豹家','糜家','藥師家'].map(n=>['xz-'+n,n,n])])SceneTestScenes[id]={name,scene,group:'徐州',engine:'xuzhou',url:'徐州劇情.html'};
SceneTestScenes.yunlong={name:'雲龍山',scene:'雲龍山',group:'徐州',engine:'yunlong',url:'雲龍山場景預覽.html'};
window.SceneTestGuideIDs={'劉備家':'taoyuan','桃園村':'village','桃源村東':'east','桃源村西':'west','村長家':'chiefHome','張飛家':'zhangHome','徐州內城':'xuzhou','徐州城西':'xuzhouWest','雲龍山':'yunlong'};
for(const name of ['城主府','役所','驛站','客棧','酒樓','武器店','防具店','訓練店','編輯所','道具店','曹豹家','糜家','藥師家']){SceneTestGuideIDs[name]='xz-'+name;SceneTestGuideIDs['徐州'+name]='xz-'+name;}
SceneTestGuideIDs['徐州城主府一']='xz-城主府';SceneTestGuideIDs['城主府一']='xz-城主府';SceneTestGuideIDs['城西']='xuzhouWest';

for(const name of ['糧道谷關','茶站','盜糧匪寨']){const id='xz-'+name;SceneTestScenes[id]={name,scene:name,group:'徐州',engine:'xuzhou',url:'徐州劇情.html'};SceneTestGuideIDs[name]=id;}

for(const [id,name] of [['yellow-camp','前線營地'],['yellow-outpost','黃巾前哨'],['yellow-hq','黃巾主營']]){SceneTestScenes[id]={name,scene:name,group:'黃巾烽火',engine:'xuzhou',url:'黃巾前線.html'};SceneTestGuideIDs[name]=id;}

window.HanSceneStages=["departed","luHeard","routeKnown","reliefBriefed","reliefWon","reliefShown","dispatched","huangHeard","zhuHeard","fireBriefed","fireWon","fireShown","fireReported","escortHeard","southOrdered","completed"];
window.HanTestScenes=[["lu","盧植軍營","departed","黃巾前線營地-v1.webp","盧植、傳令兵","拜會盧植後向傳令兵問路；廣宗接應勝利後回盧植處領受軍情書。"],["relief","廣宗外圍","routeKnown","漢軍驛道-v1.webp","接應軍士、車隊","四波接應戰，盧植第二波前到達；勝利回營覆命。"],["camp","長社營地","dispatched","黃巾前線營地-v1.webp","皇甫嵩、朱儁、軍需吏","先向皇甫嵩遞書，再問朱儁開側翼；軍需行囊給解毒散，戰後回報可領硬皮甲。"],["fire","長社側翼","zhuHeard","漢軍長社側翼-v1.webp","朱儁、皇甫嵩","六波守側翼，朱儁部署階段可用，皇甫嵩第四波前到達。勝利後找皇甫嵩回報。"],["road","驛道探訊","fireReported","漢軍驛道-v1.webp","盧植、押解軍士","長社戰後才開；完整對話後車隊離去，再回朱儁處。無戰鬥。"],["south","南陽軍前","southOrdered","黃巾前線營地-v1.webp","朱儁、斥候、軍需吏","聽完宛城軍情完成漢軍會師。再與朱儁交談可接宛城委任；查訪老者與民夫後回來請書，戰後安置百姓再覆命。"]];
for(const [id,name]of HanTestScenes){SceneTestScenes["han-"+id]={name,scene:name,group:"黃巾烽火",engine:"xuzhou",url:"漢軍會師.html"};SceneTestGuideIDs[name]="han-"+id;}

window.WanSceneStages=["ordered","mineFound","mineRequested","mineCollected","letter","hanWon","surrendered","settled","completed"];
for(const [id,name]of [["wan-outside","宛城外圍"],["wan-gate","宛城城門"]]){SceneTestScenes[id]={name,scene:name,group:"黃巾烽火",engine:"xuzhou",url:"漢軍會師.html"};SceneTestGuideIDs[name]=id;}

for(const [id,name,gate] of [['han-changshe','長社','dispatched'],['han-guangzong','廣宗','reliefShown']]){SceneTestScenes[id]={name,scene:name,group:'黃巾烽火',engine:'xuzhou',url:'漢軍會師.html'};SceneTestGuideIDs[name]=id;HanTestScenes.push([id.slice(4),name,gate,name==='長社'?'長社縣城-v1.webp':'廣宗縣城-v2.webp','軍營入口、驛站','先到城鎮地點，再進軍營。']);}

SceneTestScenes['town-wancheng']={name:'宛城城內',scene:'宛城',group:'宛城',engine:'xuzhou',url:'漢軍會師.html'};
SceneTestGuideIDs['宛城城內']='town-wancheng';
for(const [town,prefix]of [['長社','changshe'],['廣宗','guangzong'],['宛城','wancheng']]){
 if(SceneTestScenes['han-'+prefix])SceneTestScenes['han-'+prefix].group=town;
 for(const label of ['縣衙','驛站','客棧','道具鋪','武器鋪','防具鋪','編輯所']){
  const id='town-'+prefix+'-'+label,name=town+'・'+label;
  SceneTestScenes[id]={name,scene:name,group:town,engine:'xuzhou',url:'漢軍會師.html'};SceneTestGuideIDs[name]=id;
 }
}

for(const name of ["礦洞入口","舊礦道","內洞","地下溪谷","廢棄採掘場","廢棄礦場","廢水坑","礦工休息所","鐘乳洞","不知名炎洞","水火融洞","不知名寒洞","舊礦區","北側礦洞","西側礦洞","水晶洞","地下石窟","石乳深窟","地下層礦場"]){const id="wan-mine-"+name;SceneTestScenes[id]={name,scene:name,group:"宛城礦洞",engine:"xuzhou",url:"漢軍會師.html"};SceneTestGuideIDs["宛城礦洞・"+name]=id;}

SceneTestScenes['wan-surrender']={name:'交勸降書・韓忠開門投降',scene:'宛城城門',group:'黃巾烽火',engine:'xuzhou',url:'漢軍會師.html',stage:'wan-hanWonLetter'};

SceneTestScenes['wan-water-god']={name:'內洞許願池・水神全分支',scene:'內洞',group:'宛城礦洞',engine:'xuzhou',url:'漢軍會師.html',stage:'water-first'};
SceneTestScenes['wan-mine-內洞'].stage='water-first';
SceneTestGuideIDs['內洞水神']='wan-water-god';

SceneTestScenes['wan-mouse-treasure']={name:'噬金鼠尋寶・拾取前後清單',scene:'礦洞入口',group:'宛城礦洞',engine:'xuzhou',url:'漢軍會師.html',stage:'wan-ordered'};

for(const [id,scene,group]of [['dong-order','城主府','討董會盟'],['dong-city','陳留','陳留'],['dong-camp','聯軍營地','討董會盟'],['dong-relief','接應前線','討董會盟']]){SceneTestScenes[id]={name:scene,scene,group,stage:id==='dong-order'?'dong-ready':id==='dong-camp'?'dong-registered':id==='dong-relief'?'dong-relief-ordered':'dong-ordered',engine:'xuzhou',url:id==='dong-order'?'徐州劇情.html':'討董會盟.html'};if(id!=='dong-order')SceneTestGuideIDs[scene]=id;}for(const label of ['役所','城主府','驛站','客棧','道具鋪','武器鋪','防具鋪','編輯所']){const scene='陳留・'+label,id='dong-city-'+label;SceneTestScenes[id]={name:scene,scene,group:'陳留',stage:'dong-ordered',engine:'xuzhou',url:'討董會盟.html'};SceneTestGuideIDs[scene]=id;}
for(const c of window.SWALLOW_SHU_CHAPTERS)for(const s of c.stages){const id='shu-'+s.id;SceneTestScenes[id]={name:s.id+' '+s.title,scene:s.place,group:'蜀線第 '+c.chapter+' 章・'+c.title,engine:'shu',url:'蜀國續篇.html',shuStage:s.id};}