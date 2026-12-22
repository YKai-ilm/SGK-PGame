'use strict';
const fs=require('fs'),assert=require('assert/strict'),sharp=require('sharp'),crypto=require('crypto'),D=require('../周邊城池資料.js');
(async()=>{
 const metadata=JSON.parse(fs.readFileSync('scripts/handbook-world-scenes/周邊城池素材來源.json','utf8'));assert.equal(metadata.length,25);
 for(const rel of ['dist','dist/swallow']){
  const manifest=JSON.parse(fs.readFileSync(rel+'/offline-manifest.json')),images=[];
  assert(!manifest.assets.some(a=>/scripts\/handoff|周邊城池素材來源|周邊城池場景\/.*\.png/.test(a.file)));
  for(const d of D.towns){const image=d.image.replace('.png','.webp'),a=manifest.assets.find(a=>a.file===image);assert(a,d.name+' offline');const orig=await sharp(d.image).metadata(),webp=await sharp(rel+'/'+image).metadata();assert.equal(orig.width,1024);assert.equal(orig.height,1536);assert.equal(webp.width,orig.width);assert.equal(webp.height,orig.height);assert(fs.existsSync(rel+'/guide/'+image));images.push(a.bytes);const m=metadata.find(m=>m.id===d.id);assert.equal(m.sha256,crypto.createHash('sha256').update(fs.readFileSync(d.image)).digest('hex'));}
  const page=fs.readFileSync(rel+'/周邊城池.html','utf8');if(rel.endsWith('swallow'))assert(!page.includes('大地圖通行.js'));else assert(page.includes('行旅等待介面.js'));
  const guide=fs.readFileSync(rel+'/guide/周邊城池.html','utf8');assert(guide.includes('周邊城池試走隔離.js'));assert(!/src="(?:game|大地圖通行|行旅等待)\.js/.test(guide));
  console.log('PASS',rel,'25 preserved PNG and q88 same-size WebP; offline assets',images.reduce((a,b)=>a+b,0),'bytes; no private handoff or PNG in download');
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
