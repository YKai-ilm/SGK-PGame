'use strict';
// Both products reuse the original map and scene catalogue; no game storage or unlocks.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
// Use the published map's canonical nodes, not a local editor export absent on the build server.
const mapSource=fs.readFileSync(path.join(root,'三國大地圖預覽.js'),'utf8'),nodeData=mapSource.match(/const nodes=(\[[\s\S]*?\]);\s*const cities=/);
if(!nodeData)throw Error('找不到正式大地圖節點資料');
const nodes=JSON.parse(nodeData[1]);
const aliases={許昌:'許都',南陽:'宛城',桃源村:'桃園',鄴:'鄴城',白帝城:'白帝',葭萌:'葭萌關'};
// These existing later main-story locations have no defense scene yet, but are not side towns.
const laterStoryTowns=new Set(['樊城','夷陵','陳倉']);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const audit=[];
for(const edition of ['defense','swallow']){
 const dir=path.join(root,'dist',edition==='swallow'?'swallow/guide':'guide'),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 const scope={};scope.window=scope;vm.runInNewContext(read('共用室內場景資料.js'),scope);vm.runInNewContext(read('劇情場景圖鑑資料.js'),scope);
 scope.GUIDE_EDITION=edition;scope.document={addEventListener(){}};scope.location={href:'https://example.invalid/guide/',pathname:'/guide/'};scope.URL=URL;scope.navigator={};
for(const file of ['攻略版本資料.js','攻略獨立介面.js','徐州字卡配置.js','劇情攻略標記資料.js'])if(fs.existsSync(path.join(dir,file)))vm.runInNewContext(read(file),scope);
scope.XuzhouNpcPlacement??={};scope.StoryGuidePoints??={};scope.SceneTestGuideIDs={};
vm.runInNewContext(read('後段場景標記.js'),scope);vm.runInNewContext(read('場景章節分類.js'),scope);
const prefix=read('劇情場景圖鑑.js').split('const atlasNavigation=')[0];
vm.runInNewContext(prefix+'window.ExplorationScenes=scenes;})();',scope);
write('劇情場景圖鑑.js',read('劇情場景圖鑑.js').replace("let filter='全部'","let filter=(groups.includes(new URLSearchParams(location.search).get('place'))?new URLSearchParams(location.search).get('place'):'全部')"));
 const places=scope.ExplorationScenes.map(s=>({...s,group:scope.SceneAtlasClassification.classify(s).group}));
 const rows=nodes.filter(n=>n.type==='城池'||n.type==='村莊').map(n=>{
  const group=aliases[n.name]||n.name,scenes=places.filter(s=>s.group===group&&!/插畫|事件圖|共用室內|保留/.test(s.name));
  const formal=scenes.filter(s=>!/規劃|未實裝|未接入|候選|預覽|備用/.test(s.status||''));
  const peripheral=require('../周邊城池資料.js').byId(n.name);
  return {name:n.name,group,peripheral,hasScenes:scenes.length>0,formal:formal.length>0,scenes:scenes.map(s=>({id:s.id,name:s.name,preview:s.preview,status:s.status})),main:laterStoryTowns.has(n.name)||scenes.some(s=>!s.peripheral)};
 }).sort((a,b)=>(a.peripheral?.order||999)-(b.peripheral?.order||999));
 audit.push({edition,source:'實際地圖節點與本版場景圖鑑；有圖不代表大地圖入口已接妥',missing:rows.filter(r=>!r.hasScenes).map(r=>r.name)});
 const head=read('行旅手冊.html').split('<body>')[0];
 const cards=rows.map(r=>'<article class="city-entry" data-main="'+r.main+'" data-name="'+esc(r.name)+'"><h2>'+esc(r.name)+'</h2><p>'+(r.peripheral?'城內、九處設施與城門往返已接入。成軍後可走路線：'+r.peripheral.route.join(' → '):!r.hasScenes?'城內場景、設施與往返待補。':r.formal?'本款已有場景；是否可進入仍依當前劇情與實際入口。':'已有共用場景資料，本款尚未接入正式遊戲。')+'</p><p><a href="天下輿圖攻略.html?place='+encodeURIComponent(r.name)+'">大地圖定位</a>'+(r.hasScenes?'　<a href="劇情場景圖鑑.html?place='+encodeURIComponent(r.group)+'">查看本城圖鑑</a>':'')+'</p>'+(r.hasScenes?'<details><summary>場所與互動</summary><ul>'+r.scenes.map(s=>'<li><a href="'+esc(s.preview||('場景重測.html?scene='+encodeURIComponent(s.id)))+'">'+esc(s.name)+'</a> · '+esc(s.status||'見圖鑑')+'</li>').join('')+'</ul></details>':'')+'</article>').join('');
 write('非劇情城池.html',head+'<body><main><h1>非劇情城池</h1><p>周邊城池依成軍後從徐州出發的既有道路距離排列，可逐城試走室內、購物、住宿與返回。路線不新增主線門檻；商店依目前進度供貨。主線城池可切換查看。</p><div class="explore-tools"><label>搜尋城池 <input id="townSearch" type="search"></label><label>顯示 <select id="townScope"><option value="extra">主線外周邊城池</option><option value="all">全部城池</option><option value="main">主線城池</option></select></label></div><p id="townCount" role="status"></p><div class="explore-grid">'+cards+'</div></main><style>.explore-tools{display:flex;gap:18px;flex-wrap:wrap}.explore-tools input,.explore-tools select{font:inherit;max-width:100%;padding:8px}.explore-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px}.city-entry{padding:18px;border:1px solid #c6ceb7;border-radius:10px;background:#fffdf4}.city-entry h2{margin-top:0}.city-entry p{line-height:1.7}.city-entry[hidden]{display:none}</style><script>const entries=[...document.querySelectorAll(".city-entry")];function filter(){let count=0;for(const e of entries){e.hidden=!e.dataset.name.includes(townSearch.value.trim())||(townScope.value==="extra"?e.dataset.main==="true":townScope.value==="main"?e.dataset.main!=="true":false);if(!e.hidden)count++;}townCount.textContent=count+" 座城池";}townSearch.oninput=filter;townScope.onchange=filter;filter();</script></body></html>');
 let map=fs.readFileSync(path.join(root,'天下輿圖攻略.html'),'utf8');
 map=map.replace(/<script src="行旅手冊導覽.js"><\/script>/,'').replace('<head>','<head>'+(head.match(/<script\b[^>]*>[\s\S]*?<\/script>/g)||[]).filter(v=>/GUIDE_|攻略版本資料|攻略獨立介面/.test(v)).join(''));
 map=map.replace('<main class="studio">','<p style="padding:12px 20px;margin:0"><a href="非劇情城池.html">非劇情城池與場景完成狀態</a> · 沿用原版輿圖，可搜尋、拖曳與縮放。</p><main class="studio">');
 write('天下輿圖攻略.html',map);
 for(const file of ['三國大地圖預覽.js','三國大地圖預覽.css','三國大地圖-候選-v1.webp'])fs.copyFileSync(path.join(root,file),path.join(dir,file));
 let nav=read('攻略獨立介面.js');nav=nav.replace("['場景圖鑑','劇情場景圖鑑.html'],['互動模擬'", "['大地圖','天下輿圖攻略.html'],['場景圖鑑','劇情場景圖鑑.html'],['非劇情城池','非劇情城池.html'],['互動模擬'");write('攻略獨立介面.js',nav);
 let home=read('行旅手冊.html');home=home.replace('<h2>場景與劇情</h2>','<h2>場景與劇情</h2><div class="grid"><a class="card" href="天下輿圖攻略.html"><strong>大地圖・天下輿圖</strong><p>搜尋地點，拖曳與縮放查看周邊城池。</p></a><a class="card" href="非劇情城池.html"><strong>非劇情城池</strong><p>周邊城池、已有場所與待補場景。</p></a></div>');write('行旅手冊.html',home);
}
fs.writeFileSync(path.join(root,'.tmp-exploration-coverage.json'),JSON.stringify(audit,null,2));
console.log('Both handbooks: original world map, non-story towns, edition-specific scene links and missing coverage.');
