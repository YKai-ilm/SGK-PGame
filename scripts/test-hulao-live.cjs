'use strict';
// Read-only release verification against the exact public files and their offline membership.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const {names}=require('./prepare-hulao-assets.cjs');
const base=process.env.LIVE||'https://sgk-pgame.pages.dev/',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const versions={};for(const edition of ['guide','swallow/guide'])versions[edition]=(await(await fetch(new URL(edition+'/version.json',base))).json()).version;
 const response=await fetch(new URL('swallow/offline-manifest.json',base));assert.equal(response.status,200);const manifest=await response.json(),localManifest=JSON.parse(fs.readFileSync('dist/swallow/offline-manifest.json'));
 assert.deepEqual(manifest.assets.map(a=>[a.file,a.pack]),localManifest.assets.map(a=>[a.file,a.pack]));
 const files=new Set(['swallow/battle.html','swallow/主介面流程預覽.html','swallow/虎牢鏖戰劇情.js']);
 for(const folder of ['swallow','guide','swallow/guide']){
  for(const n of ['虎牢經典資料.js','虎牢鏖戰進度.js','關城內景.js','經典事件演出.js','經典事件演出.css','虎牢鏖戰劇情.js'])files.add(folder+'/'+n);
  for(const n of names)files.add(folder+'/虎牢經典/'+n+'.webp');
 }
 for(const folder of ['guide','swallow/guide'])for(const n of ['劇情場景圖鑑.js','劇情場景圖鑑.html','虎牢經典互動模擬.html','虎牢重測.js','虎牢重測隔離.js','蜀線第4章攻略.html','副章節劇情.html','場景重測.html'])files.add(folder+'/'+n);
 const rows=[],todo=[...files];let cursor=0;
 await Promise.all(Array.from({length:5},async()=>{while(cursor<todo.length){const file=todo[cursor++],r=await fetch(new URL(file,base),{signal:AbortSignal.timeout(60000)});assert.equal(r.status,200,file);const actual=Buffer.from(await r.arrayBuffer()),expected=fs.readFileSync(path.join('dist',file));let mode='exact';
  if(sha(actual)!==sha(expected)){
   assert(/\.(?:js|html|css)$/.test(file),'binary mismatch '+file);let a=actual.toString().replace(/\r\n/g,'\n'),b=expected.toString().replace(/\r\n/g,'\n');
   const edition=file.startsWith('swallow/guide/')?'swallow/guide':file.startsWith('guide/')?'guide':null;
   if(edition&&file.endsWith('.html')){const marker=/window\.GUIDE_VERSION="([a-f0-9]+)"/;assert.equal(a.match(marker)?.[1],versions[edition],file+' guide version');a=a.replace(marker,'window.GUIDE_VERSION="BUILD"');b=b.replace(marker,'window.GUIDE_VERSION="BUILD"');}
   assert.equal(a,b,'text mismatch '+file);mode='same text after line endings and validated guide version';
  }
  if(file.startsWith('swallow/')&&!file.startsWith('swallow/guide/')){const asset=manifest.assets.find(a=>a.file===file.slice(8));assert(asset,file+' missing from offline');assert.equal(sha(actual),asset.hash,file+' offline hash');}
  rows.push({file,bytes:actual.length,sha256:sha(actual),mode});
 }}));
 const result={at:new Date().toISOString(),base,gameVersion:manifest.version,guideVersions:versions,matched:rows.length,files:rows.sort((a,b)=>a.file.localeCompare(b.file))};
 fs.writeFileSync('.hulao-live.json',JSON.stringify(result,null,2));console.log('PASS Hulao public release: '+rows.length+' files, original-sized image bytes, game offline membership, both guide versions and simulation isolation.');
})().catch(e=>{console.error(e);process.exitCode=1;});
