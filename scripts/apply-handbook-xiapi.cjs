'use strict';
// Keep shared art in both guides; the dedicated formal watergate currently belongs only to Swallow.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),assert=require('node:assert/strict'),vm=require('node:vm');
const scope={window:{}};vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../攻略版本資料.js'),'utf8'),scope,{timeout:1000});
const source=path.join(__dirname,'handbook-world-scenes');
const data=JSON.parse(fs.readFileSync(path.join(source,'下邳素材來源.json'),'utf8'));
const cache=path.resolve(__dirname,'../.asset-cache');fs.mkdirSync(cache,{recursive:true});
const jobs=data.assets.map(a=>{
 const input=path.join(source,a.original),bytes=fs.readFileSync(input);
 assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),a.sha256,'Preserved original: '+a.name);
 return {input,output:path.join(cache,a.sha256+'-q88-guide.webp'),width:a.width,height:a.height};
});
cp.execFileSync(process.execPath,['-e',`const fs=require('fs'),sharp=require('sharp');(async()=>{for(const j of JSON.parse(process.argv[1])){if(!fs.existsSync(j.output))await sharp(j.input).webp({quality:88,effort:5}).toFile(j.output);const m=await sharp(j.output).metadata();if(m.width!==j.width||m.height!==j.height)throw Error('Scene dimensions changed');}})().catch(e=>{console.error(e);process.exit(1)});`,JSON.stringify(jobs)],{cwd:path.resolve(__dirname,'..'),stdio:'inherit'});

for(const edition of ['defense','swallow']){
 const live=edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='7-2'&&r[3]==='已實裝');
 const towerLive=edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='7-3'&&r[3]==='已實裝');
 const root=path.resolve(__dirname,'../dist',edition==='defense'?'guide':'swallow/guide');
 const read=n=>fs.readFileSync(path.join(root,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(root,n),s);
 const putBefore=(n,marker,content)=>{const s=read(n);assert(s.includes(marker),n);write(n,s.replace(marker,()=>content+marker));};
 fs.mkdirSync(path.join(root,'shu-scenes'),{recursive:true});
 data.assets.forEach((a,i)=>fs.copyFileSync(jobs[i].output,path.join(root,'shu-scenes',a.published)));
 fs.copyFileSync(path.join(__dirname,'handbook-overlay/shu-scenes/xiapi.webp'),path.join(root,'shu-scenes/xiapi.webp'));
 const preview='下邳場景預覽.html';
 const boot=read('行旅手冊.html').match(/<script>window\.GUIDE_(?:VERSION|EDITION)[\s\S]*?<\/script>/)?.[0];assert(boot);
 const cards=[...data.assets.map(a=>({id:a.id,name:a.name,image:'shu-scenes/'+a.published,desc:a.name==='下邳城內'?'沿用徐州俯視城鎮畫風；街坊、役所院落、水道、商鋪與通往城樓的側道分開配置。':'城內側城門樓與開放前庭，留出戰後對話站位；並非日常商店或城主府。'})),{id:'xiapi-waterfront',name:'下邳城外水岸（沿用候選）',image:'shu-scenes/xiapi.webp',desc:'保留既有城外圖，供水門任務外圍接應使用；圖中是跨河陸路城門，沒有水閘，不能視為水門專用底圖。'}];
 if(live){
  fs.copyFileSync(path.join(source,'xiapi-watergate.webp'),path.join(root,'shu-scenes/xiapi-watergate.webp'));
  cards.push({id:'xiapi-watergate',name:'下邳水門',image:'shu-scenes/xiapi-watergate.webp',desc:'吞食 7-2 的水門專用底圖：由下邳城外步行進場，先向陳登確認船與乾路，勝後回到同一處核對船、人、傷者。'});
 }
 const title=live?'下邳城外、水門、城內與白門樓':'下邳城內與白門樓';
 const access=towerLive?'吞食 7-2 下邳水門與 7-3 白門樓已開放。':live?'吞食 7-2 下邳水門已開放。':'場景已補畫，正式遊戲尚未接入。';
 const boundary=towerLive?'水門清點後由城外入城，再從城內前往白門樓交接。':live?'清點後可由城外入城；白門樓是 7-3 規劃。':'兩款沿用相同美術，劇情與獎勵依各款進度分開。';
 const simulation=edition==='swallow'?'<p><a href="蜀線第7章攻略.html#world-route">試走第 7 章地點與返回路線</a></p>':'<p>此處共用場景美術；走防第 7 章的正式戰鬥與互動尚未接入。</p>';
 write(preview,'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'・場景預覽</title>'+boot+'<style>body{margin:0;background:#f4f0e3;color:#294236;font:17px/1.8 system-ui}main{max-width:960px;margin:auto;padding:20px}a{color:#285c50}section{border:1px solid #c6ceb7;background:#fffdf4;padding:18px;margin:20px 0;border-radius:10px}img{display:block;width:100%;max-width:520px;height:auto;margin:auto}h1{font-size:28px}</style></head><body><main><p><a href="行旅手冊.html#scenes">返回本款行旅手冊</a> · <a href="劇情場景圖鑑.html">場景圖鑑</a></p><h1>'+title+'</h1><p><strong>'+access+'</strong>'+boundary+'PNG 原圖完整保留，網頁使用原尺寸 WebP。</p>'+simulation+cards.map(c=>'<section id="'+c.id+'"><h2>'+c.name+'</h2><p>'+c.desc+'</p><img src="'+c.image+'" alt="'+c.name+'" width="1024" height="1536" loading="lazy"><p><a href="'+c.image+'">查看場景圖</a></p></section>').join('')+'</main><script src="攻略版本資料.js"></script><script src="攻略獨立介面.js"></script></body></html>');
 const entries=cards.map(c=>({...c,group:'下邳',status:towerLive&&c.id==='baimen-tower'?'正式場景／7-3':live&&c.id==='xiapi-watergate'?'正式場景／7-2':live&&c.id==='xiapi-town'?'正式場景／7-2 清點後可入城':live&&c.id==='xiapi-waterfront'?'正式轉點／非水門專用圖':c.id==='xiapi-waterfront'?'沿用候選／非水門專用圖':'已繪場景／正式劇情未接入',npc:towerLive&&c.id==='baimen-tower'?'曹操、劉備、糜竺':live&&c.id==='xiapi-watergate'?'陳登、高順、張遼':c.id==='baimen-tower'?'曹操、劉備、糜竺（規劃）':c.id==='xiapi-waterfront'?'陳登、船人（規劃）':'城中居民與店家（待配置）',guide:live?(c.id==='baimen-tower'?(towerLive?'7-3 正式場景；非新戰鬥。':'7-3 規劃；尚未開放。'):'正式 7-2 可達；手冊不發獎、不讀寫正式存檔。'):edition==='swallow'?'攻略路線可試走；下邳尚未接入正式遊戲，不發獎、不寫入正式存檔。':'共用美術預覽；走防正式主線仍到 4-2，後段劇情另行接入。',preview:preview+'#'+c.id,previewOnly:!live||c.id==='baimen-tower'&&!towerLive}));
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='8-1'&&r[3]==='已實裝')){
  const eight=[
   {id:'xuchang-town-live',name:'許昌城內（許都）',image:'shu-scenes/xuchang-town.webp',desc:'青梅聞雷的正式城鎮。可往官署門前或原路回驛路；正式版武器、防具與道具店正常買賣，這個章節試走不模擬交易。',npc:'市井居民'},
   {id:'xudu-office-live',name:'許都官署門前',image:'shu-scenes/xudu.webp',desc:'沿用原官署前庭圖作轉點；城內和青梅庭各有底圖。',npc:'官署'},
   {id:'xudu-plum-live',name:'許都青梅庭',image:'shu-scenes/xudu-plum-court.webp',desc:'先聽青梅問答，雷起收杯後再向內侍問東廊；東廊只提示，聽完後再由玩家從東廊前往外驛。',npc:'曹操、劉備、內侍'}
  ];
  const out=scope.window.GuideChapterRows.some(r=>r[0]==='8-2'&&r[3]==='已實裝');
  if(out)eight.push({id:'xudu-outer-post-live',name:'許都外驛',image:'shu-scenes/xudu-outer-post.webp',desc:'8-2 正式場景；驛舍私下聽密信，外院另外驗原有赴徐州文書。驗文與玩家自行出關分開。',npc:'內侍、驛卒',stage:'8-2'});
  entries.push(...eight.map(c=>({...c,group:'許都',status:'正式場景／'+(c.stage||'8-1'),guide:'本節無戰鬥、新固定獎或武將入隊。',preview:'副章節劇情.html?id='+(c.stage||'8-1'),previewOnly:false})));
  if(scope.window.GuideChapterRows.some(r=>r[0]==='8-3'&&r[3]==='已實裝'))entries.push({id:'xuzhou-outer-post-live',group:'徐州',name:'徐州外驛（封城）',image:'shu-scenes/xuzhou-outer-post.webp',desc:'車冑封城後的外驛；驛棚、原路與部隊撤離的集結岔路分開。無入城口，勝後要走集結岔路才記分道。',npc:'車冑、外驛守軍',status:'正式場景／8-3',guide:'可回徐州方向驛道；古城會合屬第9章。',preview:'副章節劇情.html?id=8-3',previewOnly:false});

 }
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='9-1'&&r[3]==='已實裝'))entries.push(
  {id:'gucheng-approach-live',group:'古城',name:'古城驛道',image:'shu-scenes/gucheng-approach.webp',desc:'右側驛棚聽故人線索；知道方向後可去古城西門外，底部可回徐州方向驛道。',npc:'驛卒、劉備',status:'正式場景／9-1',guide:'此處只問去向與安排傷者，沒有相認或入隊。',preview:'副章節劇情.html?id=9-1',previewOnly:false},
  {id:'gucheng-westgate-live',group:'古城',name:'古城西門外',image:'shu-scenes/gucheng-westgate.webp',desc:'西門外守卒交代追兵與放箭提醒。閉門不開；鼓台僅可查看，底部回驛道。',npc:'守卒',status:'正式場景／9-1',guide:'三鼓、蔡陽與相認另屬9-2，尚未開放。',preview:'副章節劇情.html?id=9-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='9-2'&&r[3]==='已實裝'))entries.push(
  {id:'gucheng-westgate-inner-live',group:'古城',name:'古城西門內',image:'shu-scenes/gucheng-westgate-inner.webp',desc:'蔡陽戰後須另敲第三聲，在門外主動選入城才到前庭。相認要見本人，再補登名簿；從畫面上方原門回西門外。',npc:'劉備、關羽、張飛、軍吏',status:'正式場景／9-2',guide:'前庭不開商店；不等同開放汝南。',preview:'副章節劇情.html?id=9-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='9-3'&&r[3]==='已實裝'))entries.push(
  {id:'runan-camp-live',group:'汝南',name:'汝南營地',image:'shu-scenes/runan-camp.webp',desc:'清點走散的人，向趙雲本人確認願留下，最後問驛卒新野邀約。由原路可回古城前庭。',npc:'劉備、趙雲、驛卒',status:'正式場景／9-3',guide:'不是商店或外驛；赴新野另見 10-1。',preview:'副章節劇情.html?id=9-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='10-1'&&r[3]==='已實裝'))entries.push(
  {id:'xinye-country-road-live',group:'新野',name:'新野鄉路',image:'shu-scenes/xinye-country-road.webp',desc:'從汝南應邀前往；在鄉路聽劉表、劉備，再向穀倉外徐庶認車印，可以原路返回。',npc:'劉表、劉備、徐庶',status:'正式場景／10-1',guide:'不是新野城或南道；隆中從鄉路另行前往。',preview:'副章節劇情.html?id=10-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='10-2'&&r[3]==='已實裝'))entries.push(
  {id:'longzhong-cottage-live',group:'隆中',name:'隆中茅廬外',image:'shu-scenes/longzhong-cottage.webp',desc:'前兩次只拜訪童子；各自回到新野鄉路再來。第三訪才聽說先生在屋內。',npc:'童子',status:'正式場景／10-2',guide:'可走下方原路回新野鄉路。',preview:'副章節劇情.html?id=10-2',previewOnly:false},
  {id:'longzhong-hall-live',group:'隆中',name:'隆中草堂',image:'shu-scenes/longzhong-hall.webp',desc:'第三訪自主入屋，聽完諸葛亮本人答覆；可以原路回茅廬外。',npc:'諸葛亮、劉備',status:'正式場景／10-2',guide:'聽了承諾不會自動改編隊、發卡或開南道。',preview:'副章節劇情.html?id=10-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='10-3'&&r[3]==='已實裝'))entries.push(
  {id:'xinye-south-road-live',group:'新野',name:'新野南道',image:'shu-scenes/xinye-south-road.webp',desc:'聽徐庶、劉備布置南撤，打一場守路；普通回鄉路不算護送。',npc:'徐庶、劉備',status:'正式場景／10-3',guide:'勝後可另走南路到收隊處。',preview:'副章節劇情.html?id=10-3',previewOnly:false},
  {id:'xinye-south-rally-live',group:'新野',name:'南道外・收隊處',image:'shu-scenes/xinye-south-rally.webp',desc:'實際護送至此再問斥候，才算章末完成，可原路返回。',npc:'斥候',status:'正式場景／10-3',guide:'不通襄陽、樊城或長坂。',preview:'副章節劇情.html?id=10-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='11-1'&&r[3]==='已實裝'))entries.push(
  {id:'fancheng-south-gate-live',group:'樊城',name:'樊城南門外',image:'shu-scenes/fancheng-south-gate.webp',desc:'先查易旗，分開離城與留城名冊，最後問軍士缺車線索；可循原路返回收隊處。',npc:'斥候、劉備、軍士',status:'正式場景／11-1',guide:'不進樊城、不過河、不開長坂。',preview:'副章節劇情.html?id=11-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='11-2'&&r[3]==='已實裝'))entries.push(
  {id:'changban-footpath-live',group:'長坂',name:'長坂坡下',image:'shu-scenes/changban-footpath.webp',desc:'先問趙雲、鄉民，查斷輪與竹籬；迎曹純、張郃，勝利後仍要另送孩子。',npc:'趙雲、鄉民',status:'正式場景／11-2',guide:'不是長坂橋；可回樊城。',preview:'副章節劇情.html?id=11-2',previewOnly:false},
  {id:'changban-rearguard-live',group:'長坂',name:'坡下後隊接應處',image:'shu-scenes/changban-rearguard.webp',desc:'勝後自主前往，再確認孩子交接；仍可返回坡下。',npc:'趙雲、接應人員',status:'正式場景／11-2',guide:'糜夫人下落留給後續名冊；不提前開橋頭。',preview:'副章節劇情.html?id=11-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='11-3'&&r[3]==='已實裝'))entries.push(
  {id:'changban-bridgehead-live',group:'長坂',name:'長坂橋頭',image:'shu-scenes/changban-bridgehead.webp',desc:'橋頭軍士說明鬆木板與先行者，劉備核名簿後，再問驛使江夏口信。',npc:'橋頭軍士、劉備、驛使',status:'正式場景／11-3',guide:'只在近岸活動，可原路回後隊，不過橋、不到江夏。',preview:'副章節劇情.html?id=11-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='12-1'&&r[3]==='已實裝'))entries.push(
  {id:'chaisang-river-camp-live',group:'柴桑',name:'柴桑江營',image:'shu-scenes/chaisang-river-camp.webp',desc:'先與魯肅、周瑜議事，再登荊州名冊、確認接應舟。碼頭不啟航。',npc:'魯肅、周瑜、諸葛亮、軍需',status:'正式場景／12-1',guide:'可回橋頭；不是赤壁水寨。',preview:'副章節劇情.html?id=12-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='12-2'&&r[3]==='已實裝'))entries.push(
  {id:'red-cliffs-water-camp-live',group:'赤壁',name:'赤壁水寨',image:'shu-scenes/red-cliffs-water-camp.webp',desc:'黃蓋、周瑜交代後才可迎戰。勝留水寨，另清點接應舟並聽魯肅；可以原路回柴桑。',npc:'黃蓋、周瑜、魯肅',status:'正式場景／12-2',guide:'不登舟；赴華容另見 12-3。',preview:'副章節劇情.html?id=12-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='12-3'&&r[3]==='已實裝'))entries.push(
  {id:'huarong-road-live',group:'赤壁',name:'華容道',image:'shu-scenes/huarong-road.webp',desc:'先問前哨，再查遺盔、辨逃難民車；向劉備問退路，回報前哨才結章。',npc:'前哨、逃難者、劉備',status:'正式場景／12-3',guide:'能回赤壁水寨，不開戰或前往江陵。',preview:'副章節劇情.html?id=12-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='13-1'&&r[3]==='已實裝'))entries.push(
  {id:'jiangling-south-landing-live',group:'荊南',name:'江陵南渡',image:'shu-scenes/jiangling-south-landing.webp',desc:'先找到魯肅與劉備，再讀四郡回函、由書吏分冊。長沙封內附空白田契，不視為讓地。',npc:'魯肅、劉備、書吏',status:'正式場景／13-1',guide:'繫舟只看，不開其它郡縣。',preview:'副章節劇情.html?id=13-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='13-2'&&r[3]==='已實裝'))entries.push(
  {id:'southern-jingzhou-valley-live',group:'荊南',name:'荊南河谷',image:'shu-scenes/southern-jingzhou-valley.webp',desc:'武陵渡工與渡冊在左，右側零陵糧棚。守糧一戰後先完成兩件事才覆命。',npc:'郡吏、劉備、武陵渡工、零陵守糧卒',status:'正式場景／13-2',guide:'可原路返江陵；渡冊不是登舟選項。',preview:'副章節劇情.html?id=13-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='13-3'&&r[3]==='已實裝'))entries.push(
  {id:'changsha-outskirts-live',group:'荊南',name:'長沙城外',image:'shu-scenes/changsha-outskirts.webp',desc:'閉城門與城外糧棚分開。先談私糧再比兵，兩將戰後各自答允。',npc:'黃忠、蜀軍使節、軍吏、魏延',status:'正式場景／13-3',guide:'不開城門、不強制換編隊，可回荊南河谷。',preview:'副章節劇情.html?id=13-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='13-4'&&r[3]==='已實裝'))entries.push(
  {id:'guiyang-county-office-live',group:'荊南',name:'桂陽郡署',image:'shu-scenes/guiyang-county-office.webp',desc:'趙範說欠糧與流言，使者確認不另加徵，郡吏待玩家確認後分冊交印。',npc:'趙範、使者、郡吏',status:'正式場景／13-4',guide:'原路回長沙外。交印與婚盟另議。',preview:'副章節劇情.html?id=13-4',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='13-5'&&r[3]==='已實裝'))entries.push(
  {id:'jiangkou-envoy-pavilion-live',group:'荊南',name:'江口迎使亭',image:'shu-scenes/jiangkou-envoy-pavilion.webp',desc:'孫夫人與劉備各自表意，魯肅核條，孫夫人親封，再由書吏另冊。',npc:'孫夫人、劉備、魯肅、荊南書吏',status:'正式場景／13-5',guide:'可原路回桂陽；遠船只看，涪城只來信。',preview:'副章節劇情.html?id=13-5',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='14-1'&&r[3]==='已實裝'))entries.push(
  {id:'fucheng-guest-hall-live',group:'西川',name:'涪城會館',image:'shu-scenes/fucheng-guest-hall.webp',desc:'劉璋邀守、法正渡簿、龐統議糧界，由劉備只收戍書。',npc:'劉璋、法正、龐統、劉備',status:'正式場景／14-1',guide:'原路回迎使亭。不收成都印、不開成都或葭萌。',preview:'副章節劇情.html?id=14-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='14-3'&&r[3]==='已實裝'))entries.push(
  {id:'luocheng-mountain-path-live',group:'西川',name:'雒城山徑',image:'shu-scenes/luocheng-mountain-path.webp',desc:'從葭萌另赴，原路可回。勝後查前哨並另選救援或查軍報。',npc:'斥候、龐統、軍醫、目擊者、軍吏、傳令',status:'正式場景／14-3',guide:'可回葭萌，戰報末句才定案。',preview:'副章節劇情.html?id=14-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='14-4'&&r[3]==='已實裝'))entries.push(
  {id:'luocheng-field-hq-live',group:'西川',name:'雒城軍帳',image:'shu-scenes/luocheng-field-hq.webp',desc:'北路守葭萌，東路往巴郡；各送一份文書，回報須另等。',npc:'軍吏、劉備、傳令兵',status:'正式場景／14-4',guide:'可原路回雒城山徑，不開成都。',preview:'副章節劇情.html?id=14-4',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='15-2'&&r[3]==='已實裝'))entries.push(
  {id:'jiameng-north-gate-live',group:'西川',name:'葭萌北口',image:'shu-scenes/jiameng-north-gate.webp',desc:'守卒核來書，馬超親署，軍馬另冊，最後本人答願北守。',npc:'守卒、馬超、使者',status:'正式場景／15-2',guide:'從雒城軍帳可先走北路，回軍帳另覆核北路。',preview:'副章節劇情.html?id=15-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='15-3'&&r[3]==='已實裝'))entries.push(
  {id:'chengdu-outskirts-live',group:'西川',name:'成都城郊',image:'shu-scenes/chengdu-outskirts.webp',desc:'城郊官倉與民市各查，勝後公開交印、維持開市。',npc:'劉璋、府吏、劉循、劉備',status:'正式場景／15-3',guide:'兩路回報後才自行赴城郊；不開城內或漢中。',preview:'副章節劇情.html?id=15-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='16-2'&&r[3]==='已實裝'))entries.push(
  {id:'dingjun-foothills-live',group:'漢中',name:'定軍山麓',image:'shu-scenes/dingjun-foothills.webp',desc:'兩翼各收令；岩地戰後兩路驛騎核報，才正式定本段紀錄。',npc:'觀旗兵、法正、兩路驛騎、糧官',status:'正式場景／16-2',guide:'可回陽平；勝敗不直接改任何人物命運。',preview:'副章節劇情.html?id=16-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='16-3'&&r[3]==='已實裝'))entries.push(
  {id:'hanshui-shu-camp-live',group:'漢中',name:'漢水蜀營',image:'shu-scenes/hanshui-shu-camp.webp',desc:'先收整前軍與屯糧，水域防守後回營聽軍報與荊州來信。',npc:'參軍、劉備、軍報、荊州使者',status:'正式場景／16-3',guide:'可回定軍山；不渡江、不在此受封。',preview:'副章節劇情.html?id=16-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='17-1'&&r[3]==='已實裝'))entries.push(
  {id:'xiangfan-outskirts-live',group:'荊州',name:'襄樊外圍',image:'shu-scenes/xiangfan-outskirts.webp',desc:'城防信、渡口信各問；水地迎擊後覆核南路再聽驛卒。',npc:'前哨、襄樊掌旗官、驛卒',status:'正式場景／17-1',guide:'可回漢水蜀營；沒有進樊城、江口或上船。',preview:'副章節劇情.html?id=17-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='17-2'&&r[3]==='已實裝'))entries.push(
  {id:'jingzhou-abandoned-ferry-live',group:'荊州',name:'江口荒渡',image:'shu-scenes/jingzhou-abandoned-ferry.webp',desc:'前渡已換人，三冊關羽、關平、周倉各查，仍待位置查證。',npc:'守渡人、聯絡官',status:'正式場景／17-2',guide:'從襄樊沿陸路進出；不乘船，不開麥城。',preview:'副章節劇情.html?id=17-2',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='17-3'&&r[3]==='已實裝'))entries.push(
  {id:'maicheng-night-ford-live',group:'荊州',name:'麥城外・夜渡',image:'shu-scenes/maicheng-night-ford.webp',desc:'原路抵夜渡；一場真戰後另選三條查證之一，三人各有自己的佐證。',npc:'渡夫、聯絡官、戰後各路證人、軍吏',status:'正式場景／17-3',guide:'退回江口荒渡，不開船；末句後只立軍籍，不直接起行成都。',preview:'副章節劇情.html?id=17-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='12-3'&&r[3]==='已實裝'))entries.push(
  {id:'huarong-refuge-shelter-live',group:'赤壁',name:'華容避難歇腳處',image:'shu-scenes/huarong-refuge-shelter.webp',desc:'華容留路後可訪同批逃難者與前哨，原路回，不改主線。',npc:'逃難者、前哨',status:'正式可選探訪／12-3',guide:'近側木棚在正式留路後可見，不開後段捷徑。',preview:'副章節劇情.html?id=12-3',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='18-2'&&r[3]==='已實裝'))entries.push(
  {"id":"langzhong-expedition-camp-live","group":"西川","name":"閬中東征營","image":"shu-scenes/langzhong-expedition-camp.webp","desc":"閬中東征營獨立底圖，可回成都郊壇；首份現場證據入記前可暫緩或改辦，不以選項或戰鬥決定張飛去向。","npc":"守營官、參軍、護送軍士、醫官、兩處值更官","status":"正式場景／18-2","guide":"成都郊壇尚書末句登禮後，自選赴閬中。轉帳與醫官簽護，或兩處值更分證；參軍先核張飛，再點兵結案。無夷陵入口。","preview":"副章節劇情.html?id=18-2","previewOnly":false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='18-3'&&r[3]==='已實裝'))entries.push(
  {"id":"yiling-forest-retreat-live","group":"西川","name":"夷陵山林","image":"shu-scenes/yiling-forest-retreat.webp","desc":"夷陵山林有獨立底圖與右坡；勝後仍須實走撤線、清點後隊並依原俘冊查證。","npc":"斥候、劉備、護送軍士、醫營書吏、參軍、軍信使；關平限原案真救回時","status":"正式場景／18-3","guide":"閬中營務完成才赴夷陵。森林戰只打通撤線；實走右坡、點後隊，按麥城各案核原俘或訃報，最後參軍才登記。","preview":"副章節劇情.html?id=18-3","previewOnly":false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='18-4'&&r[3]==='已實裝'))entries.push(
  {"id":"baidi-evening-hall-live","group":"西川","name":"白帝城・託孤","image":"shu-scenes/baidi-evening-hall.webp","desc":"白帝託孤室內有獨立底圖，可以原路回夷陵；照護、口授、領命、核封與承統分記，不開整座白帝城。","npc":"醫官、劉備、諸葛亮、尚書","status":"正式場景／18-4","guide":"護送隊的夷陵退報正式入冊後，自選赴白帝。醫官、劉備口授與諸葛領命分寫；另核封遺命，尚書末句才正式記承統。","preview":"副章節劇情.html?id=18-4","previewOnly":false});
 /* GUIDE20_PLACES */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==="20-1"&&r[3]==='已實裝'))entries.push({"id":"qishan-south-mouth-live","group":"北伐","name":"祁山南口","image":"shu-scenes/qishan-south-mouth.webp","desc":"祁山岩地，一局姜維、曹真。軍籍由本人同意與諸葛亮末句另登。","npc":"諸葛亮、關吏、姜維","status":"正式場景／20-1","guide":"軍令和郡縣降書分開。姜維只成為可手動配置的劇情武將，既有編隊、收藏與人物裝備不變；不會自動上陣或前往街亭。","preview":"副章節劇情.html?id=20-1","previewOnly":false}); /* GUIDE20_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==="20-2"&&r[3]==='已實裝'))entries.push({"id":"jieting-stone-mouth-live","group":"北伐","name":"街亭石口","image":"shu-scenes/jieting-stone-mouth.webp","desc":"井口與山脊可分辨。岩地擊退張郃、曹真後，須查選定的實地，再讀軍吏會報。","npc":"王平、諸葛亮、軍吏","status":"正式場景／20-2","guide":"軍吏最後登下本場護路與路糧結果才完成。下一節另改後勤方向赴陳倉，未自動改軍籍或發補給。","preview":"副章節劇情.html?id=20-2","previewOnly":false}); /* GUIDE20_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==="20-3"&&r[3]==='已實裝'))entries.push({"id":"chencang-outer-town-live","group":"北伐","name":"陳倉城外","image":"shu-scenes/chencang-outer-town.webp","desc":"平地戰在城外；郝昭退兵不等於交印，還需從安全補給線收軍。","npc":"守門信使、姜維、軍吏","status":"正式場景／20-3","guide":"陳倉城印不易手；武都及陰平是另案鄉人告示。保留原返回路線，不派新軍、不自行開城。","preview":"副章節劇情.html?id=20-3","previewOnly":false}); /* GUIDE20_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==="20-4"&&r[3]==='已實裝'))entries.push({"id":"wudu-yinping-path-live","group":"北伐","name":"武都山道","image":"shu-scenes/wudu-yinping-path.webp","desc":"郭淮岩地一戰，武都、陰平不同郡署、兩冊分開。","npc":"地方嚮導、參軍、郡吏","status":"正式場景／20-4","guide":"兩冊都完備後才聽郡吏末句；山口留燈，五丈原軍令另議，不徵人、不改編隊。","preview":"副章節劇情.html?id=20-4","previewOnly":false}); /* GUIDE20_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==="20-5"&&r[3]==='已實裝'))entries.push({"id":"wuzhang-autumn-camp-live","group":"北伐","name":"五丈原・秋營","image":"shu-scenes/wuzhang-autumn-camp.webp","desc":"秋營內兩種交班只擇一，防線穩定不算全軍大捷，也不改諸葛亮生死。","npc":"姜維、諸葛亮、史官","status":"正式場景／20-5","guide":"只在兩證齊全且姜維讀完相應末句才正式收束，仍可原路返回。沒有新章、沒有一統，也不改先前生死。","preview":"副章節劇情.html?id=20-5","previewOnly":false}); /* GUIDE20_ENTRY */
 /* GUIDE19_PLACES */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='19-1'&&r[3]==='已實裝'))entries.push({"id":"chengdu-chancellery-live","group":"南中","name":"成都尚書臺","image":"shu-scenes/chengdu-chancellery.webp","desc":"成都尚書臺有獨立底圖，北不入成都內城。東務案和南中問路案分開，送出並不表示回信。","npc":"劉禪、諸葛亮、尚書與使節","status":"正式場景／19-1","guide":"劉禪承統正式入冊後，自選往尚書臺。先交東渡通使書，再送南中山驛問書；讀完使節末句才算分送完成。","preview":"副章節劇情.html?id=19-1","previewOnly":false}); /* GUIDE19_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='19-2'&&r[3]==='已實裝'))entries.push({"id":"lushui-ferry-live","group":"南中","name":"瀘水渡口","image":"shu-scenes/lushui-ferry.webp","desc":"成都兩份回報仍各自獨立。瀘水專用底圖的右石階只望水，不是渡口出口。","npc":"東渡使者、山驛嚮導、醫工、諸葛亮","status":"正式場景／19-2","guide":"兩書已送後另核山驛回報，才可沿陸路到瀘水。水地戰勝後須另點病者、放回兩人，醫工末句才結案。","preview":"副章節劇情.html?id=19-2","previewOnly":false}); /* GUIDE19_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='19-3'&&r[3]==='已實裝'))entries.push({"id":"nanzhong-old-post-live","group":"南中","name":"南中舊驛","image":"shu-scenes/nanzhong-old-post.webp","desc":"獨立舊驛底圖兩側各有點位，兩次縱放均在同一舊驛，不建兩座軍寨，不進後段山寨。","npc":"管驛人、軍記吏、嚮導、孟獲、諸葛亮","status":"正式場景／19-3","guide":"瀘水正式覆命後可自選赴舊驛。第一回、第二回分查分放；原稿孟獲拒降末句才結案，沒有招募。","preview":"副章節劇情.html?id=19-3","previewOnly":false}); /* GUIDE19_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='19-4'&&r[3]==='已實裝'))entries.push({"id":"nanzhong-hill-stockade-live","group":"南中","name":"南中山寨","image":"shu-scenes/nanzhong-hill-stockade.webp","desc":"山寨專用底圖只用寨外點位；第三和第四回是不同簿路，第五回原生戰，第六回換嚮導與放人。 第七回另議仍用同場景。","npc":"軍記官、寨使、祝融、諸葛亮、嚮導","status":"正式場景／19-4、19-5","guide":"舊驛拒降後自選赴山寨，先核第三、四回。第五回林地戰後須分點兩方傷者；第六回另驗嚮導、木牌與放回，未成盟。 第六回結束後在同一山寨另議第七回。森林戰只開議盟；核三條、聽孟獲同意及諸葛亮末句才成立，北伐另案。","preview":"副章節劇情.html?id=19-5","previewOnly":false}); /* GUIDE19_ENTRY */
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='18-1'&&r[3]==='已實裝'))entries.push(
  {id:'chengdu-suburban-altar-live',group:'西川',name:'成都郊壇',image:'shu-scenes/chengdu-suburban-altar.webp',desc:'軍籍分案、先行禮，東征另詔；最後尚書才登簿。',npc:'尚書、劉備',status:'正式場景／18-1',guide:'各依前章結果宣讀分案；原路回麥城，無戰、無軍甲。',preview:'副章節劇情.html?id=18-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='16-1'&&r[3]==='已實裝'))entries.push(
  {id:'yangping-valley-live',group:'漢中',name:'漢中陽平谷口',image:'shu-scenes/yangping-valley.webp',desc:'先問糧路並選岩地守糧，勝後核末車、梁燈及參軍正式放行。',npc:'軍糧官、斥候、押車人、守燈卒、參軍',status:'正式場景／16-1',guide:'可從成都城郊往返；定軍山尚為下節消息。',preview:'副章節劇情.html?id=16-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='15-1'&&r[3]==='已實裝'))entries.push(
  {id:'bajun-river-camp-live',group:'西川',name:'巴郡江營',image:'shu-scenes/bajun-river-camp.webp',desc:'東路接引與退敗整備處，打勝後另回營記錄。',npc:'軍吏',status:'正式場景／15-1',guide:'可回雒城軍帳，也可步行至江岸。',preview:'副章節劇情.html?id=15-1',previewOnly:false},
  {id:'bajun-riverbank-live',group:'西川',name:'巴郡江岸',image:'shu-scenes/bajun-riverbank.webp',desc:'問守情後迎戰；勝後解繩、安置原守軍、由嚴顏親自答允。',npc:'蜀軍前鋒、嚴顏、軍吏',status:'正式場景／15-1',guide:'北岸渡口是線索，不開乘舟或巴郡城。',preview:'副章節劇情.html?id=15-1',previewOnly:false});
 if(edition==='swallow'&&scope.window.GuideChapterRows.some(r=>r[0]==='14-2'&&r[3]==='已實裝'))entries.push(
  {id:'jiameng-road-live',group:'西川',name:'葭萌關道',image:'shu-scenes/jiameng-road.webp',desc:'先問關吏、法正與查糧車，岩地一戰後再分流空滿車。',npc:'關吏、法正、糧民、龐統',status:'正式場景／14-2',guide:'原路回涪城；結案後另選赴雒城山徑，不能進城。',preview:'副章節劇情.html?id=14-2',previewOnly:false});
 write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nStorySceneGuide.places.push(...'+JSON.stringify(entries)+');\n');
 const caption=towerLive?'吞食第 7 章已開放；水門戰與白門樓交接分開。':live?'吞食 7-2 水門與清點後入城已開放；白門樓仍為規劃':'共用場景美術；正式第7章尚未接入';
 const catalog=read('劇情場景圖鑑.js');assert(catalog.includes("captions={"));write('劇情場景圖鑑.js',catalog.replace('captions={',"captions={'下邳':'"+caption+"',"));
 const link=live?'下邳城外、水門、城內與白門樓場景圖':'下邳城內、白門樓與水岸候選預覽';
 const status=towerLive?'7-2 水門與 7-3 白門樓皆已開放':live?'7-2 已開放；白門樓仍為規劃':'已繪素材，正式劇情待接入';
 const home=read('行旅手冊.html'),heading='<h2>場景與劇情</h2>';assert(home.includes(heading));
 write('行旅手冊.html',home.replace(heading,heading+'<p><a href="'+preview+'">'+link+'</a> · '+status+'</p>'));
 // Document existing reward logic only. No candidate simulation is an achievement trigger.
 const growth=edition==='swallow'?'養成與戰鬥攻略.html':'玩家武將攻略.html';
 let achievement='<section id="achievement-continuity"><h2>劇情成就與後續章節</h2><p>本款既有成就沿用，完成與領取紀錄各自保存，不與另一款互通。正式劇情成就目前接到 4-2「接應先鋒」'+(edition==='swallow'?'。吞食 4-3「汜水交鋒」與 4-4「虎牢鏖戰」只有一般戰鬥結算，不新增成就；各章攻略模擬都不發獎。':'；4-3 以後及第 5～7 章的攻略模擬不解鎖成就、不發獎。')+'</p><p>建立玩家卡後，成就表已收錄的副章節首次完成可領玩家碎片 10 片；已收錄的主章完成可領 20 片與二級寶箱 1 個。主章目前為桃園聚義、黃巾烽火；徐州點兵主章與討董會盟主章尚無整章領獎條目，不能由單一副章替代。</p><p>已接副章：關張相識、桃園三結義、桃園首戰、運糧護衛、義勇成軍、糜家小女、華陀初現、初戰黃巾、漢軍會師、宛城討伐、討伐三張、檄文再起、接應先鋒。依各段完整對話、交付與覆命判定，不只看戰鬥勝利。</p><p>舊存檔達成條件仍可補領；已領取的不重發。舊檔若只領過主章碎片，可補二級寶箱而不再領碎片。宛城與廣宗十倍強攻的「強人所難 1／2」各為 20 鑽石及自由屬性卡（低）1 張；三公隱藏討伐另依完成與覆命條件領取自由屬性分配卡。</p></section>';
 if(edition==='swallow')achievement=achievement
  .replace('正式劇情成就目前接到 4-2「接應先鋒」。吞食 4-3「汜水交鋒」與 4-4「虎牢鏖戰」只有一般戰鬥結算，不新增成就；各章攻略模擬都不發獎。','吞食依原規劃新增討董成就：汜水交鋒、虎牢鏖戰各在向袁紹覆命後可手領玩家碎片 10 片；主章須軍務交接後從營門整隊離營，才可手領 20 片與二級寶箱 1 個。普通返回陳留不算；不會自動發放，各章攻略模擬都不發獎。5-1 白馬軍書沒有成就獎勵。</p><p>第 6 章「徐州救難」只新增主章成就：泗水戰勝後向船家清點末船，回徐州城主府完成交印並聽完糜竺的小沛來報，再從劇情「成就」手領玩家碎片 20 片、二級寶箱 1 個。舊存檔若已完成上述步驟可補領一次，不必重打；副章節不另發獎。')
  .replace('副章節不另發獎。','副章節不另發獎。</p><p>第 5 章「北地結援」須在白狼坡勝後清點末車、回北平覆命，最後在平原驛道聽完徐州口信；不用先離開平原。第 7 章「徐州易主」須在下邳水門勝出、核對民船，再聽完白門樓議事與徐州交接。兩章均只新增主章成就，各可手領玩家碎片 20 片、二級寶箱 1 個；符合條件的舊存檔可補領，不必重打。')
  .replace('兩章均只新增主章成就，各可手領玩家碎片 20 片、二級寶箱 1 個；符合條件的舊存檔可補領，不必重打。','兩章均只新增主章成就，各可手領玩家碎片 20 片、二級寶箱 1 個；符合條件的舊存檔可補領，不必重打。</p><p>第 8 章「許都暗流」須走完青梅庭及衣帶出關，徐州外驛獲勝後從集結岔路確認離散；一般返回許都不算。第 9 章「千里重聚」須在古城獲勝後敲第三聲、前庭相認並點名，再於汝南聽完趙雲與驛卒的新野邀約；有趙雲卡不代替劇情。兩章各有一次主章手領，玩家碎片 20 片及二級寶箱 1 個；沒有新增副章獎勵。')
  .replace('桃園聚義、黃巾烽火；徐州點兵主章與討董會盟主章尚無整章領獎條目','桃園聚義、黃巾烽火、討董會盟、北地結援、徐州救難、徐州易主、許都暗流、千里重聚；徐州點兵主章尚無整章領獎條目')
  .replace('檄文再起、接應先鋒。依各段','檄文再起、接應先鋒、汜水交鋒、虎牢鏖戰。依各段');
 putBefore(growth,'</main>',achievement);
 // The defense guide's old short enumeration omitted later implemented subchapters.
 if(edition==='defense')write(growth,read(growth).replace(/已接入：關張相識（關張正式同行）[\s\S]*?其餘未實裝章節尚不發放。/,'已接副章與主章請見下方「劇情成就與後續章節」；依完整任務、交付與覆命判定，未實裝章節不發放。'));
 const updatedHome=read('行旅手冊.html');const growthHeading=updatedHome.match(/<h2>養成(?:和獎勵)?<\/h2>/)?.[0];assert(growthHeading,'growth heading');write('行旅手冊.html',updatedHome.replace(growthHeading,growthHeading+'<p><a href="'+growth+'#achievement-continuity">劇情成就・已接章節與補領規則</a></p>'));
}
console.log('Xiapi/Baimen original PNGs verified; q88 WebP scenes in both guides, dedicated Swallow watergate when installed; existing achievement documentation restored.');
