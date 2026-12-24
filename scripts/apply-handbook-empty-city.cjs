'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),D=require('../variants/five-v-five/空城經典資料.js'),{names}=require('./prepare-empty-city-assets.cjs'),root=path.resolve(__dirname,'..');
const scope={};scope.window=scope;vm.runInNewContext(fs.readFileSync(path.join(root,'共用室內場景資料.js'),'utf8'),scope);const interiors=scope.SharedInteriorScenes;
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,v)=>fs.writeFileSync(path.join(dir,n),v),copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 for(const n of ['空城經典資料.js','空城經典劇情.js','北伐關卡共用.js','街亭兩策劇情.js','陳倉回策劇情.js','街亭石口-v1.webp','共用室內場景資料.js','許昌市坊民居-v1.webp','經典事件演出.js','經典事件演出.css',...D.rooms.filter(n=>n!=='民居').map(n=>interiors.find(i=>i.id===n).image.replace('.png','.webp'))])copy(path.join(game,n),n);
 for(const n of names)copy(path.join(game,'空城經典',n+'.webp'),'空城經典/'+n+'.webp');
 copy(path.join(__dirname,'empty-city-episode/simulation.js'),'空城重測.js');copy(path.join(__dirname,'empty-city-episode/isolation.js'),'空城重測隔離.js');
 write('空城經典互動模擬.html',fs.readFileSync(path.join(__dirname,'empty-city-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',catalog={},rows=[];
 function add(name,image,points,event=false){const id='empty-city-'+name;rows.push({id,name,image,group:'西城',status,continuationStages:['20-2'],continuationKind:'place',emptyCityPreview:true,preview:'空城經典互動模擬.html',atlasEventImage:event,desc:event?'空城撫琴事件畫面，不代替城樓與城內。':'西城實際場所，出入口與室內沿原路往返；日常設施與軍務分開。',guide:'街亭會報 → 西城問警 → 核糧 → 縣衙定計 → 城門安排 → 安定街坊 → 城樓撫琴與核退兵 → 回衙交接 → 回街亭改道陳倉。'});if(points.length)catalog[id]={points};}
 for(const [n,s]of Object.entries(D.scenes)){
  const points=(n===D.town?D.city.points:(s.exits||[])).map(([name,x,y])=>({name,x,y,kind:name==='離開'?'exit':'place',note:'沿場景入口與原路往返。'}));
  for(const step of D.steps.filter(a=>a.scene===n))points.push({name:step.label,x:step.at[0],y:step.at[1],conditional:true,kind:'event',note:step.lines.map(l=>l.join('：')).join('／')});add(n,s.image,points);
 }
 for(const room of D.rooms){const base=interiors.find(i=>i.id===room),name='西城・'+room,points=[{name:'離開',x:50,y:91,kind:'exit',note:'返回西城城內。'}];if(room==='縣衙')for(const s of D.steps.filter(a=>a.scene===name))points.push({name:s.label,x:s.at[0],y:s.at[1],kind:'event',conditional:true,note:s.lines.map(l=>l.join('：')).join('／')});else points.push({name:base?.npc||'居民',x:base?.npcX||29,y:base?.npcY||34,kind:'npc',note:'日常設施按正式遊戲功能使用；重測只預演服務分流與原路返回。'});add(name,room==='民居'?'許昌市坊民居-v1.webp':base.image.replace('.png','.webp'),points);}
 add('孔明空城撫琴','空城經典/孔明空城撫琴-黑影直版-v1.webp',[],true);
 let atlas=read('劇情場景圖鑑.js');atlas=atlas.replace('(s.hulaoPreview?', '(s.emptyCityPreview?\'<a href="空城經典互動模擬.html">進入空城連續重測 →</a>\':s.hulaoPreview?');atlas=atlas.replace('const atlasNavigation=','scenes.push(...'+JSON.stringify(rows)+');Object.assign(laterAtlasCatalog,'+JSON.stringify(catalog)+');LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\nconst atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const body='<h3>街亭會報後・西城空城計</h3><p><strong>'+status+'</strong>。這段依演義空城橋段改編；保井口與接前哨兩種既有結果各自保留，並非強制把街亭改寫成失守。</p><ol><li>從街亭石口循路進西城。城內可先探路整備；軍吏會報完成後，城外斥候才報司馬懿接近。</li><li>進城找糧吏核糧車，依本次街亭路線交代後路；再到縣衙聽諸葛亮定計。</li><li>沿原路到城門聽守門軍士安排，再回城內找老者，確認街坊安定。</li><li>由東側石階上城樓，孔明焚香撫琴，司馬懿疑有伏兵。隨後另問瞭望軍士，確認魏軍退走。</li><li>下樓回城，進縣衙找軍吏核人糧。讀完末句才完成，再由城外回街亭，循原後勤線改道陳倉。</li></ol><p>八段各自保存；收起對話、回城整備與重新載入都可接續。空城退兵沒有另造戰勝、俘虜、死亡或額外獎勵。更新前已開始街亭的舊存檔沿原路續辦，新段可自由回訪；不把陳倉後的玩家退回重做。西城有獨立縣衙、役所、客棧、驛站、三間商店、編輯所與民居，室內離開回同一座城。</p><p><a href="空城經典互動模擬.html">進入空城連續重測</a> · <a href="劇情場景圖鑑.html">查看西城圖鑑</a></p>';
 const image=(n,label)=>'<figure><img loading="lazy" src="空城經典/'+n+'.webp" alt="'+label+'" style="max-width:100%;max-height:680px;width:auto;height:auto"><figcaption>'+label+'</figcaption></figure>';
 const file='蜀線第20章攻略.html';
 if(fs.existsSync(path.join(dir,file))){let chapter=read(file);chapter=chapter.replace(/(<section id="stage-20-2">[\s\S]*?<h2>[^<]+<\/h2>)/,x=>x+body+image('西城城內-v1','可走場景・西城城內')+image('孔明空城撫琴-黑影直版-v1','事件畫面・孔明撫琴'));
  chapter=chapter.replace(/const rounds=(\{[\s\S]*?\});const xuzhouPins=/,(_,json)=>{const rounds=JSON.parse(json),r=rounds[20];if(!r)return _;const ids={[D.outer]:'ec-outer',[D.town]:'ec-town',[D.tower]:'ec-tower',[D.hall]:'ec-hall'};
   r.nodes['20-2'][2].push(['西城','ec-outer','doneJ']);r.nodes['20-2'][2].find(e=>e[1]==='20-3')[2]='ec-handover';
   for(const[n,s]of Object.entries(D.scenes)){const edges=n===D.town?D.city.points.map(([label,_x,_y,target])=>[label,target==='@tower'?'ec-tower':target==='@outer'?'ec-outer':'ec-room-'+target]):s.exits.map(([label,_x,_y,to])=>[label,ids[to]||'20-2']);r.nodes[ids[n]]=[n,'空城安排依序交接，可沿原路回訪。',edges,false,s.image];}
   for(const room of D.rooms){const base=interiors.find(b=>b.id===room),id=room==='縣衙'?'ec-hall':'ec-room-'+room;r.nodes[id]=['西城・'+room,'日常設施分流與往返；不交易，不收費。',[['離開','ec-town']],false,room==='民居'?'許昌市坊民居-v1.webp':base.image.replace('.png','.webp')];}r.nodes['ec-town'][2].find(e=>e[0]==='縣衙')[1]='ec-hall';
   r.actions.push(...D.steps.map((s,i)=>[ids[s.scene],'ec-'+s.id,i?'ec-'+D.steps[i-1].id:'doneJ',s.label,s.lines.map(l=>l.join('：')).join(' ')]));return 'const rounds='+JSON.stringify(rounds)+';const xuzhouPins=';});
  chapter=chapter.replace('if(k===\'supplyC\')return','if(k===\'ec-grain\')return f.has(\'supplyJ\')?\'井口與撤路已護住，糧車循核過的後路接走。\':\'前哨已接回，水線仍未穩，糧車分批沿可走山路送。\';if(k===\'supplyC\')return');write(file,chapter);
 }else write(file,'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>西城空城計</title></head><body><main style="max-width:1000px;margin:auto;padding:20px;font:18px/1.8 serif"><a href="行旅手冊.html">行旅手冊</a><h1>第20章・出師北伐</h1>'+body+image('西城城內-v1','西城城內')+'</main></body></html>');
 let detail=read('副章節劇情.html');detail=detail.replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==="20-2"){const p=document.createElement("p");p.innerHTML=\'<a href="蜀線第20章攻略.html#stage-20-2">街亭兩策與西城空城完整解析 →</a>\';(document.querySelector("main")||document.body).prepend(p);}</script></body>');write('副章節劇情.html',detail);
 write('場景重測.html',read('場景重測.html').replace('<div id="scenes">','<p><a href="空城經典互動模擬.html">西城空城・城內定計、城樓撫琴與人糧交接</a></p><div id="scenes">'));
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</body>','<h2>西城空城計</h2><a href="空城經典互動模擬.html">進入空城連續重測</a>'+names.map(n=>image(n,n)).join('')+'</body>'));
}
console.log('Empty city: three walkable scenes, nine interior destinations, 8 ordered steps, edition status and both isolated simulations.');
