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
 assert.equal(manifest.chapters.find(x=>x.id==='4-2').status,'已實裝');if(edition==='swallow'){assert.equal(manifest.chapters.find(x=>x.id==='4-3').status,'已實裝');assert.match(detail,/吞食蜀線已實裝/);assert.match(read('蜀線第4章攻略.html'),/id="dong-finale"[\s\S]*整隊離營（返回陳留）/);assert(!read('劇情進度與規劃.html').includes('討董章末交接及第 5 章未接入'));assert.match(read('行旅手冊.html'),/<strong>6-2 泗水撤民/);assert.equal(manifest.chapters.find(x=>x.id==='4-4').status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='5-1')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='5-2')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='5-3')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='6-1')?.status,'已實裝');assert.equal(manifest.chapters.find(x=>x.id==='6-2')?.status,'已實裝');assert.notEqual(manifest.chapters.find(x=>x.id==='6-3')?.status,'已實裝');assert.match(detail,/吞食蜀線 6-2 已實裝/);assert.match(detail,/吞食蜀線 6-1 已實裝/);assert.match(detail,/正式 6-3 交印尚未開放/);assert.match(detail,/吞食蜀線 5-3 已實裝/);assert.match(detail,/吞食蜀線 5-2 已實裝/);assert.match(detail,/吞食蜀線 5-1 已實裝/);assert.match(read('養成與戰鬥攻略.html'),/主章須軍務交接後從營門整隊離營/);}else {assert.match(manifest.chapters.find(x=>x.id==='4-3').status,/規劃|未接入/);assert.notEqual(manifest.chapters.find(x=>x.id==='4-4')?.status,'已實裝');assert.notEqual(manifest.chapters.find(x=>x.id==='5-1')?.status,'已實裝');}
 for(const n of manifest.pages){const s=read(n),list=s.match(/window\.GUIDE_PAGES=(\[[^;]*?\]);/);if(list)assert.deepEqual(JSON.parse(list[1]),manifest.pages,n+' stale allowed pages');}
 if(edition==='swallow'){for(const id of ['5-1','5-2','5-3','6-1','6-2','6-3','7-1','7-2','7-3'])assert(detail.includes('data-chapter="'+id+'"'));for(const n of [5,6,7])assert(read('蜀線第'+n+'章攻略.html').includes('城鎮與任務轉點'));}
 console.log('PASS',edition,'common entries, original 12 details, canonical 20-chapter plan, final inventory/version and preserved later candidates');
}
