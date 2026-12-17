const fs=require('fs'),path=require('path'),sharp=require('sharp');
module.exports=async function(out){
 const root=path.resolve(__dirname,'..'),variant=path.join(root,'variants/five-v-five');
 const source=fs.readFileSync(path.join(root,'徐州劇情.html'),'utf8');
 const excluded=new Set(['行旅等待.js','行旅等待介面.js','場景測試設定.js','場景重測.js','背景音樂.js','各城掃蕩.js','大地圖通行.js','劇情士氣.js']);
 const originals=[...source.matchAll(/<script\b[^>]*src="([^"?]+)(?:[^"]*)"[^>]*><\/script>/g)].map(m=>m[1]).filter(n=>!excluded.has(n)&&n!=='徐州劇情.js');originals.unshift('接應先鋒進度.js','接應先鋒劇情.js');
 const transform=text=>text.replaceAll('three-kingdoms-','sgk-swallow-').replaceAll('.png','.webp');
 for(const name of [...originals,'任務成就.js','徐州劇情.js']){
  let text=transform(fs.readFileSync(path.join(root,name),'utf8'));
  if(name==='黃巾前線劇情.js')text=text.replace('守住固定據點，擊退六波敵軍。','指揮五名武將，擊退敵將與黃巾守軍。').replace("if(window.SceneTest?.holdNavigation('黃巾六波戰鬥：'+kind))return;",'').replace("location.href='戰場直版.html?yellowBattle='+kind+'&run='+encodeURIComponent(run)+'&returnTo='+encodeURIComponent('黃巾前線.html');","const url='戰場直版.html?yellowBattle='+kind+'&run='+encodeURIComponent(run);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('初戰黃巾完成：副章節玩家碎片10片可至成就領取。黃巾主章尚未結束。','初戰黃巾完成，已向陶謙報捷。黃巾主章尚未結束。');
  if(name==='黃巾前線進度.js')text=text.replace('字卡經驗書（120）','武將訓練經驗（120）').replace('打開前哨寶箱，獲得字卡經驗書（120）一本，已收入背包。','打開前哨寶箱，獲得可分配武將訓練經驗120。').replace('出戰前選入隊伍丹藥配置即可生效，不會消耗。','可從背包或戰鬥道具使用，恢復單名存活武將40生命，使用後消耗。').replace('if(d.item){s.storyItems',"if(d.item==='letterXPBook120'){s.chests??={};s.chests.story??={};s.chests.story.trainingXP=(s.chests.story.trainingXP||0)+120;}else if(d.item){s.storyItems");
  if(name==='漢軍會師劇情.js')text=text.replace("if(busy||window.SceneTest?.holdNavigation('漢軍會師戰鬥：'+kind))return;","if(busy)return;").replace('守住接應口，共四波。盧植於第二波前抵達。','擊退截路黃巾，護送車隊安全入營。').replace('守住側翼，共六波。朱儁先行支援，皇甫嵩於第四波前抵達。','擊退黃巾前隊，確保大軍出擊的側路暢通。').replace("location.href='戰場直版.html?hanBattle='+kind+'&run='+encodeURIComponent(run)+'&returnTo='+encodeURIComponent('漢軍會師.html');","const url='戰場直版.html?hanBattle='+kind+'&run='+encodeURIComponent(run);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('漢軍會師完成：副章節成就可領玩家碎片10片。再與朱儁交談可接宛城委任，黃巾主章未結束。','漢軍會師完成。請再與朱儁交談，領取宛城查訪委任。');
  if(name==='漢軍會師進度.js')text=text.replace("!!s.storyEvents?.hanCampaign?.luHeard&&!s.storyEvents?.threeZhang?.guangzongRecovered","!!(s.storyEvents?.hanCampaign?.luHeard||s.storyEvents?.threeZhang?.ordered)&&!s.storyEvents?.threeZhang?.guangzongRecovered");
  if(name==='討伐三張劇情.js')text=text.replace("if(busy||window.SceneTest?.holdNavigation('廣宗討伐'))return;","if(busy)return;").replace("location.href='戰場直版.html?threeZhangBattle=guangzong&run='+encodeURIComponent(pending.runId)+'&returnTo='+encodeURIComponent('漢軍會師.html');","const url='戰場直版.html?threeZhangBattle=guangzong&run='+encodeURIComponent(pending.runId);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('若陣地失守','若全隊戰敗').replace('城頭戒備已鬆，趁黎明前發起攻勢。共六波，皇甫嵩於第三波前接應。','城頭戒備已鬆，趁黎明前擊退張梁與守城部隊。').replace('免費休整，士氣恢復到100，休息後接續夜間軍令。','免費恢復存活武將生命與計策值，死亡武將仍需復活丹；休息後接續夜間軍令。').replace('張梁守軍已敗，城門在望！請將軍發落。',"張梁守軍已敗，城門在望！請將軍發落。' +(q().wonStage==='assault'?' 已取得成就「強人所難2」，鑽石20與自由屬性卡（低）1張。':'')+'");
  if(name==='天地人三公劇情.js')text=text.replace("location.href='戰場直版.html?threeLordsBattle='+stage+'&run='+encodeURIComponent(pending.runId)+'&returnTo='+encodeURIComponent('黃巾藏營.html');","const url='戰場直版.html?threeLordsBattle='+stage+'&run='+encodeURIComponent(pending.runId);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('三公集結。共六波，末波先出張梁、張寶，再出張角。可先回城整備。','張梁、張寶、張角率兩名黃巾守軍同時出陣。可先回城整備。').replace('共六波，末波先出頭目，再出張梁與張寶。','張梁、張寶率三名黃巾守軍迎戰。').replace('成就「黃巾當立，三公齊聚」可領自由屬性分配卡 ×1。','取得成就「黃巾當立，三公齊聚」與自由屬性分配卡 ×1（自由屬性10點）。');
  if(name==='下曲陽劇情.js')text=text.replace("if(busy||window.SceneTest?.holdNavigation('下曲陽討伐'))return;","if(busy)return;").replace("location.href='戰場直版.html?threeZhangBattle=quyang&run='+encodeURIComponent(pending.runId)+'&returnTo='+encodeURIComponent('漢軍會師.html');","const url='戰場直版.html?threeZhangBattle=quyang&run='+encodeURIComponent(pending.runId);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('共六波，先迎戰刀槍兵，再應對弓兵與術士；末波護衛先出、張寶最後出場。皇甫嵩於第三波接應。','迎戰張寶、守城將領、黃巾頭目與黃巾守軍；護住鄉民退路，收復下曲陽。').replace('討伐三張已完成，成就可領10片玩家碎片。請回徐州向陶謙覆命。','兩城交接已完成，請回徐州向陶謙覆命。').replace('黃巾烽火章結束，成就可領20片玩家碎片與二級寶箱。','黃巾烽火章已完成覆命，兩城可自由整備。可再與陶謙交談，領取赴陳留的出征軍令。');
  if(name==='宛城進度.js')text=text.replace("if(flag==='completed')item(s,'letterXPBook120',2);","if(flag==='completed'){s.chests??={};s.chests.story??={};s.chests.story.trainingXP=(s.chests.story.trainingXP||0)+240;}");
  if(name==='宛城劇情.js')text=text.replace("if(busy||window.SceneTest?.holdNavigation('宛城討伐戰鬥'))return;","if(busy)return;").replace("location.href='戰場直版.html?hanBattle=wancheng&run='+encodeURIComponent(pending.runId)+'&returnTo='+encodeURIComponent('漢軍會師.html');","const url='戰場直版.html?hanBattle=wancheng&run='+encodeURIComponent(pending.runId);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replace('守軍已分化，六波作戰；朱儁第三波前抵達。','守軍已分化，擊退韓忠與四名守軍後，即可安置百姓。').replace('每關六波；','').replace('第二關末波五名將領先出，再由張寶出場。','第二關先擊退五名將領，再迎戰張寶。').replace('末波五將先出，張寶最後登場。','五將先出，擊退後再由張寶迎戰。').replace('取得字卡經驗書（120）2本，成就可領玩家碎片10片。','取得可分配武將訓練經驗240。').replace("say('劉備',q().hanWon?'張寶已率殘部退走。先安置百姓、看守兵器與糧倉，再回營覆命。':'韓忠已率殘部退走。先安置百姓、看守兵器與糧倉，再回營覆命。');","say('劉備',(q().hanWon?'張寶已率殘部退走。':'韓忠已率殘部退走。')+'先安置百姓、看守兵器與糧倉，再回營覆命。'+(q().wonRoute==='direct'?' 已取得成就「強人所難1」，獎勵鑽石20與自由屬性卡（低）1張。':''));").replace('取得赤心丹1顆；出戰前選入隊伍丹藥配置才生效，不會消耗。','取得赤心丹1顆，可為單名存活武將恢復100點或生命上限15%（取較高值），使用後消耗。');
  if(name==='接應先鋒進度.js')text=text.replace('items.letterXPBook120=books+1;', 's.chests??={};s.chests.story??={};s.chests.story.trainingXP=(s.chests.story.trainingXP||0)+120;');
  if(name==='接應先鋒劇情.js')text=text.replace("if(busy||window.SceneTest?.holdNavigation('接應先鋒戰鬥'))return;","if(busy||window.SceneTest?.active()&&window.SceneTest.holdNavigation('接應先鋒戰鬥'))return;").replace("location.href='戰場直版.html?dongBattle=relief&run='+encodeURIComponent(run)+'&returnTo='+encodeURIComponent('討董會盟.html');","const url='戰場直版.html?dongBattle=relief&run='+encodeURIComponent(run);if(!window.SceneTest?.holdNavigation(url))location.href=url;").replaceAll('一本字卡經驗書','可分配武將訓練經驗一百二十').replaceAll('字卡經驗書（120經驗）1本','可分配武將訓練經驗120');
  if(name==='徐州劇情.js')text=text.replace('住宿後士氣恢復至 100。','住宿後恢復存活武將生命與計策值；死亡武將仍需復活丹。').replace("location.href='雲龍山場景預覽.html';","if(!SceneTest.holdNavigation('雲龍山場景預覽.html'))location.href='雲龍山場景預覽.html';");
  if(name==='徐州劇情.js'){
   // Install the late story hooks only in Swallow; the Defense source stays byte-for-byte intact.
   for(const [from,to] of [
    ['const grainScene=window.DongQuestUI?.scene(state.scene)', 'const grainScene=window.XuzhouReliefUI?.scene(state.scene)||window.DongQuestUI?.scene(state.scene)'],
    ['GrainQuestUI.augment(state.scene,points);','window.XuzhouReliefUI?.augment(state.scene,points);GrainQuestUI.augment(state.scene,points);'],
    ['function finish(action){if(window.DongQuestUI?.finish(action))return;', 'function finish(action){if(window.XuzhouReliefUI?.finish(action))return;if(window.DongQuestUI?.finish(action))return;'],
    ["if(emergency)choices.push(emergency);choices.push(['留下',()=>{}]);", "if(emergency)choices.push(emergency);const pingyuan=window.XuzhouReliefUI?.exitOption();if(pingyuan)choices.push(pingyuan);choices.push(['留下',()=>{}]);"],
    ['window.DongQuestUI?.install(questContext);', 'window.DongQuestUI?.install(questContext);window.XuzhouReliefUI?.install(questContext);']
   ]){
    if(text.split(from).length!==2)throw Error('徐州北門接入點不符：'+from);
    text=text.replace(from,to);
   }
  }
  fs.mkdirSync(path.dirname(path.join(out,name)),{recursive:true});fs.writeFileSync(path.join(out,name),text);
 }
 const passScripts=['汜水交鋒進度.js','汜水交鋒劇情.js','虎牢鏖戰進度.js','虎牢鏖戰劇情.js','討董章末劇情.js','白馬軍書劇情.js','白狼護民劇情.js','平原話別劇情.js','故城新難劇情.js','泗水撤民劇情.js','徐州交印劇情.js','小沛求宿劇情.js','下邳水門劇情.js','青梅聞雷劇情.js','衣帶出關劇情.js','徐州分道劇情.js','前路有故人劇情.js','城門三聲劇情.js','汝南再結援劇情.js','新野安民劇情.js','茅廬三訪劇情.js'];for(const name of passScripts)fs.copyFileSync(path.join(variant,name),path.join(out,name));
 const deps=['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','武將裝備.js','裝備戰鬥.js','武將升星需求資料.js','軍師計策值.js','吞食養成.js','吞食驛路資料.js','game.js','吞食行旅計策.js'];
 const tag=n=>'<script src="'+n+'"></script>';
 let html=source.replace(/<script\b[^>]*src="[^"]*"[^>]*><\/script>/g,'');
 html=html.replace('</body>','<script>window.SWALLOW_CAMPAIGN=true;</script>'+tag('shared/grain-route.js')+deps.map(tag).join('')+originals.filter(n=>n!=='shared/grain-route.js'&&!deps.includes(n)).map(tag).join('')+passScripts.map(tag).join('')+tag('任務成就.js')+tag('吞食銜接.js')+tag('吞食徐州.js')+tag('徐州劇情.js')+'</body>').replace('</head>','<script src="背景音樂.js" data-standalone="true" data-scene="story"></script></head>');
 fs.writeFileSync(path.join(out,'徐州劇情.html'),html);fs.writeFileSync(path.join(out,'黃巾前線入口.js'),transform(fs.readFileSync(path.join(root,'黃巾前線入口.js'),'utf8')));fs.writeFileSync(path.join(out,'黃巾前線.html'),html.replace('<title>徐州城</title>','<title>初戰黃巾</title>').replace(tag('徐州劇情.js'),tag('黃巾前線入口.js')+tag('徐州劇情.js')));fs.copyFileSync(path.join(variant,'吞食徐州.js'),path.join(out,'吞食徐州.js'));
 fs.writeFileSync(path.join(out,'漢軍會師入口.js'),transform(fs.readFileSync(path.join(root,'漢軍會師入口.js'),'utf8')));fs.writeFileSync(path.join(out,'漢軍會師.html'),html.replace('<title>徐州城</title>','<title>漢軍會師</title>').replace(tag('徐州劇情.js'),tag('漢軍會師入口.js')+tag('徐州劇情.js')));
 fs.writeFileSync(path.join(out,'討董會盟入口.js'),transform(fs.readFileSync(path.join(root,'討董會盟入口.js'),'utf8')));fs.writeFileSync(path.join(out,'討董會盟.html'),html.replace('<title>徐州城</title>','<title>討董會盟</title>').replace(tag('徐州劇情.js'),tag('討董會盟入口.js')+tag('徐州劇情.js')));
 fs.writeFileSync(path.join(out,'黃巾藏營.html'),html.replace('<title>徐州城</title>','<title>黃巾藏營</title>'));
 fs.copyFileSync(path.join(root,'宛城礦洞.css'),path.join(out,'宛城礦洞.css'));
 const scenes=['陳留城內-v1.png','討董聯軍營地-v1.png',"宛城礦洞/赤焰蘭-v1.png","宛城礦洞/寒露草-v1.png","宛城礦洞/凝元芝-v1.png","宛城礦洞/內洞水神-v1.png",...["宛城礦洞/礦洞入口-v1.png","宛城礦洞/舊礦道-v2.png","宛城礦洞/地下溪谷-v1.png","宛城礦洞/廢棄採掘場-v1.png","宛城礦洞/鐘乳洞-v1.png","宛城礦洞/石乳深窟-v1.png","宛城礦洞/內洞-v1.png","宛城礦洞/礦工休息所-v1.png","宛城礦洞/舊礦區-v1.png","宛城礦洞/北側礦洞-v1.png","宛城礦洞/西側礦洞-v1.png","宛城礦洞/水晶洞-v1.png","宛城礦洞/地下石窟-v2.png","宛城礦洞/地下層礦場-v1.png","宛城礦洞/不知名炎洞-v1.png","宛城礦洞/水火融洞-v1.png","宛城礦洞/不知名寒洞-v1.png","宛城礦洞/廢棄礦場-v1.png","宛城礦洞/廢水坑-v1.png"],'張角天雷插畫-v1.png','盧植囚車插畫-v1.png','黃巾將領鬆綁插畫-v1.png','宛城勸降插畫-v1.png','下曲陽縣城-v1.png','廣宗縣城-v2.png','宛城外圍-v1.png','宛城城門-v1.png','宛城城內-v1.png','漢軍驛道-v1.png','漢軍長社側翼-v1.png','長社縣城-v1.png','共用室內場景/縣衙-v1.png','黃巾前線營地-v1.png','黃巾前哨-v1.png','黃巾主營-v1.png','徐州城內城-v3-王宮役所對調.png','徐州城西-v1.png','曹豹家居室-v1.png','糜家居室-v1.png','藥師家居室-v1.png',...['役所','客棧','酒樓','武器店','防具店','道具店','編輯所','訓練店','驛站','城主府大堂一-v2-側通道','茶站'].map(n=>'共用室內場景/'+n+(n.includes('-v2-')?'':'-v1')+'.png')];
 // Reuse the published, provenance-verified q88 scene without placing the private original in the checkout or release.
 fs.copyFileSync(path.join(__dirname,'handbook-overlay','shu-scenes','sishui-approach.webp'),path.join(out,'汜水關前陣-v1.webp'));
 fs.copyFileSync(path.join(__dirname,'handbook-overlay','shu-scenes','hulao-approach.webp'),path.join(out,'虎牢關前陣-v1.webp'));
 for(const [source,name] of [["beiping.webp","北平城內-v1.webp"],["camp.webp","北平軍營-v1.webp"],["slope.webp","白狼坡-v1.webp"],["pingyuan.webp","平原城內-v1.webp"],["road.webp","平原驛道-v1.webp"],["north.webp","徐州北門-v1.webp"],["sishui.webp","泗水渡口-v1.webp"]])fs.copyFileSync(path.join(__dirname,"sishui-walkthrough","assets",source),path.join(out,name));
 fs.copyFileSync(path.join(__dirname,'handbook-world-scenes','xiaopei-town.webp'),path.join(out,'小沛城內-v1.webp'));
 fs.copyFileSync(path.join(__dirname,'handbook-overlay','shu-scenes','xiapi.webp'),path.join(out,'小沛至下邳交界-v1.webp'));
 const worldScenes=path.join(__dirname,'handbook-world-scenes');
 const gateArt=path.join(worldScenes,'xiapi-watergate.webp'), gateMeta=await sharp(gateArt).metadata();
 if(gateMeta.format!=='webp'||gateMeta.width!==1024||gateMeta.height!==1536)throw Error('下邳水門必須使用 1024×1536 專用 WebP');
 fs.copyFileSync(gateArt,path.join(out,'下邳水門-v1.webp'));
 await sharp(path.join(worldScenes,'originals','下邳城內-v1.png')).webp({quality:88,effort:5}).toFile(path.join(out,'下邳城內-v1.webp'));
 // Reuse the exact existing handbook art conversion, without adding or shipping an original PNG.
 await sharp(path.join(worldScenes,'originals','白門樓-v1.png')).webp({quality:88,effort:5}).toFile(path.join(out,'白門樓-v1.webp'));
 fs.copyFileSync(path.join(__dirname,'handbook-overlay','shu-scenes','xudu.webp'),path.join(out,'許都官署門前-v1.webp'));
 for(const [file,name] of [['xuchang-town.webp','許昌城內-v1.webp'],['xudu-plum-court.webp','許都青梅庭-v1.webp'],['xudu-outer-post.webp','許都外驛-v1.webp'],['xuzhou-outer-post.webp','徐州外驛-v1.webp'],['gucheng-approach.webp','古城驛道-v1.webp'],['gucheng-westgate.webp','古城西門外-v1.webp'],['gucheng-westgate-inner.webp','古城西門前庭-v1.webp'],['runan-camp.webp','汝南營地-v1.webp'],['xinye-country-road.webp','新野鄉路-v1.webp'],['longzhong-cottage.webp','隆中茅廬外-v1.webp'],['longzhong-hall.webp','隆中草堂-v1.webp']]){
  const source=path.join(worldScenes,file),meta=await sharp(source).metadata();
  if(meta.format!=='webp'||meta.width!==1024||meta.height!==1536)throw Error(name+' 必須使用 1024×1536 專用 WebP');
  fs.copyFileSync(source,path.join(out,name));
 }
 for(const name of scenes){const target=path.join(out,name.replace('.png','.webp'));fs.mkdirSync(path.dirname(target),{recursive:true});await sharp(path.join(root,name)).webp({quality:88,effort:5}).toFile(target);}
};
