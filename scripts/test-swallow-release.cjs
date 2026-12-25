const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');const manifest=JSON.parse(fs.readFileSync('dist/swallow/manifest.webmanifest'));assert.equal(manifest.name,'三哥吞食');assert.equal(manifest.scope,'/swallow/');assert.equal(manifest.start_url,'/swallow/');const m=JSON.parse(fs.readFileSync('dist/swallow/offline-manifest.json'));for(const a of m.assets){const b=fs.readFileSync(path.join('dist/swallow',a.file));assert.equal(b.length,a.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),a.hash);assert(!a.file.endsWith('.png')||a.file.startsWith('app-icon-'));}assert(!JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file.startsWith('swallow/')));assert(!fs.readFileSync('dist/swallow/桃園起兵.js','utf8').includes('three-kingdoms-'));assert(fs.readFileSync('dist/swallow/吞食主頁.js','utf8').includes('battle.html?campaign'));console.log('PASS independent PWA scope, full first-chapter offline hashes, compressed scenes, scoped save keys and battle routing');

for(const file of ['雲龍山場景預覽.html','雲龍山縱向場景-v4.webp','行囊袋.svg','雲龍山探索.js','雲龍山劇情進度.js','雲龍山華陀對話.js','雲龍山救援.js','雲龍山遭遇.js'])assert(m.assets.some(a=>a.file===file),'雲龍山離線素材缺失：'+file);
const mountain=fs.readFileSync('dist/swallow/雲龍山遭遇.js','utf8');assert(mountain.includes('FiveVFiveGame.beginYunlong()'));assert(!mountain.includes('three-kingdoms-'));assert(!mountain.includes('戰場直版.html'));assert(fs.readFileSync('dist/swallow/主介面流程預覽.html','utf8').includes('data-page="achievements"'));
console.log('PASS mountain offline package, isolated save keys, battle entry and achievement page');

// Story modules are evaluated in both the walking page and the independent battle
// page. A later battle settles by reading earlier chapter completion, so its
// prerequisites must be loaded even when that chapter has already been cleared.
for(const page of ['徐州劇情.html','battle.html']){
 const scripts=[...fs.readFileSync(path.join('dist/swallow',page),'utf8').matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(x=>x[1]);
 for(const [data,owner] of [['虎牢經典資料.js','虎牢鏖戰進度.js'],['轅門經典資料.js','小沛求宿劇情.js'],['長坂經典資料.js','橋頭點名劇情.js']]){
  assert(scripts.includes(data),page+' missing '+data);
  assert(scripts.indexOf(data)<scripts.indexOf(owner),page+' loads prerequisite after '+owner);
 }
}
console.log('PASS walking and battle pages load classic story prerequisites before chapter gates');

assert(m.assets.some(a=>a.file==='道具說明收合.js'),'Item descriptions must work offline');
for(const page of fs.readdirSync('dist/swallow').filter(f=>f.endsWith('.html'))){
 const html=fs.readFileSync(path.join('dist/swallow',page),'utf8');
 if(/<script src="(?:ui|吞食整備|吞食行旅計策)\.js/.test(html)){
  const pos=html.indexOf('<script src="道具說明收合.js');assert(pos>=0,page+' missing item description helper');
  for(const name of ['ui.js','吞食整備.js','吞食行旅計策.js']){const use=html.indexOf('<script src="'+name);if(use>=0)assert(pos<use,page+' item helper order');}
 }
}
console.log('PASS shared item disclosure helper loads before all consumers and is available offline');

assert(m.assets.some(a=>a.file==='桃園結義插畫-v1.webp'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='桃園結義插畫-v1.webp'&&a.pack==='taoyuan'));

assert(m.assets.some(a=>a.file==='黃巾將領鬆綁插畫-v1.webp'));assert(m.assets.some(a=>a.file==='黃巾釋放插畫.js'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='黃巾將領鬆綁插畫-v1.webp'&&a.pack==='yellow-turban'));

assert(m.assets.some(a=>a.file==='盧植囚車插畫-v1.webp'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='盧植囚車插畫-v1.webp'&&a.pack==='yellow-turban'));

assert(m.assets.some(a=>a.file==='張角天雷插畫-v1.webp'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='張角天雷插畫-v1.webp'&&a.pack==='yellow-turban'));
