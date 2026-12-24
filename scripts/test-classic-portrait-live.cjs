'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const base=process.env.LIVE||'https://sgk-pgame.pages.dev/',hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const sets=[['red-cliffs','赤壁經典'],['classic','經典場景'],['yuanmen','轅門經典'],['hulao','虎牢經典'],['empty-city','空城經典'],['huarong','華容經典']];
(async()=>{
 const get=async f=>{const r=await fetch(new URL(f,base),{signal:AbortSignal.timeout(60000)});assert.equal(r.status,200,f);return Buffer.from(await r.arrayBuffer());};
 const manifest=JSON.parse(await get('swallow/offline-manifest.json')),local=JSON.parse(fs.readFileSync('dist/swallow/offline-manifest.json'));assert.deepEqual(manifest.assets.map(a=>[a.file,a.pack]),local.assets.map(a=>[a.file,a.pack]));
 const todo=[];for(const prefix of ['swallow','guide','swallow/guide']){
  for(const[publisher,folder]of sets)for(const n of require('./prepare-'+publisher+'-assets.cjs').names)todo.push(prefix+'/'+folder+'/'+n+'.webp');
  for(const f of ['經典事件演出.css','赤壁經典.css','赤壁經典劇情.js','赤壁經典資料.js','長坂經典資料.js','虎牢經典資料.js','轅門經典資料.js','空城經典資料.js','華容經典資料.js'])todo.push(prefix+'/'+f);
 }
 for(const prefix of ['guide','swallow/guide'])for(const f of ['劇情場景圖鑑.js','華容重測.js','赤壁重測.js'])todo.push(prefix+'/'+f);
 let i=0;const rows=[];await Promise.all(Array.from({length:4},async()=>{while(i<todo.length){const f=todo[i++],actual=await get(f),expected=fs.readFileSync(path.join('dist',f));if(f.endsWith('.webp'))assert.equal(hash(actual),hash(expected),f);else assert.equal(actual.toString().replace(/\r\n/g,'\n'),expected.toString().replace(/\r\n/g,'\n'),f);
  if(f.startsWith('swallow/')&&!f.startsWith('swallow/guide/'))assert.equal(manifest.assets.find(a=>a.file===f.slice(8))?.hash,hash(actual),f+' offline');rows.push({file:f,bytes:actual.length,sha256:hash(actual)});
 }}));
 const result={at:new Date().toISOString(),base,version:manifest.version,matched:rows.length,files:rows.sort((a,b)=>a.file.localeCompare(b.file))};fs.writeFileSync('.classic-portrait-live.json',JSON.stringify(result,null,2));console.log('PASS live portrait release: '+rows.length+' files, game/offline + both guides.');
})().catch(e=>{console.error(e);process.exitCode=1});
