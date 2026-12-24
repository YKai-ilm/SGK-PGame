'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');
const D=require('../variants/five-v-five/長坂經典資料.js'),{names}=require('./prepare-classic-assets.cjs');
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 const copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 for(const n of ['經典事件演出.js','經典事件演出.css','長坂經典資料.js','橋頭點名劇情.js','桃園起兵.css','長坂橋頭-v1.webp','坡下後隊接應處-v1.webp'])copy(path.join(game,n),n);
 for(const n of names)copy(path.join(game,'經典場景',n+'.webp'),'經典場景/'+n+'.webp');
 copy(path.join(__dirname,'classic-episodes/isolation.js'),'經典重測隔離.js');copy(path.join(__dirname,'classic-episodes/simulation.js'),'經典重測.js');
 write('長坂經典互動模擬.html',fs.readFileSync(path.join(__dirname,'classic-episodes/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演';
 const rows=names.map((n,i)=>({id:'classic-'+n,name:n.replace('-v1',''),image:'經典場景/'+n+'.webp',group:'長坂',status,continuationStages:['11-3'],continuationKind:'story',classicPreview:true,preview:'長坂經典互動模擬.html',npc:i===2?'劉備、橋頭軍士、驛使':'張飛、林邊騎兵',desc:i===2?'可走場景：原橋頭拆橋後的狀態，沿近岸原路回後隊。':'事件插畫：伴隨張飛橋頭喝退追兵對話顯示，不代替可走的橋頭場景。',guide:'軍士問訊 → 張飛佈置 → 林間揚塵 → 三聲喝退 → 收兵斷橋 → 劉備點名 → 驛使口信。'}));
 const points={},notes={};
 const stepPoints=D.steps.map((s,i)=>{const k='changban-stand-'+s.id;notes[k]=s.lines.map(l=>l.join('：')).join('／');return [s.label,s.x,s.y,Math.max(12,s.label.length*2.7+3),3.6,k];});
 const brokenPoints=[['離開',50,91,'沿近岸原路回坡下後隊，不能跨越斷橋。'],['看木板',56,32,'拆下橋板後缺口可見，沒有過橋出口。'],['劉備',37,47,'收兵斷橋後核對已到與失聯名冊。'],['驛使',78,43,'點名完成後帶來江夏接應與魯肅口信。'],['赴柴桑',69,66,'口信完成後沿岸另赴柴桑，不從斷橋過河。']].map(([l,x,y,n],i)=>{const k='changban-cut-'+i;notes[k]=n;return[l,x,y,Math.max(12,l.length*2.7+3),3.6,k];});
 points['classic-長坂斷橋-v1']=brokenPoints;
 let atlas=read('劇情場景圖鑑.js');
 atlas=atlas.replace('(s.epicPreview?', '(s.classicPreview?\'<a href="長坂經典互動模擬.html">進入長坂連續重測 →</a>\':s.epicPreview?');
 const bridgeRow={id:'changban-bridgehead-live',name:'長坂橋頭',image:'長坂橋頭-v1.webp',group:'長坂',status,continuationStages:['11-3'],continuationKind:'story',classicPreview:true,preview:'長坂經典互動模擬.html',desc:'張飛斷後與橋頭點名。',guide:'可往返坡下後隊。'};
 const bridgeCatalog=structuredClone(require('./later-atlas-markers.json').scenes['changban-bridgehead-live']);bridgeCatalog.points.push(...D.steps.map(s=>({name:s.label,x:s.x,y:s.y,note:s.lines.map(l=>l.join('：')).join('／'),conditional:true,kind:'event'})));
 const insert='if(!scenes.some(s=>s.id==="changban-bridgehead-live"))scenes.push('+JSON.stringify(bridgeRow)+');scenes.push(...'+JSON.stringify(rows)+');Object.assign(StoryGuidePoints,'+JSON.stringify(points)+');Object.assign(XuzhouGuideNotes,'+JSON.stringify(notes)+');window.XuzhouAtlasSceneIDs.push("classic-長坂斷橋-v1");\n'+
  'for(const s of scenes)if(s.id==="changban-bridgehead-live"){s.continuationStages=["11-3"];s.continuationKind="story";s.group="長坂";s.classicPreview=true;s.preview="長坂經典互動模擬.html";s.desc="長坂橋頭：張飛橫矛、三聲喝退、收兵斷橋，再接點名與江夏口信。";}StoryGuidePoints["changban-bridgehead-live"]=(StoryGuidePoints["changban-bridgehead-live"]||[]).concat('+JSON.stringify(stepPoints)+');laterAtlasCatalog["changban-bridgehead-live"]='+JSON.stringify(bridgeCatalog)+';LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\n';
 if(!atlas.includes('const atlasNavigation='))throw Error('經典圖鑑插入點遺失');
 atlas=atlas.replace('const atlasNavigation=',insert+'const atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const body='<h2>11-3 橋頭點名・張飛橫矛</h2><p><strong>'+status+'</strong>。後隊交接孩子後，自行確認赴橋頭；橋頭可沿近岸原路回後隊。</p><ol><li>橋頭軍士說明百姓已過橋、木板鬆動。</li><li>張飛撥二十騎入林，馬尾縛樹枝揚塵，令敵軍疑有伏兵。</li><li>張飛橫矛，三次喝問逐段進行；第三喝後，曹軍回馬退走。</li><li>召回二十騎，確認最後一騎撤回，拆去中段橋板。地形改為斷橋，不新增過橋出口。</li><li>劉備指出拆橋也暴露兵少，隨即點齊已到的人；未返者只記失聯。</li><li>驛使帶來江夏收容與魯肅口信。聽完才可沿岸赴柴桑。</li></ol><p>本段是演義橋段改編，不另發戰利品、不自動改寫人物生死。每段末句才記進度；中途離開、暫收對話或重載皆能接續。更新前已開始原橋頭流程的存檔維持原進度，想補看演出可進獨立重測。</p><p><a href="長坂經典互動模擬.html">進入長坂連續重測</a> · <a href="經典素材預覽.html">場景版本預覽</a> · <a href="赤壁經典互動模擬.html">後續赤壁重測</a></p>';
 const image=(n,caption)=>'<figure><img loading="lazy" decoding="async" src="經典場景/'+n+'.webp" alt="'+caption+'" style="max-width:100%;max-height:700px;width:auto;height:auto"><figcaption>'+caption+'</figcaption></figure>';
 const chapterFile=path.join(dir,'蜀線第11章攻略.html');
 if(fs.existsSync(chapterFile)){
  let chapter=read('蜀線第11章攻略.html');
  chapter=chapter.replace(/<section id="stage-11-3">[\s\S]*?<\/section>/,old=>'<section id="stage-11-3">'+body+image('長坂橫矛-黑影直版-v1','事件畫面・張飛橫矛')+image('長坂退兵-黑影直版-v1','事件畫面・追兵退去')+'<details><summary>保留原橋頭與長坂事件圖</summary>'+[...old.matchAll(/<figure>[\s\S]*?<\/figure>|<details>[\s\S]*?<\/details>/g)].filter(m=>m[0].includes('<img')).map(m=>m[0]).join('')+'</details></section>');
  // The earlier chapter's quick route remains useful for 11-1/11-2; bridge action links to the shared full simulation.
  chapter=chapter.replace('id="world-route"><h2>','id="world-route"><p><a href="長坂經典互動模擬.html">11-3 張飛橫矛完整重測（含連續畫面與斷橋）</a></p><h2>');
  chapter=chapter.replace(/const rounds=(\{[\s\S]*?\});const xuzhouPins=/,(_,json)=>{
   const rounds=JSON.parse(json),r=rounds['11'];if(!r)return _;
   r.nodes.bridge[1]='近岸斷後、三聲喝退、收兵斷橋，再點名聽口信';
   const pos=r.actions.findIndex(a=>a[1]==='register');r.actions.splice(pos,0,...D.steps.map((s,i)=>['bridge','stand-'+s.id,i?'stand-'+D.steps[i-1].id:'boards',s.label+'：'+({deploy:'佯伏',dust:'揚塵',first:'第一喝',second:'第二喝',third:'第三喝',cut:'收兵斷橋'}[s.id]),s.lines.map(l=>l.join('：')).join(' ')]));
   r.actions.find(a=>a[1]==='register')[2]='stand-cut';r.actions.find(a=>a[1]==='offer')[4]='口信已記下，可沿岸赴柴桑；完整銜接請進長坂連續重測。';
   return 'const rounds='+JSON.stringify(rounds)+';const xuzhouPins=';
  });write('蜀線第11章攻略.html',chapter);
 }else write('蜀線第11章攻略.html','<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>長坂危局・共用故事預演</title></head><body><main style="max-width:1000px;margin:auto;padding:20px;font:18px/1.8 serif"><a href="行旅手冊.html">行旅手冊</a><h1>第11章・長坂危局</h1>'+body+image('長坂橫矛-黑影直版-v1','事件插畫・張飛橫矛')+'</main></body></html>');
 let trial=read('場景重測.html');
 trial=trial.replace("else if(['shu-12-1'", "else if(new URLSearchParams(location.search).get('scene')==='shu-11-3')location.replace('長坂經典互動模擬.html');else if(['shu-12-1'");
 if(!trial.includes("location.replace('長坂經典互動模擬.html')"))throw Error('長坂重測路由未接');
 trial=trial.replace('<div id="scenes">','<p><a href="長坂經典互動模擬.html">長坂經典・橫矛斷後至橋頭點名</a></p><div id="scenes">');write('場景重測.html',trial);
 let detail=read('副章節劇情.html');detail=detail.replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==="11-3"){const p=document.createElement("p");p.innerHTML=\'<a href="蜀線第11章攻略.html#stage-11-3">張飛橫矛完整解析：佯伏、三喝、斷橋與點名 →</a>\';(document.querySelector("main")||document.body).prepend(p);}</script></body>');write('副章節劇情.html',detail);
 write('經典素材預覽.html','<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>經典場景版本預覽</title></head><body style="max-width:1000px;margin:auto;padding:20px;background:#f8f4e8;color:#294236;font:18px/1.7 serif"><a href="劇情場景圖鑑.html">返回圖鑑</a> · <a href="長坂經典互動模擬.html">長坂連續重測</a><h1>經典場景版本</h1><p>原始PNG保留；這裡顯示同尺寸WebP。橫矛、退兵是事件插畫；斷橋是原橋頭的可走狀態圖。</p>'+names.map(n=>image(n,n)).join('')+'</body></html>');
}
console.log('Classic episodes: Changban game dialogue, both atlases and isolated simulation.');
