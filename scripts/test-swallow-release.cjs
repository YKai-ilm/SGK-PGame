const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');const manifest=JSON.parse(fs.readFileSync('dist/swallow/manifest.webmanifest'));assert.equal(manifest.name,'三哥吞食');assert.equal(manifest.scope,'/swallow/');assert.equal(manifest.start_url,'/swallow/');const m=JSON.parse(fs.readFileSync('dist/swallow/offline-manifest.json'));for(const a of m.assets){const b=fs.readFileSync(path.join('dist/swallow',a.file));assert.equal(b.length,a.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),a.hash);assert(!a.file.endsWith('.png')||a.file.startsWith('app-icon-'));}assert(!JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file.startsWith('swallow/')));assert(!fs.readFileSync('dist/swallow/桃園起兵.js','utf8').includes('three-kingdoms-'));assert(fs.readFileSync('dist/swallow/吞食主頁.js','utf8').includes('battle.html?campaign'));console.log('PASS independent PWA scope, full first-chapter offline hashes, compressed scenes, scoped save keys and battle routing');

for(const file of ['雲龍山場景預覽.html','雲龍山縱向場景-v4.webp','行囊袋.svg','雲龍山探索.js','雲龍山劇情進度.js','雲龍山華陀對話.js','雲龍山救援.js','雲龍山遭遇.js'])assert(m.assets.some(a=>a.file===file),'雲龍山離線素材缺失：'+file);
const mountain=fs.readFileSync('dist/swallow/雲龍山遭遇.js','utf8');assert(mountain.includes('FiveVFiveGame.beginYunlong()'));assert(!mountain.includes('three-kingdoms-'));assert(!mountain.includes('戰場直版.html'));assert(fs.readFileSync('dist/swallow/主介面流程預覽.html','utf8').includes('data-page="achievements"'));
console.log('PASS mountain offline package, isolated save keys, battle entry and achievement page');

assert(m.assets.some(a=>a.file==='桃園結義插畫-v1.webp'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='桃園結義插畫-v1.webp'&&a.pack==='taoyuan'));

assert(m.assets.some(a=>a.file==='黃巾將領鬆綁插畫-v1.webp'));assert(m.assets.some(a=>a.file==='黃巾釋放插畫.js'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='黃巾將領鬆綁插畫-v1.webp'&&a.pack==='yellow-turban'));

assert(m.assets.some(a=>a.file==='盧植囚車插畫-v1.webp'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='盧植囚車插畫-v1.webp'&&a.pack==='yellow-turban'));

assert(m.assets.some(a=>a.file==='張角天雷插畫-v1.webp'));assert(JSON.parse(fs.readFileSync('dist/offline-manifest.json')).assets.some(a=>a.file==='張角天雷插畫-v1.webp'&&a.pack==='yellow-turban'));
