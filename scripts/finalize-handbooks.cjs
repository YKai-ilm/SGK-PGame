'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dist=path.resolve(__dirname,'../dist');
const labelsScope={window:{}};
const labelSource=fs.readFileSync(path.resolve(__dirname,'../人物字卡樣式.js'),'utf8');
require('node:vm').runInNewContext(labelSource,labelsScope);
const displayText=labelsScope.window.SceneSign.text;
// Normalize visible prose only. Script payloads, IDs, URLs and stored route keys are unchanged.
const displayHTML=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<[^>]+>|[^<]+/gi,part=>part.startsWith('<')?part:displayText(part));
// Overlay manifests are historical handoff snapshots. Formal status comes from the current edition data.
const live={window:{}};
require('node:vm').runInNewContext(fs.readFileSync(path.resolve(__dirname,'../攻略版本資料.js'),'utf8'),live,{timeout:1000});
for(const edition of ['defense','swallow']){
 const dir=path.join(dist,edition==='defense'?'guide':'swallow/guide');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 write('人物字卡樣式.js',labelSource);
 // Later chapter additions extend the canonical planning page. Preserve old bookmarks too.
 write('蜀陣營主線架構.html',read('劇情進度與規劃.html'));
 const pages=fs.readdirSync(dir).filter(n=>n.endsWith('.html')&&!(edition==='defense'&&n.startsWith('三哥吞食'))).sort();
 let nav=read('攻略獨立介面.js');
 if(!nav.includes("['主線攻略','蜀國主線攻略.html']"))nav=nav.replace("[['手冊首頁','行旅手冊.html'],", "[['手冊首頁','行旅手冊.html'],['主線攻略','蜀國主線攻略.html'],['主線規劃','劇情進度與規劃.html'],");
 // Cloudflare canonical URLs omit .html; fragment links must stay on the current page.
 nav=nav.replace("file==='行旅手冊.html')", "(file==='行旅手冊.html'||file==='行旅手冊'))");
 if(!nav.includes("raw?.startsWith('#')"))nav=nav.replace("const u=new URL(a.href,location.href);", "const raw=a.getAttribute('href');if(raw?.startsWith('#')){const own=new URL(location.href);own.hash=raw;a.href=own.href;continue;}const u=new URL(a.href,location.href);");
 write('攻略獨立介面.js',nav);
 for(const name of pages){
  let s=read(name);
  if(!s.includes('src="人物字卡樣式.js'))s=s.replace(/<head([^>]*)>/i,'<head$1><script src="人物字卡樣式.js"></script>');
  // Native scene pages also use the extended guide route table from the handoff.
  if(edition==='swallow'&&s.includes('src="場景測試設定.js"')&&!s.includes('src="吞食蜀線資料.js"'))s=s.replace('<script src="場景測試設定.js">','<script src="吞食蜀線資料.js"></script><script src="場景測試設定.js">');
  if(!s.includes('<base href="./">'))s=s.replace(/<head([^>]*)>/i,'<head$1><base href="./">');
  s=s.replace(/window\.GUIDE_PAGES=\[[^;]*?\];/,()=> 'window.GUIDE_PAGES='+JSON.stringify(pages)+';');
  const last=live.window.GuideEditions.swallow.last;
  const lastId=last.match(/^(\d+-\d+) /)?.[1];
  if(edition==='swallow'&&lastId&&lastId!=='4-2'&&live.window.GuideChapterRows.some(row=>row[0]===lastId&&row[3]==='已實裝')){
   s=s.replace('正式遊戲主線維持 <strong>4-2 接應先鋒','正式遊戲主線至 <strong>'+last)
       .replace('4-3 起僅開放攻略與場景重測。','正式進度之後的章節僅收錄攻略與場景重測。')
       .replace('以及 4-3 起另收錄的續篇。正式遊戲仍至 4-2 接應先鋒。','以及後續章節規劃。正式遊戲已至 '+last+'。')
       .replace(/正式遊戲(?:仍至|仍到)\s*4-2 接應先鋒/g,'正式遊戲已至 '+last)
       .replace('續篇｜4-3 汜水交鋒到五丈原',(Number(lastId.split('-')[0])>=7?'4-3 至 '+lastId+' 已實裝｜後續段落另列規劃':last.startsWith('6-3')?'4-3 至 6-3 已實裝｜第 7 章起為後續規劃':last.startsWith('6-2')?'4-3 至 6-2 已實裝｜6-3 起為後續規劃':last.startsWith('6-1')?'4-3 至 6-1 已實裝｜6-2 起為後續規劃':last.startsWith('5-3')?'4-3 至 5-3 已實裝｜第 6 章起為後續規劃':last.startsWith('5-2')?'4-3 至 5-2 已實裝｜5-3 起為後續規劃':last.startsWith('5-1')?'4-3 至 5-1 已實裝｜5-2 起為後續規劃':last.startsWith('4-4')?'4-3 至 4-4 已實裝｜第 5 章至五丈原為後續規劃':'4-3 汜水交鋒已實裝｜4-4 至五丈原為後續規劃'))
       .replace('正式遊戲目前在這裡收尾。從 4-3 汜水起是下方另外收錄的續篇與場景重測，','接應先鋒覆命後可向袁紹接 4-3 汜水交鋒；下方另保留續篇與場景重測，')
       .replaceAll('正式遊戲仍到 4-2；舊事件圖','正式遊戲已到 '+last.split(' ')[0]+'；舊事件圖')
       .replaceAll('正式主線仍到 4-2，這裡不寫入遊戲存檔','該章未接正式遊戲，這裡不寫入遊戲存檔')
       .replaceAll('只在攻略互動模擬，正式遊戲仍到 4-2。','本段只在攻略互動模擬，未接正式遊戲。');
   const xiaopei=live.window.GuideChapterRows.find(row=>row[0]==='7-1'&&row[3]==='已實裝');
   if(xiaopei)s=s.replaceAll('小沛借宿',xiaopei[1]);
  }
  if(name==='行旅手冊.html'&&!s.includes('guide-reading-order'))s=s.replace('<h2>場景與劇情</h2>','<h2>場景與劇情</h2><p class="guide-reading-order">主線攻略按章節閱讀流程與分支；主線規劃查看二十章安排與實裝狀態；場景圖鑑看原圖與事件位置，互動模擬用來試走對話。</p>');
  if(edition==='swallow'&&Number(lastId?.split('-')[0])>20)s=s.replace('主線規劃查看二十章安排與實裝狀態','主線規劃查看各章安排與實裝狀態');
  write(name,displayHTML(s));
 }
 // Version the final guide payload, including overlays, rather than a frozen handoff label.
 const hash=crypto.createHash('sha256');
 function collect(folder,prefix=''){for(const e of fs.readdirSync(folder,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const rel=prefix+e.name;if(e.isDirectory())collect(path.join(folder,e.name),rel+'/');else if(!['version.json','product-manifest.json'].includes(rel)){hash.update(rel);const data=fs.readFileSync(path.join(folder,e.name));hash.update(rel.endsWith('.html')?data.toString().replace(/window\.GUIDE_VERSION="[^"]*";/g,'window.GUIDE_VERSION="";'):data);}}}
 collect(dir);const version=hash.digest('hex').slice(0,16);
 for(const name of pages)write(name,read(name).replace(/window\.GUIDE_VERSION="[^"]*";/,()=> 'window.GUIDE_VERSION='+JSON.stringify(version)+';'));
 const manifest=JSON.parse(read('product-manifest.json'));manifest.pages=pages;manifest.version=version;
 const current=new Map(live.window.GuideChapterRows.filter(row=>/^\d/.test(row[0])).map(row=>[row[0],row[edition==='swallow'?3:2]]));
 for(const chapter of manifest.chapters){
  if(/手冊已收錄/.test(chapter.status)){chapter.guideStatus='手冊已收錄／可重測';chapter.status='規劃中／尚未接入正式遊戲';}
  if(current.get(chapter.id)==='已實裝'){
   chapter.status='已實裝';
   if(edition==='swallow'&&chapter.id==='7-1')chapter.name=live.window.GuideChapterRows.find(row=>row[0]===chapter.id)[1];
  }
 }
 write('product-manifest.json',JSON.stringify(manifest,null,2));write('version.json',JSON.stringify({version,edition,pages}));
 console.log('Final handbook:',edition,pages.length,'pages',version);
}
