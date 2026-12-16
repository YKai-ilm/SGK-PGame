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
 // Git may check text out as CRLF on Windows. Verify the original LF payload.
 const raw=fs.readFileSync(from),b=/\.(html|js|json|css)$/.test(rel)?Buffer.from(raw.toString('utf8').replace(/\r\n/g,'\n')):raw;
 if(b.length!==bytes||crypto.createHash('sha256').update(b).digest('hex')!==sha256)throw Error('Handbook payload does not match '+rel);
 pending.push([to,b]);
}
if(pending.length!==64||![...seen].includes('行旅手冊.html'))throw Error('Invalid handbook payload');
for(const [to,b] of pending){fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,b);}
console.log('Swallow handbook only: '+pending.length+' files under dist/swallow/guide/.');
