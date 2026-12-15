'use strict';
// Applied after the unchanged game build; only the production Swallow handbook directory is writable.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const src=path.join(__dirname,'handbook-overlay'), dest=path.resolve(__dirname,'../dist/swallow/guide');
if(!fs.existsSync(path.join(dest,'行旅手冊.html')))throw Error('Cannot find the original Swallow handbook output.');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'handbook-overlay-manifest.json'),'utf8'));
const seen=new Set(),pending=[];
for(const {path:rel,bytes,sha256} of manifest){
 if(typeof rel!=='string'||!(/^[\p{L}\p{N}_-]+\.(?:html|js|json|css)$/u.test(rel)||/^shu-scenes\/[a-z0-9-]+\.webp$/.test(rel))||rel==='sw.js'||seen.has(rel))throw Error('Unexpected guide path '+rel);
 seen.add(rel);
 const from=path.join(src,rel), to=path.join(dest,rel);
 for(const dir of [path.dirname(dest),dest,path.dirname(to)])if(fs.existsSync(dir)&&fs.lstatSync(dir).isSymbolicLink())throw Error('Cannot write through a linked deployment directory.');
 if(fs.existsSync(to)&&!fs.lstatSync(to).isFile())throw Error('Excluded deployment object: '+rel);
 const b=fs.readFileSync(from);
 if(b.length!==bytes||crypto.createHash('sha256').update(b).digest('hex')!==sha256)throw Error('Handbook payload does not match '+rel);
 pending.push([to,b]);
}
if(pending.length!==57||![...seen].includes('行旅手冊.html'))throw Error('Invalid handbook payload');
const testJs=path.join(dest,'場景重測.js');
if(!fs.lstatSync(testJs).isFile())throw Error('Invalid guide simulation file.');
const testSource=fs.readFileSync(testJs,'utf8');
const oldCatalog="const catalogPage=decodeURIComponent(location.pathname).endsWith('/場景重測.html')||!!window.GUIDE_EDITION&&['行旅手冊.html','劇情場景圖鑑.html'].some(n=>decodeURIComponent(location.pathname).endsWith('/'+n));";
const newCatalog="const guidePage=decodeURIComponent(location.pathname.split('/').filter(Boolean).at(-1)||'').replace(/\\.html$/i,'');\n const sceneDocuments=new Set(Object.values(window.SceneTestScenes||{}).map(route=>route.url.replace(/\\.html$/i,'')));\n const catalogPage=['場景重測','行旅手冊','劇情場景圖鑑'].includes(guidePage) || !sceneDocuments.has(guidePage);";
if(testSource.split(oldCatalog).length!==2)throw Error('Guide route isolation check does not match the current build.');
pending.push([testJs,Buffer.from(testSource.replace(oldCatalog,newCatalog))]);
for(const [to,b] of pending){fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,b);}
console.log('Swallow handbook only: '+pending.length+' files (including one scoped runtime repair) under dist/swallow/guide/.');
