'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..');
const D=require('../variants/five-v-five/赤壁經典資料.js');
const {names}=require('./prepare-red-cliffs-assets.cjs');
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 const copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 for(const n of ['赤壁經典資料.js','赤壁經典劇情.js','赤壁應火劇情.js','赤壁經典.css','桃園起兵.css','柴桑江營-v1.webp','赤壁水寨-v1.webp','共用室內場景/城主府大堂三-v2-方正議事廳.webp'])copy(path.join(game,n),n);
 for(const n of names)copy(path.join(game,'赤壁經典',n+'.webp'),'赤壁經典/'+n+'.webp');
 copy(path.join(__dirname,'red-cliffs-epic/isolation.js'),'赤壁重測隔離.js');copy(path.join(__dirname,'red-cliffs-epic/simulation.js'),'赤壁重測.js');
 write('赤壁經典互動模擬.html',fs.readFileSync(path.join(__dirname,'red-cliffs-epic/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',rows=[],points={},notes={};
 for(const [name,d]of Object.entries(D.scenes)){
  const id='red-cliffs-epic-'+name;
  rows.push({id,name,image:d.image,group:name===D.hall?'柴桑':name===D.altar?'七星壇':'赤壁聯盟',status,continuationStages:[name===D.hall?'12-1':'12-2'],continuationKind:[D.hall,D.altar].includes(name)?'place':'story',desc:name===D.fire?'火攻號令後江面切換為火燒連環船；前後地形一致。':'必經赤壁經典橋段；各階段字卡依進度顯示。',guide:'可循出口往返，中途離開保留進度；借箭、風信與火攻須依序完成。',preview:'赤壁經典互動模擬.html',peripheral:true});
  const ps=[...d.exits.map(e=>[e[0],e[1],e[2],'前往'+e[3]+'；完成第'+e[4]+'項安排後開放。']),...D.steps.filter(s=>s[1]===name).map(s=>[s[2],s[3],s[4],s[5].map(l=>l.join('：')).join('／')])];
  points[id]=ps.map(([label,x,y,note],i)=>{const key=id+':'+i;notes[key]=note;return[label,x,y,Math.max(12,label.length*2.7+3),d.wide?5.7:3.6,key];});
 }
 for(const[name,image]of [['火燒連環船','火燒連環船-直版-v2'],['戰後江岸','戰後江岸-直版-v2']]){
  const id='red-cliffs-epic-'+name;rows.push({id,name,image:'赤壁經典/'+image+'.webp',group:'赤壁聯盟',status,continuationStages:['12-2'],continuationKind:'story',desc:name==='戰後江岸'?'接應戰勝利後回到此處，清點舟隻，再向魯肅回報。':'火船引燃北岸船陣，隨後步行到接應水寨迎敵。',guide:'與觀江臺共用地理配置，保留戰前、火攻與戰後三張原圖。',preview:'赤壁經典互動模擬.html',peripheral:true});
  const shore=name==='戰後江岸'?[['清點舟',62,58,'接應戰勝利後清點；清點後仍須找魯肅回報。'],['魯肅',47,78,'勝利且完成清點才可結案。'],['赴華容',83,90,'魯肅完成回報後才出現。']]:[['黃蓋',58,74,'先聽黃蓋交代接應燈號。'],['周瑜',35,79,'聽完部署後，此處改為迎敵字卡，進入原生接應戰。'],['看接應舟',62,58,'未勝利時只能察看，不能提前結算清點。']];
  points[id]=[...shore,['離開',88,78,'返回柴桑江營；保留本段進度。'],['觀江臺',20,74,'返回火攻觀江臺。']].map(([label,x,y,note],i)=>{const key=id+':'+i;notes[key]=note;const at=D.shorePositions[label==='離開'?'回柴桑':label];return[label,...(at||[x,y]),Math.max(12,label.length*2.7+3),3.6,key];});
 }
 for(const row of rows){delete row.peripheral;row.epicPreview=true;row.npc=D.steps.filter(s=>s[1]===row.name).map(s=>s[2]).join('、')||'黃蓋、周瑜、魯肅';}
 let atlas=read('劇情場景圖鑑.js');
 atlas=atlas.replace("(s.peripheral?", "(s.epicPreview?'<a href=\"'+esc(s.preview)+'\">進入赤壁連續重測 →</a>':s.peripheral?");
 if(!atlas.includes('const atlasNavigation='))throw Error('赤壁圖鑑插入點遺失');
 atlas=atlas.replace('const atlasNavigation=','scenes.push(...'+JSON.stringify(rows)+');Object.assign(StoryGuidePoints,'+JSON.stringify(points)+');Object.assign(XuzhouGuideNotes,'+JSON.stringify(notes)+');window.XuzhouAtlasSceneIDs.push(...'+JSON.stringify(rows.map(r=>r.id))+');\nconst atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const sections=`<section id="stage-12-1"><h2>12-1 江上會議</h2><p>${status}。長坂橋頭收完口信後赴柴桑江營，保留原名冊、船號與醫糧安排。從江營進入獨立議盟廳，聽張昭、諸葛亮與周瑜辯論，由孫權正式定盟，再前往觀江臺。柴桑城內與日常設施仍可往返。</p><p><a href="赤壁經典互動模擬.html">從議盟廳開始連續重測</a></p></section>
 <section id="stage-12-2"><h2>12-2 赤壁應火</h2><ol><li>觀江臺：魯肅解說南北船陣與水勢。</li><li>借箭船埠：諸葛亮借船、束草人、候霧登船。</li><li>霧江草船：擂鼓受箭 → 調轉船頭 → 收鼓返航；回船埠找軍需交箭。</li><li>議盟廳：黃蓋苦肉計 → 闞澤回報詐降。敵營經過以軍報敘事呈現，不把玩家直接傳入曹營。</li><li>觀江臺：龐統回報連環船陣，再上七星壇。</li><li>七星壇：祭風、核風旗；東南風起後前往火攻觀江臺。</li><li>火攻觀江臺：黃蓋核燈號，確認撤離火船，發火攻號令。江面展開火燒連環船。</li><li>接應水寨：黃蓋交代燈號、周瑜部署岸上接應，進入原生戰鬥。撤退／敗北回柴桑，可重整再來。</li><li>勝利後：戰後江岸清點接應舟，再向魯肅回報。未清點或未回報均不能結案。</li></ol><p>借箭、連環計及風信保存於本次進度，來回不重做；新流程不能跳過前置直接迎敵。舊檔已開始原接應部署或戰鬥者維持原流程，不重發獎勵；想看完整新增橋段可使用獨立重測。</p><p><a href="赤壁經典互動模擬.html">進入赤壁連續互動模擬</a></p></section>
 <section id="stage-12-3"><h2>12-3 華容餘路</h2><p>赤壁接應戰、清點、魯肅回報都完成後，從水寨確認前往華容道。沿用原有接應、避難歇腳處與後續路線；一場火攻不代替傷者與百姓的安置。可原路回水寨及柴桑，之後依原流程赴江陵。</p><p><a href="場景重測.html?scene=shu-12-3">華容餘路原有重測</a></p></section>`;
 const chapterPath=path.join(dir,'蜀線第12章攻略.html');
 const chapter=fs.existsSync(chapterPath)?read('蜀線第12章攻略.html'):null;
 const imageHTML=(file,label)=>'<figure><img loading="lazy" src="'+file+'" alt="'+label+'" style="width:100%;max-width:800px;height:auto;border-radius:8px"><figcaption>'+label+'</figcaption></figure>';
 const enhanced=sections.replace('</h2>', '</h2>'+imageHTML('柴桑江營-v1.webp','柴桑江營・整備與醫糧仍保留')).replace('<h2>12-2 赤壁應火</h2>','<h2>12-2 赤壁應火</h2>'+imageHTML('赤壁經典/赤壁江面對峙-直版-v2.webp','戰船對峙')+imageHTML('赤壁經典/草船借箭-直版-v2.webp','霧江借箭')+imageHTML('赤壁經典/火燒連環船-直版-v2.webp','火燒連環船'));
 if(chapter){
  // Retain the chapter layout and original art; point to the same current simulation instead of the obsolete shortcut route.
  const replacement=Object.fromEntries([...enhanced.matchAll(/<section id="stage-(12-[123])">([\s\S]*?)<\/section>/g)].map(m=>[m[1],m[0]]));
  let updated=chapter.replace(/<section id="stage-(12-[12])">[\s\S]*?<\/section>/g,(old,id)=>replacement[id].replace('</section>','<details><summary>保留的江營／水寨與原事件圖</summary>'+[...old.matchAll(/<img\b[^>]+>/g)].map(m=>m[0]).join('')+'</details><p><a href="副章節劇情.html?id='+id+'">完整副章節解析</a></p></section>'));
  const oldTrial=/<section class="shu-route" id="world-route">[\s\S]*?<\/section><script>[\s\S]*?<\/script>/;
  if(!oldTrial.test(updated))throw Error('赤壁舊章節重測入口未找到');
  updated=updated.replace(oldTrial,'<section id="world-route"><h2>連續互動重測</h2><p>議盟、借箭、風信與火攻共用一套流程；重測獨立保存，不更動正式存檔。</p><p><a href="赤壁經典互動模擬.html">進入赤壁連續重測</a> · <a href="場景重測.html?scene=shu-12-3">華容餘路重測</a> · <a href="赤壁素材預覽.html">查看場景版本</a></p></section>');
  write('蜀線第12章攻略.html',updated);
 }else{
  const head='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>赤壁聯盟・共用故事規劃</title><style>body{margin:0;background:#f8f4e8;color:#294236;font:18px/1.8 serif}main{max-width:1000px;margin:auto;padding:24px}a{color:inherit}section{margin:28px 0}figure{margin:16px 0}</style></head>';
  write('蜀線第12章攻略.html',head+'<body><main><h1>第12章・赤壁聯盟</h1><p><strong>走防共用故事預演；正式進度仍到4-2。</strong></p><nav><a href="行旅手冊.html">行旅手冊</a> <a href="劇情場景圖鑑.html">場景圖鑑</a></nav>'+enhanced+'</main></body></html>');
 }
 let test=read('場景重測.html');test=test.replace("else if(window.WeiwaterPreview", "else if(['shu-12-1','shu-12-2'].includes(new URLSearchParams(location.search).get('scene')))location.replace('赤壁經典互動模擬.html');else if(window.WeiwaterPreview");test=test.replace('<div id="scenes">','<p><a href="赤壁經典互動模擬.html">赤壁經典・軍議至火攻與戰後清點</a></p><div id="scenes">');write('場景重測.html',test);
 if(!test.includes("['shu-12-1','shu-12-2']")){test=test.replace('else if(window.UnificationPreview',"else if(['shu-12-1','shu-12-2'].includes(new URLSearchParams(location.search).get('scene')))location.replace('赤壁經典互動模擬.html');else if(window.UnificationPreview");write('場景重測.html',test);}
 write('赤壁素材預覽.html','<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>赤壁經典・原圖版本預覽</title><style>body{background:#f8f4e8;color:#294236;font:18px/1.7 serif;max-width:1000px;margin:auto;padding:20px}img{max-width:100%;max-height:900px}figure{margin:24px 0}</style></head><body><a href="劇情場景圖鑑.html">返回圖鑑</a> · <a href="赤壁經典互動模擬.html">進入連續重測</a><h1>赤壁經典・場景版本</h1><p>原始 PNG 已保留；此處顯示相同尺寸的 WebP。草船三態與江岸戰前、火攻、戰後依遊戲進度切換。</p>'+names.map(n=>imageHTML('赤壁經典/'+n+'.webp',n)).join('')+'</body></html>');
 // Keep the detailed chapter entry in the existing subchapter page; no replacement by a test layout.
 let detail=read('副章節劇情.html');detail=detail.replace('</body>','<script>if(["12-1","12-2"].includes(new URLSearchParams(location.search).get("id"))){const p=document.createElement("p");p.innerHTML=\'<a href="蜀線第12章攻略.html#stage-\'+new URLSearchParams(location.search).get("id")+\'">新增經典完整解析：議盟、借箭、連環與火攻 →</a>\';(document.querySelector("main")||document.body).prepend(p);}</script></body>');write('副章節劇情.html',detail);
}
console.log('Red Cliffs: shared episode, both atlases and isolated continuous simulation.');
