'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const {names}=require('./prepare-huarong-assets.cjs'),base=process.env.LIVE||'https://sgk-pgame.pages.dev/',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const versions={};for(const e of ['guide','swallow/guide'])versions[e]=(await(await fetch(new URL(e+'/version.json',base))).json()).version;
 const manifest=await(await fetch(new URL('swallow/offline-manifest.json',base))).json(),local=JSON.parse(fs.readFileSync('dist/swallow/offline-manifest.json'));
 assert.deepEqual(manifest.assets.map(a=>[a.file,a.pack]),local.assets.map(a=>[a.file,a.pack]));
 const files=new Set(['swallow/battle.html','swallow/徐州劇情.html','人物字卡樣式.js']);
 for(const folder of ['swallow','guide','swallow/guide']){
  for(const n of ['華容經典資料.js','華容經典劇情.js','華容餘路劇情.js','江陵議盟劇情.js','人物字卡樣式.js','經典事件演出.js','轅門經典/小沛議和中軍帳-v1.webp'])files.add(folder+'/'+n);
  for(const n of names)files.add(folder+'/華容經典/'+n+'.webp');
 }
 for(const f of ['guide','swallow/guide'])for(const n of ['劇情場景圖鑑.js','劇情場景圖鑑.html','華容經典互動模擬.html','華容重測.js','華容重測隔離.js','赤壁重測.js','蜀線第12章攻略.html','副章節劇情.html','場景重測.html'])files.add(f+'/'+n);
 const rows=[],todo=[...files];let cursor=0;await Promise.all(Array.from({length:5},async()=>{while(cursor<todo.length){const file=todo[cursor++],r=await fetch(new URL(file,base),{signal:AbortSignal.timeout(60000)});assert.equal(r.status,200,file);const actual=Buffer.from(await r.arrayBuffer()),expected=fs.readFileSync(path.join('dist',file));let mode='exact';if(sha(actual)!==sha(expected)){assert(/\.(js|html|css)$/.test(file),'binary mismatch '+file);let a=actual.toString().replace(/\r\n/g,'\n'),b=expected.toString().replace(/\r\n/g,'\n');const edition=file.startsWith('swallow/guide/')?'swallow/guide':file.startsWith('guide/')?'guide':null;if(edition&&file.endsWith('.html')){const marker=/window\.GUIDE_VERSION="([a-f0-9]+)"/;assert.equal(a.match(marker)?.[1],versions[edition],file+' version');a=a.replace(marker,'window.GUIDE_VERSION="BUILD"');b=b.replace(marker,'window.GUIDE_VERSION="BUILD"');}assert.equal(a,b,'text mismatch '+file);mode='same text after line endings and validated guide version';}if(file.startsWith('swallow/')&&!file.startsWith('swallow/guide/')){const asset=manifest.assets.find(a=>a.file===file.slice(8));assert(asset,file+' offline');assert.equal(sha(actual),asset.hash,file+' hash');}rows.push({file,bytes:actual.length,sha256:sha(actual),mode});}}));
 const result={at:new Date().toISOString(),base,gameVersion:manifest.version,guideVersions:versions,matched:rows.length,files:rows.sort((a,b)=>a.file.localeCompare(b.file))};fs.writeFileSync('.huarong-live.json',JSON.stringify(result,null,2));console.log('PASS Huarong public release: '+rows.length+' files, both guides, original-size art, offline hashes and battle entry dependencies.');
})().catch(e=>{console.error(e);process.exitCode=1;});
