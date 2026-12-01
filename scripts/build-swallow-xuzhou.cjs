const fs=require('fs'),path=require('path'),sharp=require('sharp');
module.exports=async function(out){
 const root=path.resolve(__dirname,'..'),variant=path.join(root,'variants/five-v-five');
 const source=fs.readFileSync(path.join(root,'徐州劇情.html'),'utf8');
 const excluded=new Set(['行旅等待.js','行旅等待介面.js','場景測試設定.js','場景重測.js','背景音樂.js','各城掃蕩.js','大地圖通行.js','三公緊急軍報.js','劇情士氣.js']);
 const originals=[...source.matchAll(/<script\b[^>]*src="([^"?]+)(?:[^"]*)"[^>]*><\/script>/g)].map(m=>m[1]).filter(n=>!excluded.has(n)&&n!=='徐州劇情.js');
 const transform=text=>text.replaceAll('three-kingdoms-','sgk-swallow-').replaceAll('.png','.webp');
 for(const name of [...originals,'徐州劇情.js']){
  let text=transform(fs.readFileSync(path.join(root,name),'utf8'));
  if(name==='徐州劇情.js')text=text.replace('住宿後士氣恢復至 100。','住宿後恢復存活武將生命與計策值；死亡武將仍需復活丹。').replace("location.href='雲龍山場景預覽.html';","if(!SceneTest.holdNavigation('雲龍山場景預覽.html'))location.href='雲龍山場景預覽.html';");
  fs.mkdirSync(path.dirname(path.join(out,name)),{recursive:true});fs.writeFileSync(path.join(out,name),text);
 }
 const deps=['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','武將裝備.js','裝備戰鬥.js','武將升星需求資料.js','軍師計策值.js','吞食養成.js','吞食驛路資料.js','game.js','吞食行旅計策.js'];
 const tag=n=>'<script src="'+n+'"></script>';
 let html=source.replace(/<script\b[^>]*src="[^"]*"[^>]*><\/script>/g,'');
 html=html.replace('</body>','<script>window.SWALLOW_CAMPAIGN=true;</script>'+tag('shared/grain-route.js')+deps.map(tag).join('')+originals.filter(n=>n!=='shared/grain-route.js').map(tag).join('')+tag('吞食銜接.js')+tag('吞食徐州.js')+tag('徐州劇情.js')+'</body>').replace('</head>','<script src="背景音樂.js" data-standalone="true" data-scene="story"></script></head>');
 fs.writeFileSync(path.join(out,'徐州劇情.html'),html);fs.copyFileSync(path.join(variant,'吞食徐州.js'),path.join(out,'吞食徐州.js'));
 const scenes=['徐州城內城-v3-王宮役所對調.png','徐州城西-v1.png','曹豹家居室-v1.png','糜家居室-v1.png','藥師家居室-v1.png',...['役所','客棧','酒樓','武器店','防具店','道具店','編輯所','訓練店','驛站','城主府大堂一-v2-側通道','茶站'].map(n=>'共用室內場景/'+n+(n.includes('-v2-')?'':'-v1')+'.png')];
 for(const name of scenes){const target=path.join(out,name.replace('.png','.webp'));fs.mkdirSync(path.dirname(target),{recursive:true});await sharp(path.join(root,name)).webp({quality:88,effort:5}).toFile(target);}
};
