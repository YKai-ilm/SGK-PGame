'use strict';
const fs=require('fs'),path=require('path'),D=require('../variants/five-v-five/五關經典資料.js'),{names}=require('./prepare-five-passes-assets.cjs'),root=path.resolve(__dirname,'..');
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),game=path.join(root,'dist/swallow'),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,v)=>fs.writeFileSync(path.join(dir,n),v);
 const copy=(from,to)=>{fs.mkdirSync(path.dirname(path.join(dir,to)),{recursive:true});fs.copyFileSync(from,path.join(dir,to));};
 const assets=new Set(['五關經典資料.js','五關經典劇情.js','經典事件演出.js','經典事件演出.css','平原驛道-v1.webp','古城驛道-v1.webp',...D.scenes.map(s=>s.image),...names.map(n=>'五關經典/'+n+'.webp')]);for(const n of assets)copy(path.join(game,n),n);
 for(const[n,to]of [['simulation.js','五關重測.js'],['isolation.js','五關重測隔離.js']])copy(path.join(__dirname,'five-passes-episode',n),to);
 write('五關經典互動模擬.html',fs.readFileSync(path.join(__dirname,'five-passes-episode/simulation.html'),'utf8').replace('<!--edition-->','<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script>').replace('href="蜀線第8章攻略.html"',edition==='swallow'?'href="蜀線第8章攻略.html"':'href="副章節劇情.html?id=8-3"'));
 const status=edition==='swallow'?'已實裝':'規劃中／共用劇情預演',catalog={},rows=[];
 for(const s of D.scenes){const id='five-passes-'+s.id,points=s.links.map(l=>({name:l.label,x:l.at[0],y:l.at[1],kind:l.label==='離開'?'exit':'place',conditional:!!l.requires,note:'通往'+D.name(l.to)+(l.requires?'，須完成本關交代。':'，可原路返回。')}));
 if(s.id===D.start)points.push({name:'離開',x:27,y:94,kind:'exit',note:'回徐州方向驛道。'});
 for(const d of D.steps.filter(d=>d.scene===s.id))points.push({name:d.label,x:d.at[0],y:d.at[1],kind:'npc',conditional:true,note:d.lines.map(v=>v.join('：')).join('／')});
 for(const b of Object.values(D.battles).filter(b=>b.scene===s.id))points.push({name:'迎敵',x:50,y:60,kind:'event',conditional:true,note:b.name+'；須先讀敵情，退敗不放行。'});
 if(s.service&&!points.some(p=>p.name===s.service.npc))points.push({name:s.service.npc,x:50,y:29,kind:'npc',note:s.service.rest?'20金幣住宿，恢復存活武將HP與隊伍SP，不復活。':s.service.text});
 if(s.id==='bank')points.push({name:'接續古城',x:50,y:20,kind:'place',conditional:true,note:'讀完孫乾消息後，回原驛道選古城去向。'});
 catalog[id]={points};rows.push({id,name:s.name,image:s.image,group:s.group,status,continuationStages:['8-3','9-1'],continuationKind:s.group==='千里重聚'?'story':'place',fivePassesPreview:true,desc:s.service?'可進可回的室內。'+(s.service.rest?'客棧提供休整。':s.service.facility? s.service.facility+'沿用日常功能與當期供貨。':s.service.text):'千里走單騎的可走場景，門口、人物與放行條件分開；車仗隨行，已走路線可折返。',guide:'掛印封金 → 東嶺 → 洛陽 → 汜水鎮國寺 → 滎陽 → 黃河渡關 → 古城。'});
 }
 for(const[d,i]of D.steps.filter(d=>d.art).map((d,i)=>[d,i]))rows.push({id:'five-passes-art-'+d.id,name:i?'護嫂過關':'掛印封金',image:d.art,group:'千里重聚',status,continuationStages:['8-3','9-1'],continuationKind:'story',fivePassesPreview:true,atlasEventImage:true,desc:'手機直版完整構圖，人物採原創服飾與黑影明暗面；事件插畫另有可走場景。',guide:'在'+D.name(d.scene)+'與'+d.label+'交談時播放。'});
 let atlas=read('劇情場景圖鑑.js');if(!atlas.includes('(s.beihaiPreview?'))throw Error('atlas preview insertion missing');atlas=atlas.replace('(s.beihaiPreview?', '(s.fivePassesPreview?\'<a href="五關經典互動模擬.html">進入五關連續重測 →</a>\':s.beihaiPreview?');
 atlas=atlas.replace('const atlasNavigation=','scenes.push(...'+JSON.stringify(rows)+');Object.assign(laterAtlasCatalog,'+JSON.stringify(catalog)+');LaterAtlasMarkers.install(scenes,laterAtlasCatalog);\nconst atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 const body='<section id="five-passes"><h3>千里走單騎・掛印封金與過五關</h3><p><strong>'+status+'</strong>。接在8-3徐州分道完成與9-1古城驛道之間。循關羽護送甘、糜二夫人的行跡，正式戰鬥由關羽迎敵，原編隊與軍師配置在返回場景時恢復，傷勢、經驗及物品消耗保留。</p><ol><li>徐州方向驛道選「關羽去向」。寓所接陳震家書、掛印封金，出門辭曹；胡華莊收胡班家書。</li><li>東嶺與孔秀交談後迎戰。勝後進守備署問守吏放行；兵舍、糧庫、馬廄可往返。</li><li>洛陽看破孟坦誘敵與韓福暗箭，迎戰二將；護車入城後問甘夫人。城內客棧、驛站、役所、商店、民居與編輯所各有入口。</li><li>汜水問卞喜，入鎮國寺茶室聽普淨暗示。回前庭識破伏計，擊退卞喜，再向普淨辭行。</li><li>滎陽守備署見王植，客棧將家書交胡班。回城側門接車，迎住追兵，再問胡班確認放行。</li><li>滑州渡關守備署見秦琪，回關內迎戰。勝後問船家，自己走到渡船過河。</li><li>黃河北岸聽張遼止追、孫乾報訊，選「接續古城」回原驛道，再選「古城去向」。原城門三鼓、蔡陽戰與兄弟相認仍需完成。</li></ol><p>五戰各自保存勝利與交代。勝利不自動傳送，退敗回前一處且不放行；返回、重載與重讀不重發獎勵。更新前已走完8-3的舊檔保留原古城通行，尚未進古城者可自願補走；已進9章的存檔不倒退。五關不代替第22章的洛陽交城與復市。</p><p><a href="五關經典互動模擬.html">進入五關連續重測</a> · <a href="劇情場景圖鑑.html">查看場景、字卡與室內</a></p><p>故事依<a href="https://zh.wikisource.org/wiki/三國演義/第027回">《三國演義》第二十七回</a>及相鄰回目改寫。</p></section>';
 for(const ch of [8,9]){const n='蜀線第'+ch+'章攻略.html';if(fs.existsSync(path.join(dir,n)))write(n,read(n).replace('</main>',body+'</main>'));}
 write('副章節劇情.html',read('副章節劇情.html').replace('</body>','<script>if(["8-3","9-1"].includes(new URLSearchParams(location.search).get("id"))){const p=document.createElement("section");p.innerHTML='+JSON.stringify(body)+';document.querySelector("main").append(p);}</script></body>'));
 write('場景重測.html',read('場景重測.html').replace('<div id="scenes">','<p><a href="五關經典互動模擬.html">千里走單騎・掛印封金到古城連續重測</a></p><div id="scenes">'));
 write('經典素材預覽.html',read('經典素材預覽.html').replace('</body>','<h2>過五關・可走場景與黑影事件圖</h2><a href="五關經典互動模擬.html">進入五關連續重測</a>'+names.map(n=>'<figure><img loading="lazy" src="五關經典/'+n+'.webp" alt="'+n+'" style="max-width:100%;max-height:680px;width:auto;height:auto"><figcaption>'+n+'</figcaption></figure>').join('')+'</body>'));
}
console.log('Five passes: 37 scenes, 21 receipts, 5 native battles, original portrait art and independent two-edition handbook/simulation.');
