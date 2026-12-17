'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
for(const edition of ['defense','swallow']){
 const dir=path.join(__dirname,'../dist',edition==='defense'?'guide':'swallow/guide'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
 const manifest=JSON.parse(read('product-manifest.json')),version=JSON.parse(read('version.json'));
 assert.deepEqual(version.pages,manifest.pages);assert.equal(version.version,manifest.version);
 for(const n of ['蜀國主線攻略.html','蜀陣營主線架構.html','劇情進度與規劃.html','副章節劇情.html'])assert(manifest.pages.includes(n),edition+' missing '+n);
 assert(read('行旅手冊.html').includes('href="蜀國主線攻略.html"'));assert(read('行旅手冊.html').includes('guide-reading-order'));
 const detail=read('副章節劇情.html');for(const id of ['1-1','1-2','1-3','2-1','2-2','2-3','2-4','3-1','3-2','3-3','4-1','4-2'])assert(detail.includes('data-chapter="'+id+'"'),edition+' missing detail '+id);
 assert.equal(read('蜀陣營主線架構.html'),read('劇情進度與規劃.html'));assert.equal((read('劇情進度與規劃.html').match(/data-design-chapter=/g)||[]).length,20);
 assert.equal(manifest.chapters.find(x=>x.id==='4-2').status,'已實裝');if(edition==='swallow'){assert.equal(manifest.chapters.find(x=>x.id==='4-3').status,'已實裝');assert.match(detail,/吞食蜀線已實裝/);assert.match(read('蜀線第4章攻略.html'),/id="dong-finale"[\s\S]*整隊離營（返回陳留）/);assert(!read('劇情進度與規劃.html').includes('討董章末交接及第 5 章未接入'));assert.match(read('行旅手冊.html'),/<strong>14-3 雒城雁信/);assert.doesNotMatch(read('行旅手冊.html'),/4-3 起僅開放/);assert.equal(manifest.chapters.find(x=>x.id==='4-4').status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='5-1')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='5-2')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='5-3')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='6-1')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='6-2')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='6-3')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='7-1')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='7-1')?.name,'小沛求宿');assert.match(detail,/7-1．小沛求宿/);assert.equal(manifest.chapters.find(x=>x.id==='7-2')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='7-3')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='8-1')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='8-2')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='8-3')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='9-1')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='9-2')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='9-3')?.status,'已實裝');assert.match(detail,/吞食蜀線 9-3 已實裝/);assert.match(detail,/吞食蜀線 9-2 已實裝/);assert.match(detail,/第三聲開門，再自行進古城西門內/);assert.match(detail,/吞食蜀線 9-1 已實裝/);assert.match(detail,/故人尚未確認，不敲鼓、不入城/);assert.match(read('劇情進度與規劃.html'),/正式遊戲目前到 14-3/);assert.match(read('劇情進度與規劃.html'),/第 7 章 7-1 至 7-3 均已開放，許都另屬下一章/);assert.match(detail,/吞食蜀線 6-3 已實裝/);assert.match(detail,/吞食蜀線 6-2 已實裝/);assert.match(detail,/吞食蜀線 6-1 已實裝/);assert.match(detail,/吞食蜀線 7-1 已實裝/);assert.match(detail,/吞食蜀線 7-2 已實裝/);assert.match(detail,/吞食蜀線 8-1 已實裝/);assert.match(detail,/聽過密信不等於已驗文/);assert.match(detail,/吞食蜀線 8-2 已實裝/);assert.match(detail,/吞食蜀線 8-3 已實裝/);assert.match(detail,/普通回驛道不會分道/);assert.match(detail,/勝後回到同一座水門；向陳登核對船、人、傷者/);assert.match(read('下邳場景預覽.html'),/7-3 白門樓已開放[\s\S]*xiapi-watergate/);assert.doesNotMatch(detail,/正式遊戲仍到 4-2|正式 7-1 小沛求宿尚未開放/);for(const id of ['7-3']){ const article=detail.split('data-chapter="'+id+'"')[1]?.split('</article>')[0];assert.match(article||'',/吞食蜀線 7-3 已實裝/);assert.match(article,/不會自動赴許都/);}assert.match(detail,/吞食蜀線 5-3 已實裝/);assert.match(detail,/吞食蜀線 5-2 已實裝/);assert.match(detail,/吞食蜀線 5-1 已實裝/);assert.match(read('養成與戰鬥攻略.html'),/主章須軍務交接後從營門整隊離營/);}else {assert.match(manifest.chapters.find(x=>x.id==='4-3').status,/規劃|未接入/);assert.notEqual(manifest.chapters.find(x=>x.id==='4-4')?.status,'已實裝');assert.notEqual(manifest.chapters.find(x=>x.id==='5-1')?.status,'已實裝');for(const id of ['7-1','7-2','7-3','8-1'])assert.notEqual(manifest.chapters.find(x=>x.id===id)?.status,'已實裝');assert.doesNotMatch(read('下邳場景預覽.html'),/xiapi-watergate/);assert.match(read('行旅手冊.html'),/4-2 接應先鋒/);}
 if(edition==='swallow'){
  assert.equal(manifest.chapters.find(x=>x.id==='10-1').status,'已實裝');
  assert.equal(manifest.chapters.find(x=>x.id==='10-2').status,'已實裝');
  assert.match(detail,/吞食蜀線 10-2 已實裝/);
  assert.match(read('蜀線第10章攻略.html'),/longzhong-hall[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='10-3').status,'已實裝');
  assert.match(detail,/吞食蜀線 10-3 已實裝/);
  assert.match(read('蜀線第10章攻略.html'),/xinye-south-rally[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='11-1').status,'已實裝');
  assert.match(detail,/吞食蜀線 11-1 已實裝/);
  assert.equal(manifest.chapters.find(x=>x.id==='11-2').status,'已實裝');
  assert.match(detail,/吞食蜀線 11-2 已實裝/);
  assert.match(read('蜀線第11章攻略.html'),/changban-rearguard[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='11-3').status,'已實裝');
  assert.match(detail,/吞食蜀線 11-3 已實裝/);
  assert.match(read('蜀線第11章攻略.html'),/changban-bridgehead[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='12-1').status,'已實裝');
  assert.match(detail,/吞食蜀線 12-1 已實裝/);
  assert.match(read('蜀線第12章攻略.html'),/chaisang-river-camp[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='12-2').status,'已實裝');
  assert.match(detail,/吞食蜀線 12-2 已實裝/);
  assert.match(read('蜀線第12章攻略.html'),/red-cliffs-water-camp[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='12-3').status,'已實裝');
  assert.match(detail,/吞食蜀線 12-3 已實裝/);
  assert.match(read('蜀線第12章攻略.html'),/huarong-road[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='13-1').status,'已實裝');
  assert.match(detail,/吞食蜀線 13-1 已實裝/);
  assert.match(read('蜀線第13章攻略.html'),/jiangling-south-landing[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='13-2').status,'已實裝');
  assert.match(detail,/吞食蜀線 13-2 已實裝/);
  assert.match(read('蜀線第13章攻略.html'),/southern-jingzhou-valley[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='13-3').status,'已實裝');
  assert.match(detail,/吞食蜀線 13-3 已實裝/);
  assert.match(read('蜀線第13章攻略.html'),/changsha-outskirts[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='13-4').status,'已實裝');
  assert.match(detail,/吞食蜀線 13-4 已實裝/);
  assert.match(read('蜀線第13章攻略.html'),/guiyang-county-office[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='13-5').status,'已實裝');
  assert.match(detail,/吞食蜀線 13-5 已實裝/);
  assert.match(read('蜀線第13章攻略.html'),/jiangkou-envoy-pavilion[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='14-1').status,'已實裝');
  assert.match(detail,/吞食蜀線 14-1 已實裝/);
  assert.match(read('蜀線第14章攻略.html'),/fucheng-guest-hall[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='14-2').status,'已實裝');
  assert.match(detail,/吞食蜀線 14-2 已實裝/);
  assert.match(read('蜀線第14章攻略.html'),/jiameng-road[.]webp/);
  assert.equal(manifest.chapters.find(x=>x.id==='14-3').status,'已實裝');
  assert.match(detail,/吞食蜀線 14-3 已實裝/);
  assert.match(read('蜀線第14章攻略.html'),/luocheng-mountain-path[.]webp/);
  for(const id of ['14-4'])assert.notEqual(manifest.chapters.find(x=>x.id===id)?.status,'已實裝');
  assert.match(read('蜀線第11章攻略.html'),/fancheng-south-gate[.]webp/);
  assert.match(read('蜀線第10章攻略.html'),/xinye-country-road[.]webp/);
  assert.match(read('劇情進度與規劃.html'),/已實裝全章（至 10-3 新野退路）/);
 }else for(const id of ['10-1','10-2'])assert.notEqual(manifest.chapters.find(x=>x.id===id)?.status,'已實裝');
 for(const n of manifest.pages){const s=read(n),list=s.match(/window\.GUIDE_PAGES=(\[[^;]*?\]);/);if(list)assert.deepEqual(JSON.parse(list[1]),manifest.pages,n+' stale allowed pages');}
 if(edition==='swallow'){for(const id of ['5-1','5-2','5-3','6-1','6-2','6-3','7-1','7-2','7-3'])assert(detail.includes('data-chapter="'+id+'"'));for(const n of [5,6,7,8,9])assert(read('蜀線第'+n+'章攻略.html').includes('城鎮與任務轉點'));}
 console.log('PASS',edition,'common entries, original 12 details, canonical 20-chapter plan, final inventory/version and preserved later candidates');
}
