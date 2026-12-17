'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=path.resolve(__dirname,'..'), dist=path.join(root,'dist');
const read=p=>fs.readFileSync(p,'utf8');
const ensure=(b,m)=>{if(!b)throw new Error(m)};
const replace=(s,p,r)=>{ensure(typeof p==='string'?s.includes(p):p.test(s),'Missing handbook anchor: '+p);return s.replace(p,r)};
const get=p=>{const x={};x.window=x;vm.runInNewContext(read(path.join(root,p)),x,{timeout:1000});return x};
const old=get('副章節劇情資料.js').StorySubchapters;
const guide=get('攻略版本資料.js'),{GuideChapterRows:rows,GuideEditions:editions}=guide;
const ids=['1-1','1-2','1-3','2-1','2-2','2-3','2-4','3-1','3-2','3-3','4-1','4-2'];
ensure(JSON.stringify(old.map(x=>x.id))===JSON.stringify(ids),'Unexpected historic chapter inventory');
const specs={
'1-1':['揭榜與實際接受邀請才是劇情同行；抽到字卡不等於加入。訪店是引導，不另加「店家全聊」的通關條件。','查看桃源村與張飛家位置','劇情場景圖鑑.html'],
'1-2':['走到張飛家、確認關張同行，才銜接飲宴與桃園結義。未結義分支保留；不以攻略頁的敘事順序取代遊戲交通條件。','查看桃園原場景與插畫','劇情場景圖鑑.html'],
'1-3':['護村、森林救援、回劉母家正式餞行屬不同事件。進入徐州不會自動結算沒有完成的桃園事件。'],
'2-1':['從徐州城內接委託，先查隊長失聯、救援，再追回糧車並覆命；只贏其中一戰不算交接完成。'],
'2-2':['護糧完整覆命後由陶謙確認成軍，不因只完成單場戰鬥而領成軍獎勵。'],
'2-3':['先聽糜太公，再接糜貞待嫁；說媒受成軍等條件影響。歷史詳解的進度是定親，勿將它視為已舉行婚禮。'],
'2-4':['藥童交付、雲龍山救援和回徐州見華陀是可選支線；後期三丹配方及譙縣遷居是另一段規劃，不是此處解鎖項目。','查看雲龍山原場景與救援位置','雲龍山場景預覽.html'],
'3-1':['聽徐州軍情後赴前線，依路線先後接戰，兩次回報帶往漢軍會師。戰鬥編制與節奏以本款為準。','接續漢軍會師','漢軍會師攻略.html'],
'3-2':['先讀南陽軍情報告，再查宛城敵情。勸降是可選分支，持有書信不等於交付；父子尋藥、十九區礦洞與戰後回訪請按本款現行指引。','看宛城查訪、礦洞與勸降現行走法','宛城討伐攻略.html'],
'3-3':['按廣宗、下曲陽與章末覆命推進。張梁、張寶的處置和後續張角線是分支，不把敵將戰鬥敗退當作劇情死亡。','查看廣宗討伐步驟','廣宗討伐攻略.html','查看下曲陽討伐步驟','下曲陽討伐攻略.html'],
'4-1':['徐州領令、陳留登記、聯軍營地受令，是同一條旅程的三個轉點。','查看檄文再起現行走法','檄文再起攻略.html'],
'4-2':['軍需吏交付任務後，赴前線接應，與孫堅交接再回營覆命；正式主線至本節。','查看接應先鋒現行走法','接應先鋒攻略.html']
};
const groups=[['taoyuan','桃園聚義',['1-1','1-2','1-3']],['xuzhou-chapter','徐州點兵',['2-1','2-2','2-3','2-4']],['yellow-turban','黃巾烽火',['3-1','3-2','3-3']],['dong','討董會盟',['4-1','4-2']]];
const originals=read(path.join(root,'蜀陣營主線架構.html'));
const rawPlan=originals.match(/<section id="chapters">[\s\S]*?<\/section>/)?.[0];
ensure(rawPlan&&(rawPlan.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr>/g)||[]).length===20,'Original outline must have 20 chapters');
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const home='行旅手冊.html', progress='劇情進度與規劃.html', main='蜀國主線攻略.html', detail='副章節劇情.html';
const a=(url,label)=>'<a href="'+h(url)+'">'+h(label)+'</a>';
const detailLink=id=>detail+'?id='+id;
const contextCss='<style>.story-subheading{margin:1.35rem 0 .3rem}.story-provenance{border-left:3px solid #aab492;padding:.45rem .85rem}.story-path{display:flex;flex-wrap:wrap;gap:.4rem 1rem}.story-cardlist{margin:.6rem 0 1rem}.story-history :is(p,li){overflow-wrap:anywhere}.story-reader article[hidden]{display:none}.story-reader th{text-align:left}</style>';
const write=(dir,f,s)=>{s=replace(s,/window\.GUIDE_PAGES=(\[[^;]*?\]);/,(_m,value)=>'window.GUIDE_PAGES='+JSON.stringify([...new Set([...JSON.parse(value),home,main,progress,detail,'蜀陣營主線架構.html'])])+';');if(!dir.includes(path.join('swallow','guide')))s=s.replace(/href="#([^"<>]+)"/g,(_m,hash)=>'href="'+f+'#'+hash+'"');fs.writeFileSync(path.join(dir,f),s,'utf8')};
const shell=(oldPage,title,body)=>{let s=oldPage;s=replace(s,/<title>[^<]*<\/title>/,'<title>'+h(title)+'｜行旅手冊</title>');s=replace(s,'</head>',contextCss+'</head>');return replace(s,/<main>[\s\S]*?<\/main>/,()=>'<main class="story-reader">'+body+'</main>')};
const pairs=x=>Array.isArray(x)?x:[];
const rule=(isSw,id,dir)=>{
  const parts=specs[id];const links=[];
  for(let i=1;i<parts.length;i+=2) if(fs.existsSync(path.join(dir,parts[i+1]))) links.push(a(parts[i+1],parts[i]));
  let sentence=isSw?'本款採五人回合制，不沿用原案的即時波次、秒數或走防獎勵數字。':'本款採即時走圖塔防，依各關部署、波次和領取條件；不套用吞食的回合戰鬥。';
  if(['1-1','1-2','1-3','2-1','2-2','2-3','2-4','3-1'].includes(id))sentence+=' 最新實際獎勵依本款遊戲公告、成就或完成提示，舊數值留在下方作對照。';
  return '<h3>本款玩法與領取依據</h3><p>'+h(sentence)+'</p>'+(links.length?'<p class="story-path">'+links.join('　')+'</p>':'');
};
for(const isSw of [false,true]){
 const dir=isSw?path.join(dist,'swallow','guide'):path.join(dist,'guide');
 const name=isSw?'三哥吞食':'三國走圖塔防';
 const base=read(path.join(dir,progress));
 const sections=groups.map(([anchor,title,chapterIds],i)=>{
   let body=chapterIds.map(id=>{const d=old.find(x=>x.id===id);return '<li id="story-'+id+'"><strong>'+a(detailLink(id),id+' '+d.name)+'</strong><br>'+h(specs[id][0])+'</li>'}).join('');
   if(i===2)body=body.replace('<li id="story-3-2">','<li>'+a('漢軍會師攻略.html','章內承接・漢軍會師')+'</li><li id="story-3-2">');
   return '<section id="'+anchor+'"><h2>第 '+(i+1)+' 章・'+title+'</h2><ul class="story-cardlist">'+body+'</ul></section>';
 }).join('');
 const chapterNav='<nav aria-label="主章節目錄" class="story-path">'+groups.map(([id,title])=>a('#'+id,title)).join('')+' '+a('#chapters','六篇、二十章骨架')+'</nav>';
 const rawClean=rawPlan.replace(/(<td>)<a href="討董會盟劇情提案.html">(4．討董會盟)<\/a>/,'$1<a href="#dong">$2</a>');
 let n=0;
 const planTable=rawClean.replace('<th>可變部分與關卡方向</th>','<th>可變部分與關卡方向</th><th>本款正式遊戲</th>').replace(/(<tbody>)([\s\S]*?)(<\/tbody>)/,(_,b,body,e)=>b+body.replace(/<tr>([\s\S]*?)<\/tr>/g,(_r,c)=>{
   n++;const status=n<4?'已實裝':n===4?(isSw?'已實裝至討董章末離營':'已實裝至 4-2；4-3 起未接入'):(isSw&&n===20&&rows.some(row=>/^20-[1-5]$/.test(row[0])&&row[3]==='已實裝')?'已實裝至 '+rows.filter(row=>/^20-[1-5]$/.test(row[0])&&row[3]==='已實裝').at(-1)[0]+'；路線依副章節標示。':isSw&&n===19&&rows.some(row=>/^19-[1-5]$/.test(row[0])&&row[3]==='已實裝')?'已實裝至 '+rows.filter(row=>/^19-[1-5]$/.test(row[0])&&row[3]==='已實裝').at(-1)[0]+'；後續按副章節正式標示。':isSw&&n===18&&rows.some(row=>row[0]==='18-4'&&row[3]==='已實裝')?'已全數開放，至 18-4 白帝夜燈。第19章另案。' :isSw&&n===18&&rows.some(row=>row[0]==='18-3'&&row[3]==='已實裝')?'已實裝至 18-3 夷陵退路；18-4 起未開放。' :isSw&&n===18&&rows.some(row=>row[0]==='18-2'&&row[3]==='已實裝')?'已實裝至 18-2 閬中更鼓；18-3 起未開放。' :isSw&&n===18&&rows.some(row=>row[0]==='18-1'&&row[3]==='已實裝')?'已實裝至 18-1 成都即位；18-2 起仍為規劃':isSw&&n===17&&rows.some(row=>row[0]==='17-3'&&row[3]==='已實裝')?'已實裝全章（至 17-3 麥城三路）':isSw&&n===17&&rows.some(row=>row[0]==='17-2'&&row[3]==='已實裝')?'已實裝至 17-2 江口失守；17-3 仍為規劃':isSw&&n===17&&rows.some(row=>row[0]==='17-1'&&row[3]==='已實裝')?'已實裝至 17-1 襄樊軍報；17-2 起仍為規劃':isSw&&n===16&&rows.some(row=>row[0]==='16-3'&&row[3]==='已實裝')?'已實裝全章（至 16-3 漢水迴營）':isSw&&n===16&&rows.some(row=>row[0]==='16-2'&&row[3]==='已實裝')?'已實裝至 16-2 定軍山令；16-3 仍為規劃':isSw&&n===16&&rows.some(row=>row[0]==='16-1'&&row[3]==='已實裝')?'已實裝至 16-1 陽平守糧；16-2 起仍為規劃':isSw&&n===15&&rows.some(row=>row[0]==='15-3'&&row[3]==='已實裝')?'已實裝全章（至 15-3 成都交印）':isSw&&n===15&&rows.some(row=>row[0]==='15-2'&&row[3]==='已實裝')?'已實裝至 15-2 馬超來書；15-3 仍為規劃':isSw&&n===15&&rows.some(row=>row[0]==='15-1'&&row[3]==='已實裝')?'已實裝至 15-1 巴郡釋嚴顏；15-2 起仍為規劃':isSw&&n===14&&rows.some(row=>row[0]==='14-4'&&row[3]==='已實裝')?'已實裝全章（至 14-4 雒城會報）':isSw&&n===14&&rows.some(row=>row[0]==='14-3'&&row[3]==='已實裝')?'已實裝至 14-3 雒城雁信；14-4 仍為規劃':isSw&&n===14&&rows.some(row=>row[0]==='14-2'&&row[3]==='已實裝')?'已實裝至 14-2 葭萌迎援；14-3 起仍為規劃':isSw&&n===14&&rows.some(row=>row[0]==='14-1'&&row[3]==='已實裝')?'已實裝至 14-1 涪城接印；14-2 起仍為規劃':isSw&&n===13&&rows.some(row=>row[0]==='13-5'&&row[3]==='已實裝')?'已實裝至第 13 章章末：江上婚盟':isSw&&n===13&&rows.some(row=>row[0]==='13-4'&&row[3]==='已實裝')?'已實裝至 13-4 桂陽安民；13-5 仍為規劃':isSw&&n===13&&rows.some(row=>row[0]==='13-3'&&row[3]==='已實裝')?'已實裝至 13-3 長沙兩將；13-4 起仍為規劃':isSw&&n===13&&rows.some(row=>row[0]==='13-2'&&row[3]==='已實裝')?'已實裝至 13-2 武陵零陵；13-3 起仍為規劃':isSw&&n===13&&rows.some(row=>row[0]==='13-1'&&row[3]==='已實裝')?'已實裝至 13-1 江陵議盟；13-2 起仍為規劃':isSw&&n===12&&rows.some(row=>row[0]==='12-3'&&row[3]==='已實裝')?'第 12 章已實裝至章末：華容餘路':isSw&&n===12&&rows.some(row=>row[0]==='12-2'&&row[3]==='已實裝')?'已實裝至 12-2 赤壁應火；12-3 仍為規劃':isSw&&n===12&&rows.some(row=>row[0]==='12-1'&&row[3]==='已實裝')?'已實裝至 12-1 江上會議；12-2、12-3 仍為規劃':isSw&&n===11&&rows.some(row=>row[0]==='11-3'&&row[3]==='已實裝')?'已實裝全章（至 11-3 橋頭點名）':isSw&&n===11&&rows.some(row=>row[0]==='11-2'&&row[3]==='已實裝')?'已實裝至 11-2 坡下找車；11-3 仍為規劃':isSw&&n===11&&rows.some(row=>row[0]==='11-1'&&row[3]==='已實裝')?'已實裝至 11-1 樊城改旗；11-2、11-3 仍為規劃':isSw&&n===10&&rows.some(row=>row[0]==='10-3'&&row[3]==='已實裝')?'已實裝全章（至 10-3 新野退路）':isSw&&n===10&&rows.some(row=>row[0]==='10-2'&&row[3]==='已實裝')?'已實裝至 10-2 茅廬三訪；10-3 仍為規劃':isSw&&n===10&&rows.some(row=>row[0]==='10-1'&&row[3]==='已實裝')?'已實裝至 10-1 新野安民；10-2、10-3 仍為規劃':isSw&&n===5?'已實裝全章':isSw&&n===6?'已實裝全章（至 6-3 徐州交印）':isSw&&n===9&&rows.some(row=>row[0]==='9-3'&&row[3]==='已實裝')?'已實裝全章（至 9-3 汝南再結援）':isSw&&n===9&&rows.some(row=>row[0]==='9-2'&&row[3]==='已實裝')?'已實裝至 9-2 城門三聲；9-3 仍為規劃':isSw&&n===9&&rows.some(row=>row[0]==='9-1'&&row[3]==='已實裝')?'已實裝至 9-1 前路有故人；9-2、9-3 仍為規劃':isSw&&n===8&&rows.some(row=>row[0]==='8-3'&&row[3]==='已實裝')?'已實裝全章（至 8-3 徐州分道）':isSw&&n===8&&rows.some(row=>row[0]==='8-2'&&row[3]==='已實裝')?'已實裝至 8-2 衣帶出關；8-3 仍為規劃':isSw&&n===8&&rows.some(row=>row[0]==='8-1'&&row[3]==='已實裝')?'已實裝至 8-1 青梅聞雷；8-2、8-3 仍為規劃':isSw&&n===7&&rows.some(row=>row[0]==='7-3'&&row[3]==='已實裝')?'已實裝全章（至 7-3 白門樓）':isSw&&n===7&&rows.some(row=>row[0]==='7-2'&&row[3]==='已實裝')?'已實裝至 7-2 下邳水門；白門樓仍為規劃':isSw&&n===7&&rows.some(row=>row[0]==='7-1'&&row[3]==='已實裝')?'已實裝至 7-1 小沛求宿；水門戰及白門樓仍為規劃':'尚未接入；主線規劃');return '<tr data-design-chapter="'+n+'">'+c+'<td>'+status+'</td></tr>';
 })+e);
 ensure(n===20,'Outline row count changed');
 const ancillary=rows.filter(x=>x[0]==='後續').map(x=>'<li><strong>'+h(x[1])+'</strong>：'+h(x[isSw?3:2])+'。'+h(x[4])+'</li>').join('');
 const plan='<h1>蜀陣營主線架構｜'+name+'</h1><p class="story-path">'+a(home+'#archive','‹ 返回手冊・規劃紀錄')+' '+a(main,'查看本款主線攻略')+'</p><p class="story-provenance">沿用分版前定下的六篇二十章與故事分支。正式遊戲目前到 '+h(editions[isSw?'swallow':'defense'].last.split(' ')[0])+'；規劃不是可遊玩內容，也不是重測目錄。</p>'+chapterNav+'<section id="principles"><h2>主線與分支原則</h2><p>劇情解鎖、交通通行和獎勵分開判定。桃園未結義仍可依既有條件赴徐州；華陀初現與宛城勸降書為可選支線。普通戰鬥敗退不改變角色的劇情生死。</p></section>'+planTable+sections+'<section><h2>已定案或持續規劃的支線</h2><ul>'+ancillary+'</ul></section>';
 write(dir,progress,shell(base,'蜀陣營主線架構',plan));
 // The canonical old anchor path is kept inside each edition as well.
 write(dir,'蜀陣營主線架構.html',shell(base,'蜀陣營主線架構',plan));
 let content=old.map(d=>{
   const chapter=groups.find(g=>g[2].includes(d.id));const heading=d.id+'．'+d.name+'｜'+d.chapter;
   const isDraft=d.dialogueNote||'這是當時的對話紀錄或草案，未覆蓋本款實際台詞。';
   return '<article data-chapter="'+d.id+'" hidden><p>'+a(progress+'#'+chapter[0],'‹ 主章節與副章節目錄')+'　'+a(main,'本款蜀國主線攻略')+'</p><h1>'+h(heading)+'</h1><nav aria-label="本章副章節" class="story-path">'+chapter[2].map(id=>a(detailLink(id),id+' '+old.find(x=>x.id===id).name)).join('')+'</nav><p class="story-provenance"><strong>已收錄於本款正式主線</strong>。'+h(isSw&&d.id==='4-2'?specs[d.id][0].replace('正式主線至本節。','現在可在聯軍營地接4-3。'):specs[d.id][0])+'</p><h2>場所與人物</h2><p>'+h(d.people)+'</p>'+rule(isSw,d.id,dir)+'<div class="story-history"><h2>原版完整劇情順序</h2><p class="story-provenance">以下保留分版前的詳細說明。原文中的波次、數字、舊流程及「待確認」描述是設計沿革，不代表本款現行戰鬥或獎勵。先看上面的本款說明；已另列現行攻略時以該頁為準。</p><p>'+h(d.status)+'</p><ol>'+pairs(d.steps).map(([k,v])=>'<li><h3>'+h(k)+'</h3><p>'+h(v)+'</p></li>').join('')+'</ol>'+(pairs(d.dialogue).length?'<h2>'+h(d.dialogueTitle||'新增銜接對話草案')+'</h2><p>'+h(isDraft)+'</p><ul>'+d.dialogue.map(x=>'<li>'+h(Array.isArray(x)?x.join('：'):x)+'</li>').join('')+'</ul>':'')+'<h2>獎勵與解鎖（分版前紀錄）</h2><ul>'+pairs(d.rewards).map(x=>'<li>'+h(x)+'</li>').join('')+'</ul><h2>與原有內容的對照</h2><div class="scroll"><table><tbody>'+pairs(d.changes).map(([k,v])=>'<tr><th scope="row">'+h(k)+'</th><td>'+h(v)+'</td></tr>').join('')+'</tbody></table></div></div></article>';
 }).join('');
 const picker='<p id="story-unknown" hidden>找不到這個副章節。'+a(progress,'返回主線章節目錄')+'</p><noscript><p>'+a(progress,'查看章節目錄')+'；開啟 JavaScript 可讀取指定章節。</p></noscript><script>(()=>{const id=new URLSearchParams(location.search).get("id")||"1-1";const page=[...document.querySelectorAll("[data-chapter]")].find(e=>e.dataset.chapter===id);if(page){page.hidden=false;document.title=page.querySelector("h1").textContent+"｜行旅手冊"}else document.getElementById("story-unknown").hidden=false;})();</script>';
 write(dir,detail,shell(base,'副章節詳細攻略',content+picker));
 let homeHTML=read(path.join(dir,home));
 if(isSw){
   homeHTML=replace(homeHTML,'前段劇情沿革・續篇攻略與重測','副章節詳解・前段沿革與後續篇章');
   homeHTML=homeHTML.replace(/<details[^>]*>\s*<summary>直接查看蜀線章節與段落<\/summary>[\s\S]*?<\/details>/,'');
   const source=read(path.join(dir,main));
   let revised=source;
   for(const id of ids){
     const re=new RegExp('(<article id="early-'+id+'">[\\s\\S]*?<h3>[^<]+<\\/h3>)');
     revised=replace(revised,re,(_m,heading)=>heading+'<p>'+a(detailLink(id),'讀 '+id+' 完整副章節解析')+'</p>');
   }
   revised=replace(revised,'‹ 返回行旅手冊</a>','‹ 返回行旅手冊</a>　'+a(progress,'查看六篇二十章規劃'));
   write(dir,main,revised);
 }else{
   homeHTML=replace(homeHTML,'<h2>場景與劇情</h2><div class="grid">','<h2>場景與劇情</h2><div class="grid"><a class="card" href="'+main+'"><strong>蜀國主線・桃園到五丈原</strong><br><span class="status">已實裝章節與副章節詳解・後續故事規劃</span></a>');
   write(dir,main,shell(base,'蜀國主線攻略','<h1>蜀國主線攻略｜三國走圖塔防</h1><p class="story-path">'+a(home+'#scenes','‹ 返回行旅手冊')+' '+a(progress,'查看六篇二十章規劃')+'</p><p>正式遊戲主線至 4-2 接應先鋒。從桃園、徐州、黃巾到討董會盟，以下是本款攻略；只收進度已確認的關卡。後續到五丈原在規劃頁，不代表走防已開放。</p><nav class="story-path">'+groups.map(([id,title])=>a('#'+id,title)).join('')+'</nav>'+sections+'<p>'+a(progress+'#chapters','4-3 到五丈原：查看後續規劃')+'</p>'));
 }
 // Homepage keeps the current product layout; its planning tab no longer duplicates the old status table.
 homeHTML=replace(homeHTML,/(<section id="archive"><h2>實裝進度與規劃<\/h2>)[\s\S]*?(?=<div class="grid">)/,(_m,start)=>start+'<p class="story-provenance">這裡查設計骨架與本款實裝邊界；玩家路線在「場景與劇情」。</p><a class="card" href="'+progress+'"><strong>蜀陣營主線架構</strong><br><span class="status">六篇二十章・各章設計及本款正式進度</span></a>');
 homeHTML=homeHTML.replaceAll('分版前唯讀封存</a>','分版前文字索引</a>　'+a('https://66767d39.sgk-pgame.pages.dev/guide/行旅手冊','分版前原版手冊（原版面與圖片）'));
 write(dir,home,homeHTML);
}
console.log('Handbook story overlay: 2 edition layouts, 12 original chapter details per edition, 20 planning rows per edition. Frozen archive and game outside guide are not touched.');
