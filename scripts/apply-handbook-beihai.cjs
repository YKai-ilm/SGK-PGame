'use strict';
const fs=require('fs'),path=require('path'),D=require('../variants/five-v-five/北海經典資料.js'),{names}=require('./prepare-beihai-assets.cjs'),root=path.resolve(__dirname,'..');
const world=require('./peripheral-town-catalog.cjs').towns;
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow'),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,v)=>fs.writeFileSync(path.join(dir,n),v);
 const copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 for(const n of ['北海經典資料.js','北海經典劇情.js','周邊城池資料.js','共用室內場景資料.js','經典事件演出.js','經典事件演出.css','平原驛道-v1.webp','徐州北門-v1.webp','村長家居室-v1.webp',...Object.values(D.images)])copy(path.join(game,n),n);
 for(const n of fs.readdirSync(path.join(game,'共用室內場景')).filter(n=>n.endsWith('.webp')))copy(path.join(game,'共用室內場景',n),'共用室內場景/'+n);
 for(const n of names)copy(path.join(game,'北海經典',n+'.webp'),'北海經典/'+n+'.webp');
 copy(path.join(__dirname,'beihai-episode/simulation.js'),'北海重測.js');copy(path.join(__dirname,'beihai-episode/isolation.js'),'北海重測隔離.js');
 write('北海經典互動模擬.html',fs.readFileSync(path.join(__dirname,'beihai-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>').replace('href="蜀線第5章攻略.html"',edition==='swallow'?'href="蜀線第5章攻略.html"':'href="副章節劇情.html?id=5-3"'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',catalog={},rows=[];
 const town=world.find(t=>t.id==='beihai');
 for(const[n,img]of Object.entries(D.images)){
  const id='beihai-classic-'+n,points=n===D.town?town.points.map(([name,x,y,target])=>({name,x,y,kind:target==='exit'?'exit':'place',note:'可進入並由「離開」原路返回。'})):[{name:'離開',x:50,y:n===D.gate?94:91,kind:'exit',note:n===D.gate?'回平原驛道':'回北海城內'}];
  if(n===D.gate)points.push({name:'迎敵',x:53,y:51,kind:'event',conditional:true,note:'聽完太史慈查敵後可開戰；勝利仍須問守門軍士。'},{name:'進入北海',x:50,y:32,kind:'place',conditional:true,note:'本次解圍勝利並聽完守門軍士後出現。'});
  for(const s of D.steps.filter(s=>s.scene===n))points.push({name:s.label,x:s.at[0],y:s.at[1],kind:'npc',conditional:true,note:s.lines.map(l=>l.join('：')).join('／')});catalog[id]={points};
  rows.push({id,name:n,image:img,group:'北海',status,continuationStages:['5-3','6-1'],continuationKind:'place',beihaiPreview:true,desc:n===D.hall?'入城後在太守府見孔融，接糜竺徐州求援，太史慈辭行；沿用既有室內。':n===D.town?'沿用北海城內原圖，店鋪、役所、驛站、客棧、民居及太守府均有入口與返回。':'可走的南門外景；查敵、迎戰與入城分步，退敗仍可回平原整備。',guide:'平原求援 → 南門解圍 → 太守府交接 → 原路回平原 → 赴徐州。'});
 }
 rows.push({id:'beihai-classic-art',name:'太史慈突圍求援',image:D.art,group:'北海',status,continuationStages:['5-3','6-1'],continuationKind:'story',beihaiPreview:true,atlasEventImage:true,desc:'手機直版黑影事件圖；以騎射、單騎與縱深圍軍呈現突圍，另有可走南門及城內。',guide:'平原驛道初見太史慈時播放。'});
 let atlas=read('劇情場景圖鑑.js').replace('(s.huarongPreview?', '(s.beihaiPreview?\'<a href="北海經典互動模擬.html">進入北海連續重測 →</a>\':s.huarongPreview?');
 const roadPoints=D.steps.filter(s=>s.scene===D.road).map(s=>({name:s.label,x:s.at[0],y:s.at[1],kind:'npc',conditional:true,note:s.lines.map(l=>l.join('：')).join('／')})).concat([{name:'北海南門',x:82,y:65,kind:'place',conditional:true,note:'聽完太史慈求援與劉備商議後開放；可原路返回。'}]);
 atlas=atlas.replace('const atlasNavigation=','scenes.push(...'+JSON.stringify(rows)+');Object.assign(laterAtlasCatalog,'+JSON.stringify(catalog)+');laterAtlasCatalog["pingyuan-road-atlas"]??={points:[{name:"離開",x:23,y:69,kind:"exit",note:"返回平原城"}]};if(!scenes.some(s=>s.id==="pingyuan-road-atlas"))scenes.push({id:"pingyuan-road-atlas",name:"平原驛道",image:"平原驛道-v1.webp",group:"北地結援",status:'+JSON.stringify(status)+',continuationStages:["5-3","6-1"],continuationKind:"story",desc:"平原話別後，太史慈來求援；循北海南門往返。",guide:"北海交接完畢後可赴徐州。"});laterAtlasCatalog["pingyuan-road-atlas"].points.push(...'+JSON.stringify(roadPoints)+');scenes.find(s=>s.id==="pingyuan-road-atlas").beihaiPreview=true;LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\nconst atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const body='<section id="beihai-rescue"><h3>北海救孔融・太史慈突圍</h3><p><strong>'+status+'</strong>。接在平原話別與徐州救難之間。</p><ol><li>平原驛道聽太史慈求援、再與劉備商議，才開北海南門路口。</li><li>南門外問太史慈查敵，可回平原整備；迎戰管亥與四名黃巾圍軍。退敗不開城，仍可重試。</li><li>勝利留在南門外，問守門軍士後自行入城。城內沿用北海既有配置，商店、客棧、編輯所及日常役所保留原功能。</li><li>進太守府，依序見孔融、糜竺、太史慈，讀完最後一句才完成交接。太史慈回家報平安，不自動加入隊伍。</li><li>由太守府「離開」回城內，再由南門原路回平原驛道，選「赴徐州」接續原第6章。</li></ol><p>更新前已完成平原話別的舊檔保留原徐州通行；尚未進徐州者可自願補看北海，已進行第6章以後不回退。正式戰鬥沿用原金幣、經驗及武將掉落規則，不另重發通關物品。</p><p><a href="北海經典互動模擬.html">進入北海連續重測</a> · <a href="非劇情城池.html">城內設施與往返</a></p><p>故事取自小說橋段：<a href="https://zh.wikisource.org/zh-hant/三國演義/第011回">《三國演義》第十一回</a>。</p></section>';
 for(const ch of [5,6]){const n='蜀線第'+ch+'章攻略.html';if(fs.existsSync(path.join(dir,n)))write(n,read(n).replace('</main>',body+'</main>'));}
 write('副章節劇情.html',read('副章節劇情.html').replace('</body>','<script>if(["5-3","6-1"].includes(new URLSearchParams(location.search).get("id"))){const p=document.createElement("section");p.innerHTML='+JSON.stringify(body)+';document.querySelector("main").append(p);}</script></body>'));
 if(edition==='swallow')for(const n of ['蜀線第5章攻略.html','蜀線第6章攻略.html','副章節劇情.html'])write(n,read(n).replaceAll('收到口信才完成本節。可從平原驛道再確認赴徐州；本節不發固定獎勵，也不新增大地圖捷徑。','收到口信後，在平原驛道接太史慈求援，完成北海解圍與太守府交接，再由原路回來確認赴徐州；更新前已接信的舊檔保留原通行。').replaceAll('在平原驛道從驛卒接到口信後，自行確認赴徐州，先抵達原徐州內城；也可稍後再出發。','新流程先接平原驛道的北海求援，完成北海解圍及太守府交接，再回驛道確認赴徐州，先抵原徐州內城；舊檔通行保留，也可稍後出發。'));
 write('場景重測.html',read('場景重測.html').replace('<div id="scenes">','<p><a href="北海經典互動模擬.html">北海救孔融・平原至徐州連續重測</a></p><div id="scenes">'));
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</body>','<h2>北海救孔融</h2><a href="北海經典互動模擬.html">進入北海連續重測</a>'+names.map(n=>'<figure><img loading="lazy" src="北海經典/'+n+'.webp" alt="'+n+'" style="max-width:100%;max-height:680px;width:auto;height:auto"><figcaption>'+n+'</figcaption></figure>').join('')+'</body>'));
 if(fs.existsSync(path.join(dir,'廣宗討伐攻略.html')))write('廣宗討伐攻略.html',read('廣宗討伐攻略.html').replace('</body>','<section><h2>廣宗入口與往返</h2><p>領到討伐三張軍令後，在南陽軍前點「離開」，選「任務：前往廣宗軍前」。由盧植軍營可到廣宗外圍，再點「離開」前往軍前；軍前也能原路回外圍。尚未領軍令時不開軍前路口；廣宗城內仍要收復後才開放。</p></section></body>'));
}
console.log('Beihai: portrait art, real city and hall, seven receipts, isolated two-edition simulation and Guangzong route guide.');
