'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto'),sharp=require('sharp');
const {names}=require('./prepare-red-cliffs-assets.cjs'),D=require('../variants/five-v-five/赤壁經典資料.js');
const root=path.resolve(__dirname,'..'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const game=path.join(root,'dist/swallow'),manifest=JSON.parse(fs.readFileSync(path.join(game,'offline-manifest.json')));
 for(const n of names){const original=fs.readFileSync(path.join(__dirname,'red-cliffs-epic/originals',n+'.png')),file='赤壁經典/'+n+'.webp',data=fs.readFileSync(path.join(game,file)),a=await sharp(original).metadata(),b=await sharp(data).metadata(),row=manifest.assets.find(r=>r.file===file);assert.deepEqual([a.width,a.height],[b.width,b.height]);assert.equal(row.hash,hash(data));assert.equal(row.bytes,data.length);for(const prefix of ['guide','swallow/guide'])assert.equal(hash(fs.readFileSync(path.join(root,'dist',prefix,file))),hash(data));}
 for(const n of ['赤壁經典資料.js','赤壁經典劇情.js','赤壁經典.css']){assert(manifest.assets.some(r=>r.file===n));const source=fs.readFileSync(path.join(root,'variants/five-v-five',n));for(const prefix of ['swallow','guide','swallow/guide'])assert.equal(hash(fs.readFileSync(path.join(root,'dist',prefix,n))),hash(source));}
 assert(!manifest.assets.some(r=>/red-cliffs-epic\/originals|handoff|赤壁經典\/.*\.png/.test(r.file)));
 for(const prefix of ['guide','swallow/guide']){const dir=path.join(root,'dist',prefix),atlas=fs.readFileSync(path.join(dir,'劇情場景圖鑑.js'),'utf8');for(const name of Object.keys(D.scenes))assert(atlas.includes('red-cliffs-epic-'+name));assert(fs.existsSync(path.join(dir,'赤壁經典互動模擬.html')));assert(fs.readFileSync(path.join(dir,'場景重測.html'),'utf8').includes("['shu-12-1','shu-12-2']"));}
 const bytes=manifest.assets.filter(r=>r.file.startsWith('赤壁經典/')).reduce((a,r)=>a+r.bytes,0);
 console.log('PASS Red Cliffs release: '+names.length+' PNG originals retained; matching-size WebP '+(bytes/1024/1024).toFixed(2)+' MiB; game, both guides, rules, exits and offline assets aligned.');
})().catch(e=>{console.error(e);process.exitCode=1;});
