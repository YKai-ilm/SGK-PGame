const fs=require('fs'),path=require('path'),assert=require('assert/strict');
for(const edition of ['defense','swallow']){
 const root=edition==='defense'?'dist/guide':'dist/swallow/guide',manifest=JSON.parse(fs.readFileSync(root+'/product-manifest.json','utf8'));
 assert.equal(manifest.edition,edition);assert(manifest.pages.includes('場景重測.html'));assert(manifest.pages.includes('劇情場景圖鑑.html'));
 assert.equal(manifest.chapters.find(r=>r.id==='4-2').status,edition==='defense'?'已實裝':'規劃中／尚未接入');
 const home=fs.readFileSync(root+'/行旅手冊.html','utf8');assert(home.includes(edition==='defense'?'三國走圖塔防・行旅手冊':'三哥吞食・行旅手冊'));
 if(edition==='defense')assert(!manifest.pages.some(n=>n.startsWith('三哥吞食')));
 else {assert(!manifest.pages.includes('全武將技能總覽.html'));assert(!manifest.pages.includes('討董會盟.html'));assert(!manifest.pages.includes('接應先鋒攻略.html'));}
 for(const name of manifest.pages){const html=fs.readFileSync(root+'/'+name,'utf8');assert(!/<script\b[^>]*\bsrc=["'][^"']*(背景音樂|手機執行環境|更新)\.js/i.test(html),name);assert(html.includes('<base href="./">'));
 for(const m of html.matchAll(/<(?:script|img|link)\b[^>]*(?:src|href)=["']([^"']+)["']/g)){const ref=m[1];if(/^(https?:|data:|#)/.test(ref))continue;const file=path.resolve(root,decodeURIComponent(ref.split(/[?#]/)[0]));assert(fs.existsSync(file),'Missing '+root+'/'+name+' -> '+ref);}
 }
 const alias=fs.readFileSync((edition==='defense'?'dist/':'dist/swallow/')+'行旅手冊.html','utf8');assert(alias.includes('guide/'));assert(!alias.includes('../guide/'));assert(alias.includes('location.search+location.hash'));
 const setup=fs.readFileSync(root+'/場景測試設定.js','utf8');assert.equal(setup.includes('dong-relief'),edition==='defense');
 const sim=fs.readFileSync(root+'/場景重測.js','utf8');assert(sim.includes("':'+window.GUIDE_EDITION"));assert.equal(sim.includes("sgk-swallow-interface-preview-v1"),edition==='swallow');
}
console.log('PASS independent product directories, page ownership, chapter status, complete static dependencies, legacy entry and isolated simulation keys');
