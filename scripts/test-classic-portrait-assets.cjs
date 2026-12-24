'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),sharp=require('sharp'),crypto=require('crypto');
const inventory=require('./classic-portrait-revision/素材對照.json'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const sets=[['red-cliffs','red-cliffs-epic','赤壁經典'],['classic','classic-episodes','經典場景'],['yuanmen','yuanmen-episode','轅門經典'],['hulao','hulao-episode','虎牢經典'],['empty-city','empty-city-episode','空城經典'],['huarong','huarong-episode','華容經典']];
(async()=>{
 const manifest=JSON.parse(fs.readFileSync('dist/swallow/offline-manifest.json'));let count=0,bytes=0;
 for(const j of inventory.assets){assert.equal(hash(fs.readFileSync(j.oldFile)),j.oldSha256,'old PNG changed '+j.old);assert.equal(hash(fs.readFileSync(j.file)),j.sha256);}
 for(const[publisher,folder,out]of sets)for(const name of require('./prepare-'+publisher+'-assets.cjs').names){
  const original=await sharp(path.join('scripts',folder,'originals',name+'.png')).metadata();assert.deepEqual([original.width,original.height],[1024,1536],name);
  const file=out+'/'+name+'.webp',b=fs.readFileSync(path.join('dist/swallow',file)),meta=await sharp(b).metadata();assert.deepEqual([meta.width,meta.height],[1024,1536]);
  const row=manifest.assets.find(a=>a.file===file);assert(row,file+' missing offline');assert.equal(row.hash,hash(b));bytes+=row.bytes;
  for(const guide of ['guide','swallow/guide'])assert.equal(hash(fs.readFileSync(path.join('dist',guide,file))),hash(b));count++;
 }
 assert.equal(count,24);assert.equal(inventory.assets.length,16);
 for(const a of manifest.assets){assert(!a.file.includes('classic-portrait-revision'));for(const j of inventory.assets)assert(!a.file.endsWith('/'+j.old+'.webp'),'retired art still in offline list '+a.file);}
 console.log('PASS 24 portrait assets: 16 revised / 8 retained; old PNG hashes unchanged; game + both handbooks match; offline WebP '+(bytes/1024/1024).toFixed(2)+' MiB.');
})().catch(e=>{console.error(e);process.exitCode=1});
