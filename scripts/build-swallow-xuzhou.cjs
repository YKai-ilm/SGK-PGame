const fs=require('fs'),path=require('path'),sharp=require('sharp');
module.exports=async function(out){
 const root=path.resolve(__dirname,'..'),variant=path.join(root,'variants/five-v-five');
 const source=fs.readFileSync(path.join(root,'徐州劇情.html'),'utf8');
 const excluded=new Set(['行旅等待.js','行旅等待介面.js','場景測試設定.js','場景重測.js','背景音樂.js','各城掃蕩.js','大地圖通行.js','三公緊急軍報.js','劇情士氣.js']);
 const originals=[...source.matchAll(/<script\b[^>]*src="([^"?]+)(?:[^"]*)"[^>]*><\/script>/g)].map(m=>m[1]).filter(n=>!excluded.has(n)&&n!=='徐州劇情.js');
 const transform=text=>text.replaceAll('three-kingdoms-','sgk-swallow-').replaceAll('.png','.webp');
 for(const name of [...originals,'徐州劇情.js']){
  let text=transform(fs.readFileSync(path.join(root,name),'utf8'));
  if(name==='黃巾前線劇情.js')text=text.replace('守住固定據點，擊退六波敵軍。','指揮五名武將，擊退敵將與黃巾守軍。').replace("if(window.SceneTest?.holdNavigation('黃巾六波戰鬥：'+kind))return;",'').replace("location.href='戰場直版.html?yellowBattle='+kind+'&run='+encodeURIComponent(run)+'&returnTo='+encodeURIComponent('黃巾前線.html');","const url='戰場直版.html?yellowBattle='+kind+'&run='+encodeURIComponent(run);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('初戰黃巾完成：副章節玩家碎片10片可至成就領取。黃巾主章尚未結束。','初戰黃巾完成，已向陶謙報捷。黃巾主章尚未結束。');
  if(name==='黃巾前線進度.js')text=text.replace('字卡經驗書（120）','武將訓練經驗（120）').replace('打開前哨寶箱，獲得字卡經驗書（120）一本，已收入背包。','打開前哨寶箱，獲得可分配武將訓練經驗120。').replace('出戰前選入隊伍丹藥配置即可生效，不會消耗。','可從背包或戰鬥道具使用，恢復單名存活武將40生命，使用後消耗。').replace('if(d.item){s.storyItems',"if(d.item==='letterXPBook120'){s.chests??={};s.chests.story??={};s.chests.story.trainingXP=(s.chests.story.trainingXP||0)+120;}else if(d.item){s.storyItems");
  if(name==='漢軍會師劇情.js')text=text.replace("if(busy||window.SceneTest?.holdNavigation('漢軍會師戰鬥：'+kind))return;","if(busy)return;").replace('守住接應口，共四波。盧植於第二波前抵達。','擊退截路黃巾，護送車隊安全入營。').replace('守住側翼，共六波。朱儁先行支援，皇甫嵩於第四波前抵達。','擊退黃巾前隊，確保大軍出擊的側路暢通。').replace("location.href='戰場直版.html?hanBattle='+kind+'&run='+encodeURIComponent(run)+'&returnTo='+encodeURIComponent('漢軍會師.html');","const url='戰場直版.html?hanBattle='+kind+'&run='+encodeURIComponent(run);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('漢軍會師完成：副章節成就可領玩家碎片10片。再與朱儁交談可接宛城委任，黃巾主章未結束。','漢軍會師完成。已抵達南陽軍前；宛城戰鬥將於後續開放。').replace("if(p.completed)points.push(point(","if(p.completed&&window.WanQuest?.progress().ordered)points.push(point(");
  if(name==='徐州劇情.js')text=text.replace('住宿後士氣恢復至 100。','住宿後恢復存活武將生命與計策值；死亡武將仍需復活丹。').replace("location.href='雲龍山場景預覽.html';","if(!SceneTest.holdNavigation('雲龍山場景預覽.html'))location.href='雲龍山場景預覽.html';");
  fs.mkdirSync(path.dirname(path.join(out,name)),{recursive:true});fs.writeFileSync(path.join(out,name),text);
 }
 const deps=['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','武將裝備.js','裝備戰鬥.js','武將升星需求資料.js','軍師計策值.js','吞食養成.js','吞食驛路資料.js','game.js','吞食行旅計策.js'];
 const tag=n=>'<script src="'+n+'"></script>';
 let html=source.replace(/<script\b[^>]*src="[^"]*"[^>]*><\/script>/g,'');
 html=html.replace('</body>','<script>window.SWALLOW_CAMPAIGN=true;</script>'+tag('shared/grain-route.js')+deps.map(tag).join('')+originals.filter(n=>n!=='shared/grain-route.js').map(tag).join('')+tag('吞食銜接.js')+tag('吞食徐州.js')+tag('徐州劇情.js')+'</body>').replace('</head>','<script src="背景音樂.js" data-standalone="true" data-scene="story"></script></head>');
 fs.writeFileSync(path.join(out,'徐州劇情.html'),html);fs.writeFileSync(path.join(out,'黃巾前線入口.js'),transform(fs.readFileSync(path.join(root,'黃巾前線入口.js'),'utf8')));fs.writeFileSync(path.join(out,'黃巾前線.html'),html.replace('<title>徐州城</title>','<title>初戰黃巾</title>').replace(tag('徐州劇情.js'),tag('黃巾前線入口.js')+tag('徐州劇情.js')));fs.copyFileSync(path.join(variant,'吞食徐州.js'),path.join(out,'吞食徐州.js'));
 fs.writeFileSync(path.join(out,'漢軍會師入口.js'),transform(fs.readFileSync(path.join(root,'漢軍會師入口.js'),'utf8')));fs.writeFileSync(path.join(out,'漢軍會師.html'),html.replace('<title>徐州城</title>','<title>漢軍會師</title>').replace(tag('徐州劇情.js'),tag('漢軍會師入口.js')+tag('徐州劇情.js')));
 const scenes=['漢軍驛道-v1.png','漢軍長社側翼-v1.png','長社縣城-v1.png','共用室內場景/縣衙-v1.png','黃巾前線營地-v1.png','黃巾前哨-v1.png','黃巾主營-v1.png','徐州城內城-v3-王宮役所對調.png','徐州城西-v1.png','曹豹家居室-v1.png','糜家居室-v1.png','藥師家居室-v1.png',...['役所','客棧','酒樓','武器店','防具店','道具店','編輯所','訓練店','驛站','城主府大堂一-v2-側通道','茶站'].map(n=>'共用室內場景/'+n+(n.includes('-v2-')?'':'-v1')+'.png')];
 for(const name of scenes){const target=path.join(out,name.replace('.png','.webp'));fs.mkdirSync(path.dirname(target),{recursive:true});await sharp(path.join(root,name)).webp({quality:88,effort:5}).toFile(target);}
};
