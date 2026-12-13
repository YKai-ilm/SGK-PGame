const fs=require('fs'),path=require('path'),sharp=require('sharp');
module.exports=async function(out){
 const root=path.resolve(__dirname,'..'),variant=path.join(root,'variants/five-v-five');
 const vm=require('vm'),context={};context.window=context;vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'大地圖通行.js'),'utf8'),context);fs.writeFileSync(path.join(out,'吞食驛路資料.js'),'window.SwallowWorldNetwork='+JSON.stringify(context.WorldTravel.fareNetwork())+';');
 const scripts=['噬金鼠尋寶.js','桃園起兵.js','村東場景資料.js','村西場景資料.js','桃園首戰設定.js','村外進度.js','劇情軍資.js','劇情士氣.js','共用錢包.js','人物字卡樣式.js'];
 for(const name of scripts){let text=fs.readFileSync(path.join(root,name),'utf8').replaceAll('three-kingdoms-','sgk-swallow-').replaceAll('.png','.webp');
  if(name==='桃園起兵.js')text=text.replace("$('restart').onclick=", "$('restart').hidden=true;$('restart').onclick=").replace('state.scene=id;state.active=null;save();render();', 'window.SwallowCampaign?.travelSupply(state.scene,id);state.scene=id;state.active=null;save();render();').replace('全隊士氣恢復至100。','存活武將的生命與計策值已恢復。');
  fs.writeFileSync(path.join(out,name),text);
 }
 for(const name of ['桃園起兵.css','主介面流程.css','遊戲字體.css','場景物件.css'])fs.writeFileSync(path.join(out,name),fs.readFileSync(path.join(root,name),'utf8').replaceAll('.png','.webp'));
 for(const name of ['吞食行旅計策.js','吞食大地圖.js','吞食主頁.js','吞食銜接.js','吞食整備.js','吞食商城.js','吞食寶箱.js','吞食主頁.css','更新入口.html'])fs.copyFileSync(path.join(variant,name),path.join(out,name));
 for(const name of ['人物評定草案.js','武將品質草案.js','武將升星需求資料.js','羈絆規則.js','寶箱系統.js'])fs.copyFileSync(path.join(root,name),path.join(out,name));
 const home=fs.readFileSync(path.join(variant,'吞食主頁.html'),'utf8');for(const name of ['入口.html','主介面流程預覽.html'])fs.writeFileSync(path.join(out,name),home);
 // 沿用走防的手機外框，內容直接開啟吞食自己的主畫面。
 let phone=fs.readFileSync(path.join(root,'手機模擬.html'),'utf8')
  .replace('<title>iPhone 15 Pro Max｜手機外框預覽</title>','<title>三哥吞食｜手機直版模擬器</title>')
  .replace('<option value="battle">原有戰場</option>','')
  .replace('src="index.html"','src="主介面流程預覽.html"')
  .replace(/function previewSource\(direction\)\{[^\r\n]*\}/,"function previewSource(){return document.getElementById('previewPage').value==='story'?'桃園起兵.html':'主介面流程預覽.html';}")
  .replace(/function loadPreview\(\)\{[^\r\n]*\}/,"function loadPreview(){game.src=previewSource()+'?v='+Date.now();}")
  .replace("['ui','battle','story']","['ui','story']")
  .replace('手機內的遊戲預覽','三哥吞食手機預覽')
  .replace('sgk-pgame.pages.dev<br>','sgk-pgame.pages.dev/swallow/<br>');
 fs.writeFileSync(path.join(out,'手機模擬.html'),phone);
 let village=fs.readFileSync(path.join(root,'桃園起兵.html'),'utf8');village=village.replace(/<script\b[^>]*\bsrc="(?:行旅等待|行旅等待介面|場景測試設定|場景重測|背景音樂|各城掃蕩|大地圖通行)\.js[^" ]*"[^>]*><\/script>/g,'');
 village=village.replace('<script src="桃園起兵.js', '<script>window.SWALLOW_CAMPAIGN=true;</script><script src="shared/grain-route.js"></script><script src="人物評定草案.js"></script><script src="武將品質草案.js"></script><script src="測試角色.js"></script><script src="武將戰鬥能力資料.js"></script><script src="武將戰鬥換算.js"></script><script src="武將裝備.js"></script><script src="裝備戰鬥.js"></script><script src="武將升星需求資料.js"></script><script src="軍師計策值.js"></script><script src="吞食養成.js"></script><script src="吞食驛路資料.js"></script><script src="game.js"></script><script src="吞食行旅計策.js"></script><script src="吞食銜接.js"></script><script src="桃園起兵.js');fs.writeFileSync(path.join(out,'桃園起兵.html'),village);
 let world=fs.readFileSync(path.join(root,'三國大地圖.html'),'utf8').replace(/<script src="(?:行旅等待|行旅等待介面|共用錢包|大地圖通行)\.js"><\/script>/g,'');
 const dependencies='<script>window.SWALLOW_CAMPAIGN=true;</script>'+['shared/grain-route.js','人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','武將裝備.js','裝備戰鬥.js','武將升星需求資料.js','軍師計策值.js','吞食養成.js','吞食驛路資料.js','game.js','噬金鼠尋寶.js','吞食行旅計策.js','吞食大地圖.js'].map(name=>'<script src="'+name+'"></script>').join('');
 world=world.replace('<script src="三國大地圖預覽.js">',dependencies+'<script src="三國大地圖預覽.js">').replace('驛站與任務入口立即抵達','歸還計與任務入口立即抵達；縮地、煙遁可從行旅計策使用');fs.writeFileSync(path.join(out,'三國大地圖.html'),world);
 for(const name of ['三國大地圖預覽.css','三國大地圖預覽.js'])fs.copyFileSync(path.join(root,name),path.join(out,name));
 fs.copyFileSync(path.join(root,'三國大地圖-候選-v1.webp'),path.join(out,'三國大地圖-候選-v1.webp'));
 const images=['桃園結義插畫-v1.png','劉備家居室-v1.png','桃園村背景-無字牌-v1.png','桃源村東-v1.png','桃源村西-v1.png','村長家居室-v1.png','張飛家居室-v1.png','主城草地背景-v1.png','場景共用物件-v1.png'];
 for(const name of images)await sharp(path.join(root,name)).webp({quality:88,effort:5}).toFile(path.join(out,name.replace('.png','.webp')));
 await require('./build-swallow-xuzhou.cjs')(out);
 const yunlongScripts=['雲龍山探索.js','雲龍山劇情進度.js','雲龍山華陀對話.js','雲龍山救援.js','雲龍山遭遇.js'];
 for(const name of yunlongScripts){let text=fs.readFileSync(path.join(root,name),'utf8').replaceAll('three-kingdoms-','sgk-swallow-').replaceAll("'yunlong-return-scroll'","'sgk-swallow-yunlong-return-scroll'");
  if(name==='雲龍山遭遇.js')text=text.replace(/if\(!window\.SceneTest\?\.holdNavigation\('戰場直版\.html[^\n]+(?=},2000\);)/, "try{if(!FiveVFiveGame.read().battle)FiveVFiveGame.beginYunlong();else if(!FiveVFiveGame.read().battle.yunlong)throw Error('請先結束目前戰鬥');location.href='index.html?campaign=1';}catch(e){waiting=false;note(e.message);} ").replace('字卡經驗書（120經驗）','武將訓練經驗（120）');
  if(name==='雲龍山救援.js')text=text.replace('s.storyItems.letterXPBook120=(s.storyItems.letterXPBook120||0)+1;','s.chests??={};s.chests.story??={};s.chests.story.trainingXP=(s.chests.story.trainingXP||0)+120;');
  if(name==='雲龍山遭遇.js'&&!text.includes('FiveVFiveGame.beginYunlong()'))throw Error('雲龍山攔路戰入口未轉換');
  fs.writeFileSync(path.join(out,name),text);
 }
 let yunlong=fs.readFileSync(path.join(root,'雲龍山場景預覽.html'),'utf8').replace(/<script\b[^>]*src="(?:行旅等待|行旅等待介面|場景測試設定|場景重測|背景音樂)\.js"[^>]*><\/script>/g,'').replace(/<a href="(?:場景重測|行旅手冊)\.html[^\"]*">[^<]+<\/a>/g,'').replace('第四版已採用・上下滑動查看','華陀初現・上下滑動探索').replace('雲龍山縱向場景-v4.png','雲龍山縱向場景-v4.webp');
 const yunlongDeps=['shared/grain-route.js','人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','武將裝備.js','裝備戰鬥.js','武將升星需求資料.js','軍師計策值.js','吞食養成.js','吞食驛路資料.js','game.js','村東場景資料.js','吞食銜接.js'];
 yunlong=yunlong.replace('<script src="雲龍山探索.js">','<script>window.SWALLOW_CAMPAIGN=true;</script>'+yunlongDeps.map(n=>'<script src="'+n+'"></script>').join('')+'<script src="雲龍山探索.js">');
 fs.writeFileSync(path.join(out,'雲龍山場景預覽.html'),yunlong);
 fs.copyFileSync(path.join(root,'行囊袋.svg'),path.join(out,'行囊袋.svg'));
 await sharp(path.join(root,'雲龍山縱向場景-v4.png')).webp({quality:88,effort:5}).toFile(path.join(out,'雲龍山縱向場景-v4.webp'));
 fs.copyFileSync(path.join(root,'背景音樂.js'),path.join(out,'背景音樂.js'));
 fs.mkdirSync(path.join(out,'音樂'),{recursive:true});
 for(const name of ['主頁.mp3','劇情.mp3','戰鬥.mp3'])fs.copyFileSync(path.join(root,'音樂',name),path.join(out,'音樂',name));
 for(const [name,scene]of [['入口.html','home'],['主介面流程預覽.html','home'],['桃園起兵.html','story'],['三國大地圖.html','story'],['index.html','story']]){
  const target=path.join(out,name);fs.writeFileSync(target,fs.readFileSync(target,'utf8').replace('</head>',`<script src="背景音樂.js" data-standalone="true" data-scene="${scene}"></script></head>`));
 }
};
