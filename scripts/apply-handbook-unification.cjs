'use strict';
const fs=require('fs'),path=require('path'),M=require('../variants/five-v-five/一統續篇資料.js');
const root=path.resolve(__dirname,'../dist'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const stageName=id=>M.chapters.flatMap(c=>c.stages).find(s=>s[0]===id)?.[1]||id;
const synopsis={
 '21-2':'外關核驗封，民車與守卒書據分查；議門或接戰後，仍須當面交值守簿才可入城。',
 '21-3':'長安糧倉、主街、太守府與醫館分開往返；宮城前庭及大殿另設。民糧、民戶去向和復市核完後簽雙軍令；醫館康復可稍後補查。',
 '22-1':'長安西線軍令先到外驛核，糧線議通或原生戰鬥後入永久關城，最後在守備署交簿。',
 '22-2':'洛陽外廓先辨主戰、留守、願議三方，再議門或接戰；入城另核城冊與民糧，才能往鄴。',
 '22-3':'鄴城議門／接戰只取得通行；軍籍、民籍分別點收，代簽官末句按印才完成魏方交割。',
 '23-1':'襄陽南驛核令，漢水渡口問渡頭、查客簿、由渡官交兩岸接應；城內商店與渡務分開。',
 '23-2':'老人傷戶與民糧分帳，護送或水地戰只讓船抵港；江陵再核實到，晚船可回頭補查。',
 '23-3':'江陵外港、安置所、水驛和城內街坊可往返。兩冊交清開濡須；當面安置與吳使答謝另留議門信任。',
 '24-1':'濡須外渡核民船及送糧名單，永久水寨內檢船、整備，再在守備署交航路。岸邊民居可問晚船線索。',
 '24-2':'建業外港核吳使與江陵民船證據，齊備可議門，未齊仍可接戰或返回補查；值守簿交完才開主街。',
 '24-3':'建業港務署核民港、城署核守軍。議門較早復市，攻城先查失散戶；兩筆與末句按印才完成吳方交割。',
 '25-1':'同一次旅程的魏、吳交割均完成後，回洛陽核復市通行及兩地民糧；缺一邊仍可逛舊城與回頭補辦。',
 '25-2':'魏、吳軍籍分冊安置，再由東市進宮城前庭、登洛陽王宮大殿，史官逐一核兩印來源；人物依實際病況出席或由姜維代議。',
 '25-3':'復市、安置與雙印均核過後，自行到宣詔臺聽完史官末句。完成後保留市集、回訪與原進度。'
};
const sceneStages=s=>{const ids=M.actions.filter(a=>a.scene===s.id).map(a=>a.stage);const primary={長安:'21-3',潼關:'22-1',洛陽:'22-2',鄴城:'22-3',襄陽:'23-1',江陵:'23-3',建業:'24-3','濡須水寨':'24-1'}[s.place]||M.chapters.find(c=>c.id===s.chapter).stages[0][0];return [...new Set([...ids,...(s.chapter===25?[]:[primary])])];};
for(const edition of ['swallow','defense']){
 const dir=path.join(root,edition==='swallow'?'swallow/guide':'guide'),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s),formal=edition==='swallow';
 for(const n of ['一統續篇資料.js','一統續篇劇情.js'])fs.copyFileSync(path.join(__dirname,'../variants/five-v-five',n),path.join(dir,n));
 fs.copyFileSync(path.join(__dirname,'unification-preview.js'),path.join(dir,'一統續篇重測.js'));
 fs.cpSync(path.join(root,'swallow/續篇場景'),path.join(dir,'續篇場景'),{recursive:true});
 for(const image of new Set(M.scenes.filter(s=>s.image.startsWith('共用室內場景/')).map(s=>s.image))){fs.mkdirSync(path.dirname(path.join(dir,image)),{recursive:true});fs.copyFileSync(path.join(root,'swallow',image),path.join(dir,image));}
 const nav=ch=>'<nav class="path" aria-label="本章副章節">'+(ch.id===21&&formal?'<a href="副章節劇情.html?id=21-1">21-1 渭水驛路</a>　':'')+ch.stages.map(([id,title])=>'<a href="副章節劇情.html?id='+id+'">'+id+' '+title+'</a>').join('　')+'</nav>';
 const status=formal?'已實裝':'規劃中／尚未接入走防';
 const condition=a=>{const key=k=>M.actions.find(v=>v.id===k)?.label||(k.startsWith('battle:')?'本次'+M.battles[k.slice(7)].label+'勝利':k==='support:west'?'東線先遣物資已抵達':k==='support:east'?'西線已點糧車抵達':k);return [a.requires.length?'前置：'+a.requires.map(key).join('、'):'',a.any?'擇一：'+a.any.map(key).join('／'):'',a.life?'病況須為：'+a.life.map(k=>M.lifeLabels[k]).join('／'):'',a.pang?'龐統須有可信的休養記錄':'',a.route?'僅建業接戰路線需要此項':'',a.bothSeals?'魏、吳兩份交割須屬同一次旅程且各冊齊全':'',a.market?'議門可辦；接戰先核失散戶再恢復市集':''].filter(Boolean).join('；');};

 function body(ch,id,title){
  const acts=M.actions.filter(a=>a.stage===id),sceneIds=new Set(acts.map(a=>a.scene)),places=M.scenes.filter(s=>sceneIds.has(s.id));
  return '<h1>'+id+'．'+title+'｜'+ch.title+'</h1>'+nav(ch)+'<p class="story-provenance"><strong>'+ (formal?'吞食蜀線 '+id+' 已實裝。':'走防規劃，未接入正式遊戲。')+'</strong>'+synopsis[id]+'</p><h2>場所與人物</h2><ul>'+places.map(s=>'<li>'+s.name+'：'+s.actors.map(n=>n.who).join('、')+'。<a href="場景重測.html?scene=unification-'+s.id+'">進入獨立重測</a></li>').join('')+'</ul><h2>劇情順序與條件</h2><ol>'+acts.map(a=>'<li><strong>'+a.label+'</strong>（'+M.scenes.find(s=>s.id===a.scene).name+'）<p>'+a.lines.map(l=>l[1]).join('')+'</p>'+(condition(a)?'<p>'+condition(a)+'。</p>':'')+'</li>').join('')+'</ol><h2>回訪、戰鬥與舊進度</h2><p>對話讀完末句才記交接；離開可循原路補辦。'+(formal?'接戰採吞食原生回合制，勝利照既有規則給金幣與經驗；':'此為共用劇情設計與吞食規則重測，走防戰鬥和獎勵尚待接入；')+'撤退、敗北不開門，已查線索保留。交割不重發獎勵，也不以收藏卡或戰鬥倒地判人物生死。攻略模擬獨立保存，不寫正式存檔。</p><p><a href="場景重測.html?scene=shu-'+id+'">從本節開始重測</a>　<a href="蜀線第'+ch.id+'章攻略.html">本章所有場所與路線</a></p>';
 }
 let detail=read('副章節劇情.html');for(const ch of M.chapters)for(const [id,title]of ch.stages){const article='<article data-chapter="'+id+'" hidden>'+body(ch,id,title)+'</article>',re=new RegExp('<article data-chapter="'+id+'"[^>]*>[\\s\\S]*?<\\/article>');detail=re.test(detail)?detail.replace(re,article):detail.replace('<p id="story-unknown"',article+'<p id="story-unknown"');}write('副章節劇情.html',detail);
 const head=detail.slice(0,detail.indexOf('<body>'));
 const sections=[];
 for(const ch of M.chapters){
  const relevant=M.scenes.filter(s=>sceneStages(s).some(id=>id.startsWith(ch.id+'-'))),routes=relevant.map(s=>'<li>'+s.name+' → '+s.exits.map(e=>e.target.startsWith('@')?e.target.slice(1):M.scenes.find(v=>v.id===e.target).name).join('、')+'</li>').join('');
  const cards=relevant.map(s=>'<section><h3>'+s.name+'</h3><img loading="lazy" style="width:280px;max-width:100%" src="'+s.image+'" alt="'+s.name+'"><p>'+s.actors.map(n=>n.who).join('、')+'</p><a href="場景重測.html?scene=unification-'+s.id+'">字卡與往返重測</a></section>').join('');
  const prior21=ch.id===21&&formal?read('蜀線第21章攻略.html').match(/<section id="stage-21-1">[\s\S]*?<\/section>/)?.[0]||'':'';
  write('蜀線第'+ch.id+'章攻略.html',head.replace(/<title>[^<]*<\/title>/,'<title>第'+ch.id+'章・'+ch.title+'｜'+(formal?'吞食':'走防')+'行旅手冊</title>')+'<body><main><p><a href="蜀國主線攻略.html">返回主線攻略</a>　<a href="行旅手冊.html">行旅手冊</a></p>'+prior21+ch.stages.map(([id,title])=>'<section id="stage-'+id+'">'+body(ch,id,title)+'</section>').join('')+'<h2>城鎮與任務轉點</h2><ul>'+routes+'</ul><div class="grid">'+cards+'</div></main></body></html>');
  sections.push('<section id="world-ch'+ch.id+'" data-design-chapter="'+ch.id+'"><h2>第 '+ch.id+' 章・'+ch.title+'</h2><p>'+status+'；架空續篇，兩線交割各自保留。</p><ul>'+(ch.id===21&&formal?'<li><a href="副章節劇情.html?id=21-1">21-1 渭水驛路</a><p>秋營驗封、驛丞登簿，醫棚與民車支線各自查證。</p></li>':'')+ch.stages.map(([id,title])=>'<li><a href="副章節劇情.html?id='+id+'">'+id+' '+title+'</a><p>'+synopsis[id]+'</p></li>').join('')+'</ul><p><a href="蜀線第'+ch.id+'章攻略.html">本章攻略與場所路線</a></p></section>');
 }
 for(const file of ['蜀國主線攻略.html','蜀國續篇.html','劇情進度與規劃.html']){
  if(!fs.existsSync(path.join(dir,file)))continue;
  let text=read(file);for(const ch of M.chapters)text=text.replace(new RegExp('<section id="world-ch'+ch.id+'"[^>]*>[\\s\\S]*?<\\/section>','g'),'');
  text=text.replace('</main>',sections.join('')+'</main>');
  if(formal)text=text.replaceAll('正式遊戲目前到 21-1 渭水驛路','正式遊戲目前到 25-3 宣告一統').replaceAll('桃園到關中','桃園到天下歸一');
  text=text.replace(/(<nav aria-label="蜀線章節">[\s\S]*?)(<\/nav>)/,(all,p,end)=>p.replace(/ · <a href="蜀線第21章攻略.html">21 關中開門<\/a>/,'')+M.chapters.map(c=>' · <a href="蜀線第'+c.id+'章攻略.html">'+c.id+' '+c.title+'</a>').join('')+end);write(file,text);
 }
 let preview=read('場景重測.html');preview=preview.replace('<script src="共用室內場景資料.js">','<script src="一統續篇資料.js"></script><script src="一統續篇劇情.js"></script><script src="一統續篇重測.js"></script><script src="共用室內場景資料.js">');preview=preview.replace('else if(window.CityInteriorPreview.mount','else if(window.UnificationPreview.mount(new URLSearchParams(location.search).get("scene"))){}else if(window.CityInteriorPreview.mount');preview=preview.replace('<div id="scenes"></div>','<p><a href="場景重測.html?scene=shu-21-2">21-2 至25-3・雙線交割與一統重測</a></p><div id="scenes"></div>');write('場景重測.html',preview);
 const records=M.scenes.map(s=>({id:'unification-'+s.id,name:s.name,image:s.image,group:s.place,status,desc:'架空續篇：'+sceneStages(s).map(k=>k+' '+stageName(k)).join('、')+'。'+(s.service?'固定設施可從所屬城內進出。':'實際場所、人物字卡與原路往返。'),npc:s.actors.map(n=>n.who).join('、'),guide:'通行、軍民冊與交割分開驗證；詳見本章解析。',preview:'場景重測.html?scene=unification-'+s.id,continuationStages:sceneStages(s),continuationKind:s.place==='荊襄通舟'?'story':'place'}));
 write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nStorySceneGuide.places.push(...'+JSON.stringify(records)+');\n');
 const points={},notes={},ids={};for(const s of M.scenes){const id='unification-'+s.id;ids[id]=id;points[id]=[...s.exits.map(e=>({label:e.label,x:e.x,y:e.y,text:'循路口前往，保留已核線索；前置未滿可原路補辦。'})),...s.actors.map(n=>({label:n.who,x:n.x,y:n.y,text:n.note||'點入互動重測可核本場所首次、未完成與回訪對話。'}))].map((n,i)=>{const key=id+':'+i;notes[key]=n.label+'：'+n.text;return [n.label,n.x,n.y,15,3.6,key];});}
 write('劇情場景圖鑑.js',read('劇情場景圖鑑.js').replace('const groups=','Object.assign(StoryGuidePoints,'+JSON.stringify(points)+');Object.assign(window.XuzhouGuideNotes,'+JSON.stringify(notes)+');Object.assign(window.SceneTestGuideIDs||(window.SceneTestGuideIDs={}),'+JSON.stringify(ids)+');\nconst groups='));
 const manifest=JSON.parse(read('product-manifest.json'));for(const ch of M.chapters)for(const [id,name]of ch.stages){const row=manifest.chapters.find(x=>x.id===id);if(row)Object.assign(row,{name,status});else manifest.chapters.push({id,name,status});}write('product-manifest.json',JSON.stringify(manifest,null,2));
 if(formal){
  write('吞食蜀線資料.js',read('吞食蜀線資料.js')+'\nfor(const c of '+JSON.stringify(M.chapters)+'){const old=SWALLOW_SHU_CHAPTERS.find(v=>v.chapter===c.id);if(old){old.title=c.title;}else SWALLOW_SHU_CHAPTERS.push({chapter:c.id,title:c.title,stages:[]});}\n');
  write('行旅手冊.html',read('行旅手冊.html').replaceAll('第 21 章・關中開門','第 25 章・天下歸一').replaceAll('桃園到關中','桃園到天下歸一'));
  for(const name of ['副章節劇情.html','蜀線第21章攻略.html','劇情場景圖鑑資料.js'])write(name,read(name).replaceAll('城門及內城尚未開放','城門交割另接21-2').replaceAll('長安外關與城門（規劃）','長安外關與城門').replaceAll('長安軍民交接（規劃）','長安軍民交接').replaceAll('已可外關問訊，城門交割未開放。','外關問訊後可接城門交割。'));
 }
}
console.log('21-2–25-3 detailed chapters, original scene art, cards and isolated shared-rule replay added to both handbooks with separate status.');
