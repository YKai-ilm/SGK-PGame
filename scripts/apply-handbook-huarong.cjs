'use strict';
const fs=require('fs'),path=require('path'),D=require('../variants/five-v-five/華容經典資料.js'),{names}=require('./prepare-huarong-assets.cjs'),root=path.resolve(__dirname,'..');
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow'),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,v)=>fs.writeFileSync(path.join(dir,n),v);
 const copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 for(const n of ['華容經典資料.js','華容經典劇情.js','華容餘路劇情.js','江陵議盟劇情.js','華容道-v1.webp','華容避難歇腳處-v1.webp','江陵南渡-v1.webp','經典事件演出.js','經典事件演出.css',...Object.values(D.scenes).map(s=>s.image)])copy(path.join(game,n),n);
 for(const n of names)copy(path.join(game,'華容經典',n+'.webp'),'華容經典/'+n+'.webp');
 copy(path.join(__dirname,'huarong-episode/simulation.js'),'華容重測.js');copy(path.join(__dirname,'huarong-episode/isolation.js'),'華容重測隔離.js');
 write('華容經典互動模擬.html',fs.readFileSync(path.join(__dirname,'huarong-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',rows=[],catalog={};
 for(const[n,s]of Object.entries(D.scenes)){
  const id='huarong-classic-'+n,points=s.exits.map(([name,x,y])=>({name,x,y,kind:'exit',note:'返回華容道，原路可回水寨。'}));
  for(const step of D.steps.filter(a=>a.scene===n))points.push({name:step.label,x:step.at[0],y:step.at[1],kind:'event',conditional:true,note:step.lines.map(l=>l.join('：')).join('／')});catalog[id]={points};
  rows.push({id,name:n,image:s.image,group:'赤壁聯盟',status,continuationStages:['12-3'],continuationKind:'story',huarongPreview:true,desc:n===D.hall?'軍令與回帳請罪在帳內進行；沿用既有中軍帳底圖。':'山口為可走外景，底部原路返回；攔道與讓路各有事件畫面。',guide:'軍帳受令 → 原華容民車通行 → 探路軍士 → 山口攔道與義釋 → 查退路 → 回帳請罪、求情與覆命。'});
 }
 for(const n of names.filter(n=>n!=='華容山口-v1'))rows.push({id:'huarong-classic-'+n,name:n.replace('-v1',''),image:'華容經典/'+n+'.webp',group:'赤壁聯盟',status,continuationStages:['12-3'],continuationKind:'story',huarongPreview:true,atlasEventImage:true,desc:'演義橋段事件插畫，另有可走的山口與軍議帳；不代替場景。',guide:'曹操親自出場與關羽相逢，義釋不等於戰鬥勝利或俘虜獎勵。'});
 let atlas=read('劇情場景圖鑑.js');atlas=atlas.replace('(s.emptyCityPreview?', '(s.huarongPreview?\'<a href="華容經典互動模擬.html">進入華容連續重測 →</a>\':s.emptyCityPreview?');
 const roadPoints=[{name:'軍議帳',x:29,y:76,kind:'place',note:'領軍令及義釋後回帳覆命；原路返回。'},{name:'華容山口',x:71,y:76,kind:'place',conditional:true,note:'聽完探路軍士後出現；底部離開回華容道。'},{name:'探路軍士',x:44,y:53,kind:'npc',conditional:true,note:'受令且原民車通行後，才說明山口親見曹軍的軍報。'}];
 atlas=atlas.replace('const atlasNavigation=','scenes.push(...'+JSON.stringify(rows)+');Object.assign(laterAtlasCatalog,'+JSON.stringify(catalog)+');for(const s of scenes){if(s.id==="huarong-road-live"){s.huarongPreview=true;s.desc="原民車救助完成後，接山口義釋與回帳覆命；新舊存檔依各自前置。";s.guide="原民車救助與軍帳受令、山口義釋、回帳覆命各自保存。";laterAtlasCatalog[s.id]??={points:[]};laterAtlasCatalog[s.id].points.push(...'+JSON.stringify(roadPoints)+');}}LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\nconst atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const body='<h3>華容道・軍令與舊恩</h3><p><strong>'+status+'</strong>。原民車與歇腳棚保留；另依《三國演義》補軍帳受令、山口相逢與回帳請罪。</p><ol><li>赤壁戰後清點、魯肅回報完成，再由水寨自行赴華容。</li><li>從華容道進軍議帳，聽諸葛亮下令與關羽立軍令。可先回水寨整備。</li><li>沿原流程問前哨、看軍盔、問逃難者、聽劉備、確認留路。民車通行後，另找探路軍士，才能進山口。</li><li>山口先見曹操，再聽關羽念及舊恩，接著點「讓開道路」。攔道和義釋呈現兩張不同事件圖。</li><li>問巡路軍士確認曹軍離開，再循底部出口回華容道、進軍議帳；關羽請罪、劉備求情、諸葛亮記過。最後一句才完成新增軍務。</li><li>回華容道，自選赴江陵南渡；也能探望歇腳棚，再原路回來。</li></ol><p>新開始華容的進度必須兩段都完成。更新前已開始或完成華容者保留原進度與江陵通行，可自願回訪補看；不回退後續劇情。關羽出場依古城相認及點名，不依收藏卡或戰鬥編隊。此段不另開戰、不發獎，不把義釋算成擊敗曹操，也不改寫其他人物命運。</p><p><a href="華容經典互動模擬.html">進入華容連續重測</a> · <a href="劇情場景圖鑑.html">場景圖鑑</a></p><p>橋段依據：<a href="https://zh.wikisource.org/wiki/三國演義/第050回">演義第50回</a>、<a href="https://zh.wikisource.org/wiki/三國演義/第051回">第51回開篇</a>，為小說改編。</p>';
 const image=(n,label)=>'<figure><img loading="lazy" src="華容經典/'+n+'.webp" alt="'+label+'" style="max-width:100%;max-height:680px;width:auto;height:auto"><figcaption>'+label+'</figcaption></figure>';
 let chapter=read('蜀線第12章攻略.html');chapter=chapter.replace(/(<section id="stage-12-3">[\s\S]*?<h2>[^<]+<\/h2>)/,s=>s+body+image('華容攔道-黑影直版-v1','華容攔道')+image('華容義釋-黑影直版-v1','關羽義釋曹操')).replaceAll('場景重測.html?scene=shu-12-3','華容經典互動模擬.html');write('蜀線第12章攻略.html',chapter);
 let detail=read('副章節劇情.html');detail=detail.replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==="12-3"){const p=document.createElement("section");p.innerHTML='+JSON.stringify(body)+';(document.querySelector(\'[data-chapter="12-3"]\')||document.querySelector("main")).prepend(p);}</script></body>');write('副章節劇情.html',detail);
 let test=read('場景重測.html');test=test.replace('<div id="scenes">','<p><a href="華容經典互動模擬.html">華容道・民車留路與關羽義釋連續重測</a></p><div id="scenes">');test=test.replace("else if(['shu-12-1','shu-12-2']", "else if(new URLSearchParams(location.search).get('scene')==='shu-12-3')location.replace('華容經典互動模擬.html');else if(['shu-12-1','shu-12-2']");write('場景重測.html',test);
 let red=read('赤壁重測.js');red=red.replaceAll('場景重測.html?scene=shu-12-3','華容經典互動模擬.html');write('赤壁重測.js',red);
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</body>','<h2>華容義釋</h2><a href="華容經典互動模擬.html">進入華容連續重測</a>'+names.map(n=>image(n,n)).join('')+'</body>'));
}
console.log('Huarong: original civilians retained, mountain pass and military tent, ten stages, distinct event art and isolated guides.');
