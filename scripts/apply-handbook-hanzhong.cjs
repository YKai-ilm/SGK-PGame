'use strict';
const fs=require('fs'),path=require('path'),D=require('../variants/five-v-five/漢中經典資料.js'),root=path.resolve(__dirname,'..');
const originIDs={dingjun:'dingjun-foothills-live',hanshui:'hanshui-shu-camp-live'};
const stepNotes={observe:'先登望臺察看敵營，再回中軍帳。',council:'法正交代待敵疲憊、依旗出擊。',left:'左翼親自收令。',right:'右翼親自收令。',wait:'兩翼令達後，等待敵軍鬆懈。',signal:'紅旗起，黃忠出擊；回山麓迎敵。',leftReport:'勝後送回左路見證。',rightReport:'勝後送回右路見證。',record:'兩路見證相符後讀正式戰報。',close:'糧車交代完，回山麓赴漢水。',news:'聽接應歸隊軍報。',orders:'入帳聽劉備守營軍令。',rescue:'營門接應黃忠、張著歸隊。',stores:'回中軍帳清點屯糧。',open:'營門偃旗息鼓後準備迎敵。',drums:'戰勝後在營門收隊。',report:'回帳核撤兵軍報。',letter:'聽完荊州來信，回營地赴襄樊。'};
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow'),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,v)=>fs.writeFileSync(path.join(dir,n),v),copy=n=>{fs.mkdirSync(path.dirname(path.join(dir,n)),{recursive:true});fs.copyFileSync(path.join(game,n),path.join(dir,n));};
 for(const n of new Set(['漢中經典資料.js','漢中經典劇情.js','陽平守糧劇情.js','定軍山令劇情.js','漢水迴營劇情.js','關城內景.js','成都城郊-v1.webp','漢中陽平谷口-v1.webp','陽平關關內-v1.webp','共用室內場景/役所-v1.webp','經典事件演出.js','經典事件演出.css',...D.episodes.flatMap(e=>[e.originImage,...e.scenes.map(s=>s.image)]),...D.assets.map(n=>'漢中經典/'+n+'.webp')]))copy(n);
 for(const[a,b]of[['simulation.js','漢中重測.js'],['isolation.js','漢中重測隔離.js']])write(b,fs.readFileSync(path.join(__dirname,'hanzhong-episode',a),'utf8'));
 write('漢中經典互動模擬.html',fs.readFileSync(path.join(__dirname,'hanzhong-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',rows=[],catalog={};
 for(const e of D.episodes){
  for(const s of e.scenes){
   const id=s.name===e.origin?originIDs[e.id]:'hanzhong-'+e.id+'-'+s.name,points=s.links.map(([to,name,x,y,cond])=>({name,x,y,kind:name==='離開'?'exit':'place',conditional:!!cond,note:'前往'+to+'，可原路返回。'}));
   
   for(const st of e.steps.filter(d=>d.scene===s.name))points.push({name:st.label,x:st.at[0],y:st.at[1],kind:'npc',conditional:true,note:stepNotes[st.id]});
   for(const[name,x,y,note]of s.inspect||[])points.push({name,x,y,kind:'place',note});
   if(s.name===e.battleScene)points.push({name:'迎敵',x:e.battleAt[0],y:e.battleAt[1],kind:'npc',conditional:true,note:'完成本段準備後，進入原有戰鬥；勝後再接回報。'});
   const merged=[];for(const p of points){const near=merged.find(q=>q.kind===p.kind&&Math.abs(q.x-p.x)<7&&Math.abs(q.y-p.y)<7);if(near){if(!near.name.split('／').includes(p.name))near.name+='／'+p.name;near.note+='／'+p.note;}else merged.push({...p});}
   catalog[id]={summary:e.summary,points:merged.map(p=>({...p,source:{file:'variants/five-v-five/漢中經典資料.js'}}))};rows.push({id,name:s.name+'・'+e.title,image:s.image,group:e.group,status,continuationStages:[e.stage],continuationKind:'place',hanzhongClassicPreview:e.id,desc:e.summary,guide:e.steps.map(st=>st.scene+'：'+st.label).join(' → ')});
  }
  for(const st of e.steps.filter(s=>s.art))rows.push({id:'hanzhong-'+e.id+'-'+st.id+'-art',name:e.title,image:st.art,group:e.group,status,continuationStages:[e.stage],continuationKind:'story',hanzhongClassicPreview:e.id,atlasEventImage:true,desc:'完整手機直版、原創人物黑影。',guide:'隨對話演出，保留真正出入場景。'});
  const body='<section id="hanzhong-'+e.id+'"><h3>'+e.title+'與連續往返</h3><p><strong>'+status+'</strong>。'+e.summary+'</p><ol>'+e.steps.map((st,i)=>(i===e.battleAfter?'<li><strong>前往'+e.battleScene+'，進入原有戰鬥；勝後才可繼續。</strong>撤退／敗北可重來，已完成準備保留。</li>':'')+'<li>'+st.scene+'，找'+st.label+'：'+st.lines.at(-1)[1]+'</li>').join('')+'</ol><p>中途離開、暫收對話與重載保留進度；已開始後段的舊檔不強迫倒退。沒有新增獎勵，也不依戰鬥倒地或收藏卡改寫人物命運。</p><p><a href="漢中經典互動模擬.html?episode='+e.id+'">進入'+e.title+'連續重測</a> · <a href="劇情場景圖鑑.html">場景與字卡</a></p><p>依《三國演義》<a href="https://zh.wikisource.org/zh-hant/三國演義/第071回">第七十一回</a>改編，配合本作既有劇情；不是史實斷言。</p></section>';
  const chapter='蜀線第'+e.stage.split('-')[0]+'章攻略.html';if(fs.existsSync(path.join(dir,chapter)))write(chapter,read(chapter).replace('</main>',body+'</main>'));
  write('副章節劇情.html',read('副章節劇情.html').replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==='+JSON.stringify(e.stage)+'){const p=document.createElement("section");p.innerHTML='+JSON.stringify(body)+';document.querySelector("main").append(p);}</script></body>'));
  write('場景重測.html',read('場景重測.html').replace('</head>','<script>if(new URLSearchParams(location.search).get("scene")==="shu-'+e.stage+'")location.replace("漢中經典互動模擬.html?episode='+e.id+'");</script></head>').replace('<div id="scenes">','<p><a href="漢中經典互動模擬.html?episode='+e.id+'">'+e.title+'・連續重測</a></p><div id="scenes">'));
 }
 let atlas=read('劇情場景圖鑑.js');if(!atlas.includes('s.ganluClassicPreview?'))throw Error('Jingzhou atlas hook changed');
 atlas=atlas.replace('s.ganluClassicPreview?',"s.hanzhongClassicPreview?'<a href=\"漢中經典互動模擬.html?episode='+s.hanzhongClassicPreview+'\">進入連續重測 →</a>':s.ganluClassicPreview?");
 atlas=atlas.replace('const atlasNavigation=','for(let i=scenes.length-1;i>=0;i--)if('+JSON.stringify(Object.values(originIDs))+'.includes(scenes[i].id)||'+JSON.stringify(D.episodes.map(e=>e.originImage))+'.includes(scenes[i].image))scenes.splice(i,1);scenes.push(...'+JSON.stringify(rows)+');Object.assign(laterAtlasCatalog,'+JSON.stringify(catalog)+');LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\nconst atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</main>',D.assets.map(n=>'<figure><img loading="lazy" style="max-width:100%;width:320px" src="漢中經典/'+n+'.webp"><figcaption>'+n+'</figcaption></figure>').join('')+'</main>'));
}
console.log('Hanzhong: chapter 16 continuous model/UI simulation, six locations and two portrait events.');
