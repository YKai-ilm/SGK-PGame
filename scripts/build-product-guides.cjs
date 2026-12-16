const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=function({root,out,guideOriginals,version}){
 const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'攻略版本資料.js'),'utf8'),ctx);
 const editions=ctx.window.GuideEditions,chapters=ctx.window.GuideChapterRows,files=[];
 const write=(relative,data)=>{const p=path.join(out,relative);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data);files.push(relative);};
 const shared=['劇情場景圖鑑.html','場景重測.html','宛城礦洞預覽.html','場景物件預覽.html','共用室內場景預覽.html','徐州城內城預覽.html','武器造型預覽.html','地形圖鑑.html','全武將能力複核.html'];
 const originals=new Map(guideOriginals);
 for(const n of shared)if(!originals.has(n)&&fs.existsSync(path.join(root,n)))originals.set(n,fs.readFileSync(path.join(root,n),'utf8').replaceAll('.png','.webp'));
 const catalog=fs.readFileSync(path.join(root,'場景重測.html'),'utf8');originals.set('場景重測.html',catalog);
 const html=(title,body)=>'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{margin:0;background:#f4f0e3;color:#294236;font:17px/1.8 system-ui}main{max-width:1080px;margin:auto;padding:24px}a{color:#285c50}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}.card,section{padding:18px;background:#fffdf4;border:1px solid #c6ceb7;border-radius:10px;margin:12px 0}.card{display:block;text-decoration:none}h1{font-size:32px}h2{font-size:24px}table{width:100%;min-width:640px;border-collapse:collapse}td,th{padding:10px;border-bottom:1px solid #c6ceb7;text-align:left}.scroll{overflow:auto}.status{color:#775126;font-weight:bold}nav a{margin-right:12px}[hidden]{display:none!important}</style></head><body><main><h1>'+title+'</h1>'+body+'</main></body></html>';
 const card=(name,title,status)=>'<a class="card" href="'+name+'"><strong>'+title+'</strong><br><span class="status">'+status+'</span></a>';
 const chapterTable=edition=>'<div class="scroll"><table><thead><tr><th>章節</th><th>名稱</th><th>本款狀態</th><th>內容</th></tr></thead><tbody>'+chapters.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[edition==='defense'?2:3]+'</td><td>'+r[4]+'</td></tr>').join('')+'</tbody></table></div>';
 const worker="self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(fetch(e.request,{cache:'no-store'}));});";
 // Each guide is a self-contained product directory, not a link into the other game.
 for(const [edition,cfg]of Object.entries(editions)){
  const prefix=edition==='defense'?'guide':'swallow/guide',gameRoot=edition==='defense'?out:path.join(out,'swallow');
  const pages=new Map();
  if(edition==='defense')for(const [name,body]of originals){if(!name.startsWith('三哥吞食'))pages.set(name,body);}
  else for(const name of [...shared,...cfg.exclusive])if(originals.has(name))pages.set(name,originals.get(name));
  // No tower-defense chapter prose, waves, morale or cooldown rules are copied into Swallow's current guide.
  if(edition==='swallow'){
   const descriptions={
    '漢軍會師攻略.html':['漢軍會師','初戰黃巾後依序拜會盧植、接應車隊、前往長社拜見皇甫嵩與朱儁，完成側翼戰與驛道探訊後赴南陽軍前。使用吞食回合制戰鬥；未列走防波次或援軍秒數。'],
    '宛城討伐攻略.html':['宛城討伐與勸降書','朱儁提到陳太爺曾救過韓忠。進十九區礦洞找到父子，往深處擊敗趙弘，取得萬年石乳交回陳太爺，換親筆勸降書。劇情城門首戰為韓忠與四名士兵；勝後持書可招降，無書接續攻城。取得書後先播放勸降畫，再接投降對話。礦工休息所可向守棚礦工領一次補給，石乳事件推進後可再領一次；每份最多恢復存活隊員35%生命上限及隊伍25%計策值上限，不復活，也不消除遇敵。'],
    '廣宗討伐攻略.html':['廣宗討伐','宛城覆命後北上，首攻與黎明奇襲依劇情條件分流。擊敗張梁後作處置選擇，完成回報後開放下曲陽軍報。'],
    '下曲陽討伐攻略.html':['下曲陽討伐','先查訪城外居民與鄉民，再迎戰張寶及守軍。戰後處置張寶、回廣宗覆命，再向徐州陶謙回報完成第三章。完成後再與陶謙交談，接續4-1出征軍令。'],
    '檄文再起攻略.html':['4-1 檄文再起','第三章完成並向陶謙覆命後，再交談領取出征軍令。經徐州出口任務或大地圖進入陳留，找接待軍吏登記，再由出口進聯軍營地。依序拜會公孫瓚、曹操、袁紹；領令後完成4-1，可至成就領玩家碎片10片。'],
    '接應先鋒攻略.html':['4-2 接應先鋒','完成會盟後向軍需吏領令，經營地出口前往接應前線。先與斥候交談，再以五人回合制迎戰董軍刀兵、槍兵、弓兵、騎兵與追擊將領。兵卒10級、追擊將領11級；失敗或撤退可整備重試，勝利才可與孫堅交接。交接後返回軍需吏覆命，取得金幣320與可分配武將訓練經驗120，成就另領玩家碎片10片。戰鬥另按擊敗敵軍結算經驗與金幣；不能重複領取覆命獎勵。完成覆命後，可向袁紹領汜水軍令，接續4-3。'],
    '城鎮商店攻略.html':['吞食商店與補給','各城依吞食陣營劇情與地區進度供貨，同類武器只售當期款；基本馬按劇情分配，高階馬不統一出售。回神丹40金幣、凝神丹150金幣、還神丹400金幣；清泉恢復30%計策值，靈泉70%；野外帳篷350金幣，非戰鬥使用，補滿存活武將生命及隊伍計策值。護身煙在可撤退戰鬥中無損撤退，復活丹恢復目標50%生命。'],
    '養成與戰鬥攻略.html':['吞食養成與戰鬥','武將以戰鬥經驗升級，軍師支援亦參與經驗分配。武技使用怒氣、計策消耗隊伍計策值。基本暴擊率為6.25%＋敏捷×0.15個百分點，再加裝備加成；回合先後依出手速度。進城後可在編輯所開啟「軍備 → 武將裝備」就地換裝。換裝即時保存；未按確認的軍陣不會一併保存，關閉即可回編輯所。詳細武技、技能解鎖與計策條件以本手冊對應表格為準。']
   };
   for(const [name,[title,text]]of Object.entries(descriptions))pages.set(name,html(title,'<p>已實裝・三哥吞食專用</p><p>'+text+'</p><p><a href="場景重測.html">開啟本款互動劇情模擬</a></p>'));
  }
  pages.set('劇情進度與規劃.html',html(cfg.name+'・劇情進度與規劃','<p>此表只表示本款遊戲狀態。「規劃中」或「待實裝」不提供正式遊玩入口。</p>'+chapterTable(edition)));
  pages.set('副章節劇情.html',html(cfg.name+'・副章節','<div id="chapterDetail"></div><script>const rows='+JSON.stringify(chapters)+',id=new URLSearchParams(location.search).get("id"),row=rows.find(r=>r[0]===id);const box=document.getElementById("chapterDetail");if(row){const title=document.createElement("h2"),status=document.createElement("p"),desc=document.createElement("p");title.textContent=row[0]+"・"+row[1];status.textContent=row['+(edition==='defense'?2:3)+'];desc.textContent=row[4];box.append(title,status,desc);}else box.textContent="此副章節的詳細整理尚未完成，請查看本款章節狀態表。";</script>'+chapterTable(edition)));
  // Split existing shop prose, keeping the full current stock/prices of each product.
  if(originals.has('城鎮商店攻略.html')){
   let shop=originals.get('城鎮商店攻略.html');
   if(edition==='defense')shop=shop.replace(/<h2>吞食：區域戰鬥收入與補給<\/h2>[\s\S]*?(?=<h2>走防：)/,'').replace(/<section id="sp-supplies">[\s\S]*?<\/section>/,'').replace('走防與吞食共用商品與裝備效果，金幣、背包和劇情進度分開保存。','本頁列出走防的商品、裝備與供貨規則。').replaceAll('走防與吞食皆採','走防採').replaceAll('走防與吞食的實際通行模組','本款實際通行模組').replace('走防作用於普攻攻速，吞食作用於出手速度','作用於普攻攻速').replace('門檻與吞食相同','門檻').replace('吞食價格為60／10／30金幣，走防為100／20／60金幣，效果沿用兩種玩法各自既定規則。','價格依序為100／20／60金幣，沿用走防道具效果。');
   else shop=shop.replace(/<h2>走防：當地商店低機率掉落<\/h2>[\s\S]*?(?=<h2>共通消耗品)/,'').replace('走防與吞食共用商品與裝備效果，金幣、背包和劇情進度分開保存。','本頁只列三哥吞食的商品、裝備與供貨規則。').replaceAll('走防與吞食皆採','吞食採').replaceAll('走防與吞食的實際通行模組','本款實際通行模組').replace('走防作用於普攻攻速，吞食作用於出手速度','作用於出手速度').replace('走防仍採自己的波數獎勵，不套用吞食掉落。','').replace('吞食價格為60／10／30金幣，走防為100／20／60金幣，效果沿用兩種玩法各自既定規則。','價格依序為60／10／30金幣，沿用吞食道具效果。').replace('這批效果僅用於三哥吞食，走防的道具與商店不變。','以上為三哥吞食已實裝的補給規則。赤心丹恢復至少100點或生命上限15%，銅仙丹至少180點或28%，各取較高且不超過缺血量；兩者不復活，戰鬥與行旅使用相同算法。');

   if(edition==='swallow')shop=shop.replace('</main>','<section id="selling"><h2>出售一般物品</h2><p>六城的武器店、防具店及道具店都有「出售物品」。點選物品後會先顯示件數與回收金額，確認才扣庫存及入帳。正常上架商品以最低買價半價收購（向下取整）；只有常見補給、一般商店裝備或一般區域掉落可售，任務道具、特殊裝備及已穿戴裝備不收購。</p></section></main>');
   pages.set('城鎮商店攻略.html',shop);
  }
  if(edition==='defense'&&pages.has('裝備道具建議清單.html'))pages.set('裝備道具建議清單.html',pages.get('裝備道具建議清單.html').replace(/<section[^>]*><h2>(?:三哥吞食|吞食)[\s\S]*?<\/section>/g,'').replace('走防與吞食的已開放道具店共用基本清單','走防的已開放道具店使用基本清單').replace(/<p>吞食復活丹[\s\S]*?<\/p>/,'<p>走防復活丹從已陣亡武將中隨機復活一員，恢復50%生命並放入招募區；護身煙維持3秒保護效果。</p>'));
  let sceneCards=card('場景重測.html?scene=wan-mouse-treasure','噬金鼠尋寶・拾取前後清單','已實裝・本款獨立模擬')+card('場景重測.html?scene=wan-water-god','內洞許願池・水神全分支','已實裝・本款獨立模擬')+card('劇情場景圖鑑.html','場景圖鑑','按本款實裝／規劃分類')+card('場景重測.html','互動劇情模擬','獨立測試存檔；不進入正式戰鬥')+card('宛城礦洞預覽.html','宛城礦洞十九區','已實裝・路線與探索')+card('漢軍會師攻略.html','漢軍會師','已實裝')+card('宛城討伐攻略.html','宛城討伐','已實裝')+card('廣宗討伐攻略.html','廣宗討伐','已實裝')+card('下曲陽討伐攻略.html','下曲陽討伐','已實裝');
  sceneCards+=card('檄文再起攻略.html','4-1 檄文再起','已實裝')+card('接應先鋒攻略.html','4-2 接應先鋒','已實裝');
  const section=(id,title,body)=>'<section id="'+id+'"><h2>'+title+'</h2>'+body+'</section>';
  const choose=(names)=>'<div class="grid">'+names.filter(n=>pages.has(n)).map(n=>card(n,n.replace('.html',''),/建議|試算|候選|提案|規劃|草案|設計/.test(n)?'設計參考／不代表已實裝':'本款資料')).join('')+'</div>';
  const archive=[...pages.keys()].filter(n=>/試算|候選|提案|規劃|設計|驗算/.test(n)&&n!=='劇情進度與規劃.html');
  pages.set('行旅手冊.html',html(cfg.name+'・行旅手冊','<p>'+cfg.battle+'｜本款主線已接入至 <strong>'+cfg.last+'</strong>。</p><nav>'+['scenes','heroes','items','growth','battle','archive'].map((id,i)=>'<a href="#'+id+'">'+['場景與劇情','武將','裝備道具','養成','戰鬥展示','規劃紀錄'][i]+'</a>').join('')+'</nav>'+section('scenes','場景與劇情','<div class="grid">'+sceneCards+'</div>')+section('heroes','武將',choose(edition==='swallow'?['三哥吞食武將技能表.html','三哥吞食劇情編隊表.html']:['全武將技能總覽.html','全武將能力複核.html','單字卡能力設定.html']))+section('items','裝備與道具',choose(['城鎮商店攻略.html',...(edition==='defense'?['裝備道具建議清單.html']:[]),'武器造型預覽.html']))+section('growth','養成',choose(edition==='swallow'?['養成與戰鬥攻略.html']:['玩家武將攻略.html','寶箱規則制定表.html','養成戰鬥對照.html']))+section('battle','戰鬥規則與展示','<ul>'+cfg.rules.map(r=>'<li>'+r+'</li>').join('')+'</ul>'+choose(edition==='swallow'?['三哥吞食計策攻略.html','三哥吞食計策效果展示.html','三哥吞食武技效果展示.html']:['武器技能展示.html','各城掃蕩攻略.html','地形圖鑑.html']))+section('archive','實裝進度與規劃',card('劇情進度與規劃.html','章節狀態表','已實裝與未實裝分列')+chapterTable(edition)+choose(archive))));
  // The scenario UI executes this product's real scene scripts in isolated storage.
  const setupContext={window:{}};setupContext.window=setupContext;vm.runInNewContext(fs.readFileSync(path.join(root,'場景測試設定.js'),'utf8'),setupContext);
  const sceneFiles=new Set(Object.values(setupContext.SceneTestScenes).map(r=>r.url));
  sceneFiles.add('討董會盟.html');
  for(const name of sceneFiles){const p=path.join(gameRoot,name);if(fs.existsSync(p))pages.set(name,fs.readFileSync(p,'utf8'));}
  const names=[...pages.keys()];
  const boot=`<base href="./"><script>window.GUIDE_VERSION=${JSON.stringify(version)};window.GUIDE_EDITION=${JSON.stringify(edition)};window.GUIDE_PAGES=${JSON.stringify(names)};</script><script src="攻略版本資料.js"></script><script src="攻略獨立介面.js"></script><script src="攻略模擬配接.js"></script><script src="場景測試設定.js"></script><script src="場景重測.js"></script>`;
  const sources=new Map();
  function inventory(dir,relative=''){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(['guide','swallow','mountain','tools'].includes(e.name)&&!relative)continue;const rel=relative+e.name;if(e.isDirectory())inventory(path.join(dir,e.name),rel+'/');else if(!rel.endsWith('.html')&&!['sw.js','offline-manifest.json','manifest.webmanifest','app-version.js','更新.js'].includes(rel))sources.set(rel,path.join(dir,e.name));}}
  inventory(out);if(edition==='swallow')inventory(gameRoot);
  const overrides=['攻略版本資料.js','攻略獨立介面.js','攻略模擬配接.js','場景測試設定.js','場景重測.js'];for(const name of overrides)sources.set(name,path.join(root,name));
  const emitted=new Set(),queue=[];
  const scan=text=>{for(const [name,p]of sources)if(!emitted.has(name)&&text.includes(name)){emitted.add(name);queue.push(name);}};
  function transform(name,text){
   text=text.replaceAll('.png','.webp');
   if(name==='行旅手冊導覽.js')return '// Product navigation is injected by the independent guide builder.';
   if(name==='場景測試設定.js')text+=`\nfor(const [id,scene,group]of [['dong-order','城主府','討董會盟'],['dong-city','陳留','陳留'],['dong-camp','聯軍營地','討董會盟'],['dong-relief','接應前線','討董會盟']]){SceneTestScenes[id]={name:scene,scene,group,stage:id==='dong-order'?'dong-ready':id==='dong-camp'?'dong-registered':id==='dong-relief'?'dong-relief-ordered':'dong-ordered',engine:'xuzhou',url:id==='dong-order'?'徐州劇情.html':'討董會盟.html'};if(id!=='dong-order')SceneTestGuideIDs[scene]=id;}for(const label of ['役所','城主府','驛站','客棧','道具鋪','武器鋪','防具鋪','編輯所']){const scene='陳留・'+label,id='dong-city-'+label;SceneTestScenes[id]={name:scene,scene,group:'陳留',stage:'dong-ordered',engine:'xuzhou',url:'討董會盟.html'};SceneTestGuideIDs[scene]=id;}`;
   if(name==='場景重測.js'){
    text=text.replace('function conditions(){',"stages.xuzhou.push(...GuideSimulation.dongStages);for(const id of Object.keys(routes).filter(id=>id.startsWith('dong-')))sceneConditions[id]={stages:GuideSimulation.dongStages.map(x=>x[0])};function conditions(){");
    text=text.replace('const objects={[mainKey]:p',"if(stage.startsWith('dong-'))GuideSimulation.seedDong(p,stage);const objects={[mainKey]:p");
   }
   if(edition==='swallow'){
    if(name==='場景重測.js'){
     text=text.replaceAll('three-kingdoms-','sgk-swallow-');
     text=text.replace('const r=read();r.stage=stage;',"localStorage.setItem('sgk-guide-seed',JSON.stringify({profile:p,scene:route.scene}));const r=read();r.stage=stage;");
     text=text.replace('win.disabled=!!storeObject(mainKey)[reward[1]]','win.disabled=!!FiveVFiveGame.read()[reward[1]]');
     text=text.replace('q=p.caveWaterGod||{}', 'q=window.FiveVFiveGame?.read().caveWaterGod||p.caveWaterGod||{}');
     text=text.replace("const p=storeObject(mainKey);if(window.EncounterRules[reward[0]](p,'guide-treasure-'+r.id)){saveObject(mainKey,p);location.reload();}","const g=FiveVFiveGame,p=g.read();if(window.EncounterRules[reward[0]](p,'guide-treasure-'+r.id,'items')){localStorage.setItem(g.key,JSON.stringify(p));if(reward[1]==='zhaoCaveVictory'){const profile=storeObject(mainKey);profile.storyEvents.wancheng.zhaoCaveWon=true;saveObject(mainKey,profile);}location.reload();}");
    }
    if(name==='吞食徐州.js'||name==='吞食銜接.js'){
     text=text.replaceAll('window.SceneTest={','if(!window.SceneTest?.active())window.SceneTest={');
     text=text.replace("if(current.journey||FiveVFiveGame.worldCurrent(current)!=='桃源村')", "if(!window.SceneTest?.active()&&(current.journey||FiveVFiveGame.worldCurrent(current)!=='桃源村'))");
     text=text.replace("const s=g.read();if(s.battle)location.replace", "const s=g.read();if(!window.SceneTest?.active()){if(s.battle)location.replace").replace("location.replace('三國大地圖.html');\n})();","location.replace('三國大地圖.html');}\n})();");
    }
    if(name==='噬金鼠尋寶.js')text=text.replace('sceneTreasures(scene,p,p,false)','sceneTreasures(scene,p,FiveVFiveGame.read(),true)');
    if(name==='吞食武技效果展示.js')text=text.replaceAll('swallow/','../');
   }
   if(name==='劇情場景圖鑑.js'){
    text=text.replace("const groups=", "for(const s of scenes){s.status=GuideSceneStatus(s);if(s.status.includes('未實裝')||s.status.includes('尚未接入')){delete SceneTestGuideIDs[s.id];s.previewOnly=true;}if(['陳留','討董會盟'].includes(s.group))s.guide=GUIDE_EDITION==='swallow'?'4-1會盟與4-2接應已實裝；接應採五人回合制，戰勝後找孫堅交接，再回營覆命。':'本段場景與劇情已接入走防，可使用本款互動模擬。';}\nconst groups=");
    text=text.replaceAll('走防第4章城鎮；吞食尚未接入','第四章城鎮・已實裝').replaceAll('走防4-1與4-2已接入；吞食與互動模擬待接入','4-1、4-2 已實裝').replaceAll('走防已接入；吞食與互動模擬待接入','已實裝');
    text=text.replace("let filter='全部',restoreDetails=[];", "let filter='全部',restoreDetails=[],statusFilter='全部';const statusBar=document.createElement('nav');statusBar.id='guideStatusFilters';for(const label of ['全部','已實裝','規劃中','素材預覽']){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{statusFilter=label;render();};statusBar.append(b);}$('filters').before(statusBar);");
    text=text.replace("shown=scenes.filter(s=>", "shown=scenes.filter(s=>(statusFilter==='全部'||(statusFilter==='已實裝'?s.status==='已實裝':statusFilter==='素材預覽'?/素材/.test(s.status):/規劃|尚未接入/.test(s.status)&&!/素材/.test(s.status)))&&");
   }
   return text;
  }
  for(const [name,original]of pages){
   let body=original.replace(/<base\b[^>]*>/gi,'').replace(/<script\b[^>]*src=["'][^"']*(?:手機執行環境|離線資料狀態|完整存檔|app-version|背景音樂|本機版本|本機自動更新|場景重測|場景測試設定|更新|行旅手冊導覽)\.js[^"']*["'][^>]*>\s*<\/script>/gi,'');
   body=body.replace(/<link\b[^>]*rel=["'](?:manifest|apple-touch-icon)["'][^>]*>/gi,'');
   body=body.replaceAll('.png','.webp');
   if(edition==='swallow')body=body.replaceAll('src="swallow/','src="../');
   if(sceneFiles.has(name))body=body.replace('<script src="game.js"></script>','<script src="game.js"></script><script>GuideSimulation.prepare();</script>');
   const status=sceneFiles.has(name)?'互動模擬・只讀寫本款測試存檔；戰鬥入口僅提示，不進入正式戰鬥。':/提案|試算|規劃|設計|候選|驗算/.test(name)&&name!=='劇情進度與規劃.html'?'規劃／歷史設計參考；不代表已實裝，實際狀態以本款章節表為準。':null;
   const directGuard=sceneFiles.has(name)?'<script>if(!SceneTest.active()){const route=Object.entries(SceneTest.routes).find(([,r])=>r.url==='+JSON.stringify(name)+');if(route)SceneTest.start(route[0]);}</script>':'';
   const pageBoot=boot+directGuard+(status?'<script>window.GUIDE_PAGE_STATUS='+JSON.stringify(status)+'</script>':'');
   if(/<head\b/i.test(body))body=body.replace(/<head([^>]*)>/i,'<head$1>'+pageBoot);
   else if(/<html\b/i.test(body))body=body.replace(/<html([^>]*)>/i,'<html$1><head>'+pageBoot+'</head>');
   else body='<!doctype html><html><head>'+pageBoot+'</head><body>'+body+'</body></html>';
   if(edition==='defense')body=body.replace(/<section\b[^>]*id="sp-supplies"[\s\S]*?<\/section>/g,'');
   write(prefix+'/'+name,body);scan(body);
  }
  while(queue.length){const name=queue.shift(),p=sources.get(name);let data=fs.readFileSync(p);if(/\.(js|css|json)$/.test(name)){data=Buffer.from(transform(name,data.toString()));scan(data.toString());}write(prefix+'/'+name,data);}
  write(prefix+'/version.json',JSON.stringify({version,edition,pages:names}));write(prefix+'/product-manifest.json',JSON.stringify({edition,name:cfg.name,pages:names,chapters:chapters.map(r=>({id:r[0],name:r[1],status:r[edition==='defense'?2:3]}))},null,2));write(prefix+'/sw.js',worker);
  // Explicit legacy links stay within their product; unavailable pages return to its own manual.
  for(const name of new Set([...originals.keys(),'行旅手冊.html','劇情場景圖鑑.html','場景重測.html'])){
   const target='guide/'+encodeURIComponent(pages.has(name)?name:'行旅手冊.html');const relative=(edition==='swallow'?'swallow/':'')+name;
   write(relative,'<!doctype html><meta charset="utf-8"><title>'+cfg.name+'・攻略</title><script>location.replace('+JSON.stringify(target)+'+location.search+location.hash)</script><a href="'+target+'">開啟'+cfg.name+'行旅手冊</a>');
  }
  if(edition==='defense')for(const name of editions.swallow.exclusive){
   const alias=target=>'<!doctype html><meta charset="utf-8"><title>吞食攻略已搬遷</title><script>location.replace('+JSON.stringify(target)+'+location.search+location.hash)</script>';
   write('guide/'+name,alias('../swallow/guide/'+encodeURIComponent(name)));
   write(name,alias('swallow/guide/'+encodeURIComponent(name)));
  }
 }
 return files;
};
