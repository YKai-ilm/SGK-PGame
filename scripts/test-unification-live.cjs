'use strict';
// Read-only production verification. No player profile, account or API mutation.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('node:assert/strict');
const M=require('../variants/five-v-five/一統續篇資料.js'),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const base=process.env.LIVE||'https://sgk-pgame.pages.dev/';
(async()=>{
 const files=new Set(['offline-manifest.json','swallow/offline-manifest.json','swallow/主介面流程預覽.html','swallow/吞食主頁.js','swallow/吞食玩家編制.js','swallow/一統續篇資料.js','swallow/一統續篇劇情.js','swallow/game.js','swallow/吞食銜接.js']);
 for(const scene of M.scenes)files.add('swallow/'+scene.image);
 for(const edition of ['guide','swallow/guide']){
  for(const name of ['行旅手冊.html','副章節劇情.html','劇情場景圖鑑.html','一統續篇資料.js','一統續篇劇情.js','一統續篇重測.js','product-manifest.json','天下輿圖攻略.html','三國大地圖預覽.js','三國大地圖-候選-v1.webp','非劇情城池.html','人物字卡樣式.js','城內關內重測.js'])files.add(edition+'/'+name);
  if(edition.startsWith('swallow'))files.add(edition+'/渭水驛路重測.js');
  for(const chapter of [21,22,23,24,25])files.add(edition+'/蜀線第'+chapter+'章攻略.html');
 }
 const rows=[...files],results=[],manifests={};let cursor=0;
 const guideVersions={};for(const edition of ['guide','swallow/guide'])guideVersions[edition]=(await (await fetch(new URL(edition+'/version.json',base))).json()).version;
 await Promise.all(Array.from({length:6},async()=>{while(cursor<rows.length){const file=rows[cursor++],r=await fetch(new URL(file,base),{signal:AbortSignal.timeout(60000)});assert.equal(r.status,200,file);const data=Buffer.from(await r.arrayBuffer()),local=fs.readFileSync(path.join('dist',file));let comparison='exact-sha256';
  if(file.endsWith('offline-manifest.json')){
   const live=JSON.parse(data),built=JSON.parse(local);manifests[file]=live;
   // Windows CRLF and Cloudflare LF produce different text hashes; binary assets must still be exact.
   assert.deepEqual(live.assets.map(a=>[a.file,a.pack]),built.assets.map(a=>[a.file,a.pack]),file+' offline membership');
   const binaries=a=>/\.(?:webp|png|svg|mp3|woff2?)$/.test(a.file);assert.deepEqual(live.assets.filter(binaries),built.assets.filter(binaries),file+' binary asset metadata');comparison='same-membership-and-binary-hashes';
  }else if(file.endsWith('product-manifest.json')){
   const actual=JSON.parse(data),expected=JSON.parse(local),edition=file.startsWith('swallow/')?'swallow/guide':'guide';assert.equal(actual.version,guideVersions[edition]);actual.version=expected.version;assert.deepEqual(actual,expected,file+' page ownership or chapter status drift');comparison='same-catalogue-and-validated-guide-version';
  }else if(sha(data)!==sha(local)&&/\.(?:html|js|json)$/.test(file)){
   let actual=data.toString('utf8').replace(/\r\n/g,'\n'),expected=local.toString('utf8').replace(/\r\n/g,'\n');
   const edition=file.startsWith('swallow/guide/')?'swallow/guide':file.startsWith('guide/')?'guide':null;
   if(edition&&file.endsWith('.html')){const marker=/window\.GUIDE_VERSION="([a-f0-9]+)"/;assert.equal(actual.match(marker)?.[1],guideVersions[edition],file+' stale guide marker');actual=actual.replace(marker,'window.GUIDE_VERSION="BUILD"');expected=expected.replace(marker,'window.GUIDE_VERSION="BUILD"');}
   assert(actual===expected,'published content mismatch '+file);comparison='identical-text-except-line-endings-and-validated-guide-version';
  }else assert.equal(sha(data),sha(local),'published mismatch '+file);
  results.push({file,bytes:data.length,sha256:sha(data),comparison});
 }}));
 for(const row of results.filter(r=>r.file.startsWith('swallow/')&&!r.file.startsWith('swallow/guide/')&&!r.file.endsWith('offline-manifest.json'))){const asset=manifests['swallow/offline-manifest.json'].assets.find(a=>a.file===row.file.slice(8));assert(asset,'live offline missing '+row.file);assert.equal(row.sha256,asset.hash,'live bytes do not match live manifest '+row.file);}
 const value={date:new Date().toISOString(),base,matched:results.length,guideVersions,versions:Object.fromEntries(Object.entries(manifests).map(([k,v])=>[k,v.version])),files:results.sort((a,b)=>a.file.localeCompare(b.file))};fs.writeFileSync('.tmp-unification-live.json',JSON.stringify(value,null,2));console.log('PASS production content:',results.length,'files; exact image hashes, normalized text where needed, both handbooks and independent offline manifests.');
})().catch(e=>{console.error(e);process.exitCode=1;});
