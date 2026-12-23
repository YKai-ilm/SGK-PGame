'use strict';
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),D=require('../variants/five-v-five/虎牢經典資料.js'),{names}=require('./prepare-hulao-assets.cjs');
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 const copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 for(const n of ['虎牢經典資料.js','虎牢鏖戰進度.js','虎牢鏖戰劇情.js','關城內景.js','討董聯軍營地-v1.webp','虎牢關前陣-v1.webp','虎牢關關內-v1.webp','共用室內場景/役所-v1.webp'])copy(path.join(game,n),n);
 for(const n of names)copy(path.join(game,'虎牢經典',n+'.webp'),'虎牢經典/'+n+'.webp');
 copy(path.join(__dirname,'hulao-episode/isolation.js'),'虎牢重測隔離.js');copy(path.join(__dirname,'hulao-episode/simulation.js'),'虎牢重測.js');
 write('虎牢經典互動模擬.html',fs.readFileSync(path.join(__dirname,'hulao-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演';
 const rows=names.map((n,i)=>({id:'hulao-classic-'+n,name:n.replace(/-v\d+$/,''),image:'虎牢經典/'+n+'.webp',group:'虎牢關',status,continuationStages:['4-4'],continuationKind:'story',atlasEventImage:true,hulaoPreview:true,preview:'虎牢經典互動模擬.html',npc:i===0?'張飛、呂布':i===1?'劉備、關羽、張飛、呂布':'呂布、關前騎隊',desc:'事件插畫，隨關前對陣或戰後退兵對話顯示；不代替關前、關內與守備署。',guide:'領軍令 → 斥候問訊 → 實際同行三兄弟依序迎戰 → 玩家實戰 → 退兵戰況 → 關內守備署 → 回營覆命。'}));
 let atlas=read('劇情場景圖鑑.js');atlas=atlas.replace('(s.yuanmenPreview?', '(s.hulaoPreview?\'<a href="虎牢經典互動模擬.html">進入虎牢連續重測 →</a>\':s.yuanmenPreview?');
 const front={id:'hulao-approach-atlas',name:'虎牢關關外',image:'虎牢關前陣-v1.webp',group:'虎牢關',status,continuationStages:['4-4'],continuationKind:'story',desc:'可走關前場景，沿用原圖；可回營整備，勝後才進關內。',guide:'三英對陣、實戰及退兵戰況依序銜接；入關守備署勘路後，再回聯軍營地覆命。',preview:'虎牢經典互動模擬.html'};
 const markers={'hulao-approach-atlas':require('./later-atlas-markers.json').scenes['hulao-approach-atlas']};
 const insert='if(!scenes.some(s=>s.id==="hulao-approach-atlas"))scenes.push('+JSON.stringify(front)+');Object.assign(laterAtlasCatalog,'+JSON.stringify(markers)+');LaterAtlasMarkers.install(scenes,laterAtlasCatalog);scenes.push(...'+JSON.stringify(rows)+');for(const s of scenes)if(["hulao-approach-atlas","hulao-inner","hulao-inner-office"].includes(s.id)||/虎牢關守備署/.test(s.name)){s.hulaoPreview=true;s.preview="虎牢經典互動模擬.html";}\n';
 if(!atlas.includes('const atlasNavigation='))throw Error('虎牢圖鑑插入點遺失');atlas=atlas.replace('const atlasNavigation=',insert+'const atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const body='<h3>三英對陣與關內交接</h3><p><strong>'+status+'</strong>。完成汜水回營覆命後，向袁紹另領虎牢軍令；由營門步行到關前，先找斥候，再接呂布挑戰。</p><ol><li>三兄弟實際同行時，依序點張飛迎戰、關羽助戰、劉備持雙股劍加入。關前各段讀完後才選擇開始作戰或稍作準備。</li><li>正式遊戲仍由玩家進行五對五戰鬥。對陣插畫不會自動判勝；撤退、敗北可回營整備再來，不重讀已完成的對陣。</li><li>真正獲勝後回關前，點「關前戰況」見證呂布退向西道。讀完才開「進入虎牢關」。</li><li>關內有守備署、固定兵舍、糧庫、軍械所與馬廄。進守備署找斥候核對關道，再沿關內、關前原路回聯軍營地向袁紹覆命。</li></ol><p>實際同行名單與收藏、戰鬥編隊分開；兩位弟弟未同時在場時，由接應軍士安排本隊守陣，不顯示三英插畫或補造缺席者台詞。已領過舊虎牢軍令的存檔沿原流程續辦，既有勝果與獎勵保留；可用重測補看新橋段。戰鬥倒地不等於呂布死亡，也不直接送武將卡。</p><p><a href="虎牢經典互動模擬.html">進入虎牢連續重測</a> · <a href="劇情場景圖鑑.html">場景圖鑑</a></p>';
 const image=n=>'<figure><img loading="lazy" src="虎牢經典/'+n+'.webp" alt="'+n.replace(/-v\d+$/,'')+'" style="max-width:100%;height:auto"><figcaption>事件插畫・'+n.replace(/-v\d+$/,'')+'</figcaption></figure>';
 const chapter='蜀線第4章攻略.html';
 if(fs.existsSync(path.join(dir,chapter))){let s=read(chapter);s=s.replace(/(<section id="stage-4-4">[\s\S]*?<h2>[^<]+<\/h2>)/,x=>x+body+names.map(image).join(''));write(chapter,s);}
 else write(chapter,'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>虎牢鏖戰・三英對陣</title></head><body><main style="max-width:1000px;margin:auto;padding:20px;font:18px/1.8 serif"><a href="行旅手冊.html">行旅手冊</a><h1>第4章・討董會盟</h1><section id="stage-4-4"><h2>4-4 虎牢鏖戰</h2>'+body+names.map(image).join('')+'</section></main></body></html>');
 let detail=read('副章節劇情.html');detail=detail.replace(/(<article data-chapter="4-4"[^>]*>[\s\S]*?<\/nav>)/,x=>x+body);write('副章節劇情.html',detail);
 let trial=read('場景重測.html');trial=trial.replace("else if(new URLSearchParams(location.search).get('scene')==='shu-7-1')","else if(new URLSearchParams(location.search).get('scene')==='shu-4-4')location.replace('虎牢經典互動模擬.html');else if(new URLSearchParams(location.search).get('scene')==='shu-7-1')");
 if(!trial.includes("location.replace('虎牢經典互動模擬.html')"))throw Error('虎牢重測入口未接');trial=trial.replace('<div id="scenes">','<p><a href="虎牢經典互動模擬.html">虎牢三英・對陣、入關勘路與回營覆命</a></p><div id="scenes">');write('場景重測.html',trial);
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</body>','<h2>虎牢三英</h2><a href="虎牢經典互動模擬.html">進入虎牢連續重測</a>'+names.map(image).join('')+'</body>'));
}
console.log('Hulao: game-owned duel steps, true victory gate, existing pass/office, both atlases and isolated result simulation.');
