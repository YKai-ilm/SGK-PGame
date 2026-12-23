'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');
const D=require('../variants/five-v-five/轅門經典資料.js'),{names}=require('./prepare-yuanmen-assets.cjs');
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 const copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 for(const n of ['轅門經典資料.js','小沛求宿劇情.js','小沛城內-v1.webp','小沛至下邳交界-v1.webp','平原驛道-v1.webp','共用室內場景/客棧-v1.webp'])copy(path.join(game,n),n);
 for(const n of names)copy(path.join(game,'轅門經典',n+'.webp'),'轅門經典/'+n+'.webp');
 copy(path.join(__dirname,'yuanmen-episode/isolation.js'),'轅門重測隔離.js');copy(path.join(__dirname,'yuanmen-episode/simulation.js'),'轅門重測.js');
 write('轅門經典互動模擬.html',fs.readFileSync(path.join(__dirname,'yuanmen-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',catalog={};
 const rows=names.map((n,i)=>({id:'yuanmen-'+n,name:n.replace('-v1',''),image:'轅門經典/'+n+'.webp',group:'小沛',status,continuationStages:['7-1'],continuationKind:'story',yuanmenPreview:true,preview:'轅門經典互動模擬.html',npc:i<2?'劉備、呂布、紀靈、軍士':'呂布、紀靈',desc:i<2?'可走場景：小沛城內 ↔ 議和轅門 ↔ 中軍帳；由原出口往返。':'事件插畫：隨射戟對話顯示，不代替可走場景。',guide:'徐州易主後暫居小沛 → 求援 → 入帳議和立約 → 出帳射戟 → 紀靈撤兵 → 回帳登記 → 回小沛。'}));
 for(const [i,scene]of [D.field,D.tent].entries()){
  const id='yuanmen-'+names[i],points=D.steps.filter(s=>s.scene===scene).map(s=>({name:s.label,x:s.x,y:s.y,note:s.lines.map(l=>l.join('：')).join('／'),conditional:true,kind:'event'}));
  points.push({name:'離開',x:50,y:91,note:i?'原路回議和轅門。':'原路回小沛城內。',kind:'exit'});
  if(!i)points.push({name:'中軍帳',x:23,y:42,note:'從左側帳門進入議和室內，立約後由同門出帳射戟。',kind:'place'});
  catalog[id]={points};
 }
 let atlas=read('劇情場景圖鑑.js');atlas=atlas.replace('(s.classicPreview?', '(s.yuanmenPreview?\'<a href="轅門經典互動模擬.html">進入轅門連續重測 →</a>\':s.classicPreview?');
 const insert='scenes.push(...'+JSON.stringify(rows)+');for(const s of scenes)if(/xiaopei.*lodge/.test(s.id)){s.guide="先求宿與聞報，再接轅門議和射戟；回小沛覆命後另聽陳登水門消息。";s.yuanmenPreview=true;s.preview="轅門經典互動模擬.html";}Object.assign(laterAtlasCatalog,'+JSON.stringify(catalog)+');LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\n';
 if(!atlas.includes('const atlasNavigation='))throw Error('轅門圖鑑插入點遺失');atlas=atlas.replace('const atlasNavigation=',insert+'const atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const body='<h2>7-1 小沛求宿・轅門射戟</h2><p><strong>'+status+'</strong>。先依原流程完成徐州交印、呂布求宿、准借館舍及糜竺回報徐州換旗。以下為徐州易主後，劉備暫居小沛期間的演義橋段；與後來下邳水戰之間有時間轉折。</p><ol><li>館舍找孫乾：紀靈來犯，已送信請呂布解圍。</li><li>離館回小沛城，從「議和轅門」步行出城。問軍士，再進左側中軍帳。</li><li>呂布邀劉備、紀靈同席，立約：一百五十步外射中畫戟小枝，兩軍停兵。</li><li>從帳門離開，站到射道旁見證引弓、放箭與中戟。射道保持淨空。</li><li>紀靈親口承諾撤兵，回中軍帳找軍吏登記。</li><li>循轅門回小沛，再入館舍找孫乾，確認城外退兵。之後另聽陳登的下邳水門消息，才開往交界的出口。</li></ol><p>九段末句各記一次；離開、暫收對話與重載不重辦。射戟止兵不是戰鬥勝利，不另發金幣、武將卡或戰利品。更新前已開始小沛流程的舊檔照原進度接續，不強制補跑；可用獨立重測補看。</p><p><a href="轅門經典互動模擬.html">進入轅門連續重測</a> · <a href="劇情場景圖鑑.html">場景圖鑑</a></p>';
 const image=(n,c)=>'<figure><img loading="lazy" src="轅門經典/'+n+'.webp" alt="'+c+'" style="max-width:100%;max-height:680px;width:auto;height:auto"><figcaption>'+c+'</figcaption></figure>';
 const file='蜀線第7章攻略.html';
 if(fs.existsSync(path.join(dir,file))){let chapter=read(file);chapter=chapter.replace(/<section id="stage-7-1">[\s\S]*?<\/section>/,old=>'<section id="stage-7-1">'+body+image(names[0],'可走場景・議和轅門')+image(names[1],'可走場景・中軍帳')+image(names[2],'事件插畫・引弓')+'<details><summary>保留小沛與原場景圖</summary>'+[...old.matchAll(/<figure>[\s\S]*?<\/figure>|<details>[\s\S]*?<\/details>/g)].filter(m=>m[0].includes('<img')).map(m=>m[0]).join('')+'</details></section>');
  chapter=chapter.replace('id="world-route"><h2>','id="world-route"><p><a href="轅門經典互動模擬.html">7-1 轅門射戟完整重測（含議和室內及回城）</a></p><h2>');
  chapter=chapter.replace(/const rounds=(\{[\s\S]*?\});const xuzhouPins=/,(_,json)=>{const rounds=JSON.parse(json),r=rounds['7'];if(!r)return _;
   r.nodes.yuanmen=['議和轅門','射道與回城出口',[['回小沛','xiaopei'],['中軍帳','parley']],false,D.fieldImage];r.nodes.parley=['議和中軍帳','同席議和與停兵登記',[['離開','yuanmen']],false,D.tentImage];r.nodes.xiaopei[2].push(['赴議和轅門','yuanmen']);
   const pos=r.actions.findIndex(a=>a[1]==='lantern');if(pos<0)throw Error('轅門快速重測缺留燈節點');
   r.actions.splice(pos,0,...D.steps.map((s,i)=>[s.scene===D.field?'yuanmen':s.scene===D.tent?'parley':'inn','yuanmen-'+s.id,i?'yuanmen-'+D.steps[i-1].id:'lodging',s.label+'・'+s.lines[0][0],s.lines.map(l=>l.join('：')).join(' ')]));r.actions.find(a=>a[1]==='lantern')[2]='yuanmen-returned';
   return 'const rounds='+JSON.stringify(rounds)+';const xuzhouPins=';});write(file,chapter);
 }else write(file,'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>小沛求宿與轅門射戟</title></head><body><main style="max-width:1000px;margin:auto;padding:20px;font:18px/1.8 serif"><a href="行旅手冊.html">行旅手冊</a><h1>第7章・徐州易主</h1>'+body+image(names[0],'議和轅門')+'</main></body></html>');
 let trial=read('場景重測.html');trial=trial.replace("else if(new URLSearchParams(location.search).get('scene')==='shu-11-3')","else if(new URLSearchParams(location.search).get('scene')==='shu-7-1')location.replace('轅門經典互動模擬.html');else if(new URLSearchParams(location.search).get('scene')==='shu-11-3')");
 if(!trial.includes("location.replace('轅門經典互動模擬.html')"))throw Error('轅門重測入口未接');trial=trial.replace('<div id="scenes">','<p><a href="轅門經典互動模擬.html">小沛轅門・議和射戟與回城</a></p><div id="scenes">');write('場景重測.html',trial);
 let detail=read('副章節劇情.html');detail=detail.replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==="7-1"){const p=document.createElement("p");p.innerHTML=\'<a href="蜀線第7章攻略.html#stage-7-1">小沛完整解析：求宿、徐州易主與轅門射戟 →</a>\';(document.querySelector("main")||document.body).prepend(p);}</script></body>');write('副章節劇情.html',detail);
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</body>','<h2>轅門射戟</h2><a href="轅門經典互動模擬.html">進入轅門連續重測</a>'+names.map((n,i)=>image(n,(i<2?'可走場景・':'事件插畫・')+n)).join('')+'</body>'));
 if(fs.existsSync(path.join(dir,'泗水撤民互動模擬.html'))){
  let old=read('泗水撤民互動模擬.html');
  old=old.replace(/s\.peiStage===3\?b\('pei-chen',[^\n]+/,'s.peiStage>=3?b(\'pei-yuanmen\',\'孫乾：接續轅門射戟\',()=>{location.href="轅門經典互動模擬.html";return "轉往獨立轅門重測，從小沛求援接續。";},38,46,true):null,');
  if(!old.includes("'pei-yuanmen'"))throw Error('舊小沛試走缺銜接點');
  old=old.replace('此事不是借宿登記能了；先找陳登問船人在哪一頭留燈。','先在小沛安頓隨行百姓。接續從孫乾得知紀靈來犯，再赴轅門議和。').replace('進度：已聽軍報；向陳登問留燈。','進度：已聽軍報；由孫乾接續轅門射戟。').replace('最後由陳登指認水門留燈與撤船順序。','再由孫乾接續轅門射戟重測；議和解圍並回城後，才另聽陳登的水門消息。');
  write('泗水撤民互動模擬.html',old);
 }
 for(const file of ['副章節劇情.html','蜀線第7章攻略.html','場景重測.html'])write(file,read(file).replaceAll('糜竺軍報、陳登留燈另作交接。','糜竺軍報後接轅門議和射戟，回小沛後才另聽陳登的留燈消息。'));
}
console.log('Yuanmen: game-owned ordered story, both atlases, chapter7 and isolated continuous simulations.');
