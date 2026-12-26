'use strict';
const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),D=require('../variants/five-v-five/後段經典資料.js');
const origin=process.env.SGK_TEST_ORIGIN||'https://sgk-pgame.pages.dev',hash=b=>crypto.createHash('sha256').update(b).digest('hex');
async function get(n){const r=await fetch(origin+'/'+encodeURI(n)+'?late-check='+Date.now());assert(r.ok,r.status+' '+n);return Buffer.from(await r.arrayBuffer());}
(async()=>{const files=[...['主介面流程預覽.html','徐州劇情.html','battle.html','後段經典資料.js','後段經典劇情.js','夷陵退路劇情.js','白帝夜燈劇情.js','瀘水採診劇情.js','七縱定盟劇情.js','出師與祁山劇情.js','北伐關卡共用.js','吞食主頁.js','故城新難劇情.js','吞食徐州.js',...D.assets.map(n=>'後段經典/'+n+'.webp')].map(n=>'swallow/'+n),...['guide','swallow/guide'].flatMap(d=>['後段經典互動模擬.html','後段經典重測.js','後段經典資料.js','後段經典劇情.js','劇情場景圖鑑.js','蜀線第18章攻略.html','蜀線第19章攻略.html','蜀線第20章攻略.html','場景重測.html'].map(n=>d+'/'+n))];
const checked=[];for(const file of files){const bytes=await get(file);assert.equal(hash(bytes),hash(fs.readFileSync('dist/'+file)),file);checked.push(file);}
const manifest=JSON.parse((await get('swallow/offline-manifest.json')).toString());for(const n of ['後段經典資料.js','後段經典劇情.js',...D.assets.map(n=>'後段經典/'+n+'.webp')]){const raw=fs.readFileSync('dist/swallow/'+n),entry=manifest.assets.find(a=>a.file===n);assert.equal(entry.hash,hash(raw));assert.equal(entry.bytes,raw.length);}
const result={date:'2026-12-26',origin,checked,manifest:true};fs.writeFileSync('.late-live-result.json',JSON.stringify(result,null,2));console.log('PASS late live',checked.length,'files, original size compressed art and offline manifest',origin);
})().catch(e=>{console.error(e);process.exitCode=1;});
