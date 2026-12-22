'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),sharp=require('sharp');
const M=require('../variants/five-v-five/一統續篇資料.js'),root=path.resolve(__dirname,'..'),dist=path.join(root,'dist'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(dist,'swallow/offline-manifest.json'),'utf8'));
 const source=fs.readFileSync(path.join(root,'variants/five-v-five/一統續篇資料.js'));
 for(const prefix of ['swallow','swallow/guide','guide'])assert.equal(sha(fs.readFileSync(path.join(dist,prefix,'一統續篇資料.js'))),sha(source),prefix+' rule drift');
 for(const s of M.scenes){const row=manifest.assets.find(a=>a.file===s.image);assert(row,'offline scene '+s.id);const bytes=fs.readFileSync(path.join(dist,'swallow',s.image));assert.equal(row.hash,sha(bytes));for(const prefix of ['swallow/guide','guide'])assert.equal(sha(fs.readFileSync(path.join(dist,prefix,s.image))),sha(bytes));}
 for(const n of ['一統續篇資料.js','一統續篇劇情.js'])assert(manifest.assets.some(a=>a.file===n));
 assert(!manifest.assets.some(a=>/originals|handoff|本機GM|續篇場景.*\.png/i.test(a.file)),'private/original leaked offline');
 const originals=JSON.parse(fs.readFileSync(path.join(root,'scripts/handbook-world-scenes/續篇場景素材來源.json'),'utf8'));
 for(const r of originals){const dir=path.join(root,'scripts/handbook-world-scenes'),raw=fs.readFileSync(path.join(dir,r.original)),webp=fs.readFileSync(path.join(dir,r.image)),a=await sharp(raw).metadata(),b=await sharp(webp).metadata();assert.equal(sha(raw),r.sha256);assert.equal(sha(webp),r.webpSha256);assert.deepEqual([a.width,a.height,b.width,b.height],[1024,1536,1024,1536]);}
 for(const edition of ['swallow/guide','guide']){const dir=path.join(dist,edition),detail=fs.readFileSync(path.join(dir,'副章節劇情.html'),'utf8'),meta=JSON.parse(fs.readFileSync(path.join(dir,'product-manifest.json'),'utf8'));for(const c of M.chapters)for(const[id]of c.stages){assert.equal(detail.split('data-chapter="'+id+'"').length-1,1,edition+' duplicate detail '+id);const row=meta.chapters.find(x=>x.id===id);assert(row);if(edition==='guide')assert.notEqual(row.status,'已實裝');else assert.equal(row.status,'已實裝');}}
 console.log('PASS continuation release: '+M.scenes.length+' scenes, '+originals.length+' preserved PNG originals; matching game/guide rules and WebP dimensions/hashes; complete offline assets; edition status and private-file isolation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
