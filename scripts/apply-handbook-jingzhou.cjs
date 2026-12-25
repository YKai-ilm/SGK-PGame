'use strict';
const fs=require('fs'),path=require('path'),D=require('../variants/five-v-five/荊州經典資料.js'),root=path.resolve(__dirname,'..');
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow'),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,v)=>fs.writeFileSync(path.join(dir,n),v),copy=n=>{fs.mkdirSync(path.dirname(path.join(dir,n)),{recursive:true});fs.copyFileSync(path.join(game,n),path.join(dir,n));};
 for(const n of new Set(['荊州經典資料.js','荊州經典劇情.js','襄樊軍報劇情.js','江口失守劇情.js','經典事件演出.js','經典事件演出.css',...D.episodes.flatMap(e=>[e.originImage,...e.scenes.map(s=>s.image)]),...D.assets.map(n=>'荊州經典/'+n+'.webp')]))copy(n);
 for(const[a,b]of[['simulation.js','荊州重測.js'],['isolation.js','荊州重測隔離.js']])write(b,fs.readFileSync(path.join(__dirname,'jingzhou-episode',a),'utf8'));
 write('荊州經典互動模擬.html',fs.readFileSync(path.join(__dirname,'jingzhou-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',rows=[],catalog={};
 for(const e of D.episodes){
  for(const s of [{name:e.origin,image:e.originImage,group:e.origin,links:[]},...e.scenes]){
   const id='jingzhou-'+e.id+'-'+s.name,points=s.links.map(([to,name,x,y,cond])=>({name,x,y,kind:name==='離開'?'exit':'place',conditional:!!cond,note:'前往'+to+'，可原路返回。'}));
   if(s.name===e.origin)points.push({name:e.entry,x:e.entryAt[0],y:e.entryAt[1],kind:'place',conditional:true,note:e.perspective});
   for(const st of e.steps.filter(d=>d.scene===s.name))points.push({name:st.label,x:st.at[0],y:st.at[1],kind:'npc',conditional:true,note:st.lines.map(l=>l.join('：')).join('／')});
   for(const[name,x,y,note]of s.inspect||[])points.push({name,x,y,kind:'place',note});
   catalog[id]={points};rows.push({id,name:s.name+'・'+e.title,image:s.image,group:s.group==='襄樊外圍'?'襄樊':s.group==='江口荒渡'?'江口':s.group,status,continuationStages:[e.stage],continuationKind:'place',jingzhouClassicPreview:e.id,desc:e.perspective||'關外比武、關內議事、北口本人應允分處進行；夜戰不直接判歸附。',guide:e.steps.map(st=>st.scene+'：'+st.label).join(' → ')});
  }
  for(const st of e.steps.filter(s=>s.art))rows.push({id:'jingzhou-'+e.id+'-'+st.id+'-art',name:st.id==='treatment'?'刮骨療毒':st.id==='flood'?'水淹七軍':'白衣渡江',image:st.art,group:e.id==='flood'?'襄樊':'江口',status,continuationStages:[e.stage],continuationKind:'story',jingzhouClassicPreview:e.id,atlasEventImage:true,desc:'完整手機直版、原創人物黑影。',guide:'隨對話演出，保留真正出入場景。'});
  const body='<section id="jingzhou-'+e.id+'"><h3>'+e.title+'與連續往返</h3><p><strong>'+status+'</strong>。'+(e.perspective||'張飛與馬超由白日至夜相戰未決；鳴金後進關內守備署議事，再回北口商談軍籍。')+'</p><ol>'+e.steps.map(st=>'<li>'+st.scene+'，找'+st.label+'：'+st.lines.at(-1)[1]+'</li>').join('')+'</ol><p>中途離開、暫收對話與重載保留進度；已開始後段的舊檔不強迫倒退。沒有新增獎勵，也不依戰鬥倒地或收藏卡改寫人物命運。</p><p><a href="荊州經典互動模擬.html?episode='+e.id+'">進入'+e.title+'連續重測</a> · <a href="劇情場景圖鑑.html">場景與字卡</a></p><p>依《三國演義》<a href="https://zh.wikisource.org/zh-hant/三國演義/第0'+e.source.slice(1)+'回">第'+(e.id==='flood'?'七十四、七十五':'七十五')+'回</a>改編，配合本作既有劇情；不是史實斷言。</p></section>';
  const chapter='蜀線第'+e.stage.split('-')[0]+'章攻略.html';if(fs.existsSync(path.join(dir,chapter)))write(chapter,read(chapter).replace('</main>',body+'</main>'));
  write('副章節劇情.html',read('副章節劇情.html').replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==='+JSON.stringify(e.stage)+'){const p=document.createElement("section");p.innerHTML='+JSON.stringify(body)+';document.querySelector("main").append(p);}</script></body>'));
  write('場景重測.html',read('場景重測.html').replace('</head>','<script>if(new URLSearchParams(location.search).get("scene")==="shu-'+e.stage+'")location.replace("荊州經典互動模擬.html?episode='+e.id+'");</script></head>').replace('<div id="scenes">','<p><a href="荊州經典互動模擬.html?episode='+e.id+'">'+e.title+'・連續重測</a></p><div id="scenes">'));
 }
 let atlas=read('劇情場景圖鑑.js');if(!atlas.includes('s.ganluClassicPreview?'))throw Error('Jingzhou atlas hook changed');
 atlas=atlas.replace('s.ganluClassicPreview?',"s.jingzhouClassicPreview?'<a href=\"荊州經典互動模擬.html?episode='+s.jingzhouClassicPreview+'\">進入連續重測 →</a>':s.ganluClassicPreview?");
 atlas=atlas.replace('const atlasNavigation=','scenes.push(...'+JSON.stringify(rows)+');Object.assign(laterAtlasCatalog,'+JSON.stringify(catalog)+');LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\nconst atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</main>',D.assets.map(n=>'<figure><img loading="lazy" style="max-width:100%;width:320px" src="荊州經典/'+n+'.webp"><figcaption>'+n+'</figcaption></figure>').join('')+'</main>'));
}
console.log('Jingzhou: two complete episodes, three playable scenes and both isolated simulators.');
