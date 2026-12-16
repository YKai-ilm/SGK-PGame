'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dist=path.resolve(__dirname,'../dist');
for(const edition of ['defense','swallow']){
 const dir=path.join(dist,edition==='defense'?'guide':'swallow/guide');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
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
  // Native scene pages also use the extended guide route table from the handoff.
  if(edition==='swallow'&&s.includes('src="場景測試設定.js"')&&!s.includes('src="吞食蜀線資料.js"'))s=s.replace('<script src="場景測試設定.js">','<script src="吞食蜀線資料.js"></script><script src="場景測試設定.js">');
  if(!s.includes('<base href="./">'))s=s.replace(/<head([^>]*)>/i,'<head$1><base href="./">');
  s=s.replace(/window\.GUIDE_PAGES=\[[^;]*?\];/,()=> 'window.GUIDE_PAGES='+JSON.stringify(pages)+';');
  if(name==='行旅手冊.html'&&!s.includes('guide-reading-order'))s=s.replace('<h2>場景與劇情</h2>','<h2>場景與劇情</h2><p class="guide-reading-order">主線攻略按章節閱讀流程與分支；主線規劃查看二十章安排與實裝狀態；場景圖鑑看原圖與事件位置，互動模擬用來試走對話。</p>');
  write(name,s);
 }
 // Version the final guide payload, including overlays, rather than a frozen handoff label.
 const hash=crypto.createHash('sha256');
 function collect(folder,prefix=''){for(const e of fs.readdirSync(folder,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const rel=prefix+e.name;if(e.isDirectory())collect(path.join(folder,e.name),rel+'/');else if(!['version.json','product-manifest.json'].includes(rel)){hash.update(rel);const data=fs.readFileSync(path.join(folder,e.name));hash.update(rel.endsWith('.html')?data.toString().replace(/window\.GUIDE_VERSION="[^"]*";/g,'window.GUIDE_VERSION="";'):data);}}}
 collect(dir);const version=hash.digest('hex').slice(0,16);
 for(const name of pages)write(name,read(name).replace(/window\.GUIDE_VERSION="[^"]*";/,()=> 'window.GUIDE_VERSION='+JSON.stringify(version)+';'));
 const manifest=JSON.parse(read('product-manifest.json'));manifest.pages=pages;manifest.version=version;
 for(const chapter of manifest.chapters){if(/手冊已收錄/.test(chapter.status)){chapter.guideStatus='手冊已收錄／可重測';chapter.status='規劃中／尚未接入正式遊戲';}}
 write('product-manifest.json',JSON.stringify(manifest,null,2));write('version.json',JSON.stringify({version,edition,pages}));
 console.log('Final handbook:',edition,pages.length,'pages',version);
}
