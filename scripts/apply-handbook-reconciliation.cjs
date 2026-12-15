
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..','dist'),src=path.join(__dirname,'handbook-reconciliation');
const data=JSON.parse(fs.readFileSync(path.join(src,'data.json'),'utf8'));
const zip=fs.readFileSync(path.join(src,'original.zip'));
const sha=crypto.createHash('sha256').update(zip).digest('hex');
if(sha!==data.originalSha256 || !zip.subarray(0,2).equals(Buffer.from('PK')))throw Error('Original snapshot hash mismatch');
const fixed='archives/handbook-pre-split/';
const scopes=new Set(['guide/行旅手冊.html','swallow/guide/行旅手冊.html','guide/原資料索引.html','swallow/guide/共用資料與版別對照.html']);
const pending=new Map();
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const safeArchive=s=>/^[\p{L}\p{N}_-]+\.html$/u.test(s);
const safeArchiveHtml=s=>typeof s==='string'&&!/<(?:script|iframe|object|form|embed)\b|\son(?:click|load|error)\s*=|(?:href|src)="javascript:/i.test(s);
const archiveKeys=Object.keys(data.archive);
if(archiveKeys.length<70||!data.archive['index.html']||data.audit.length!==81)throw Error('Unexpected frozen archive inventory');
for(const [rel,html]of Object.entries(data.archive)){
 if(!safeArchive(rel)||!safeArchiveHtml(html))throw Error('Invalid frozen page '+rel);
 pending.set(fixed+rel,Buffer.from(html));
}
pending.set(fixed+'original.zip',zip);
for(const [rel,html] of Object.entries(data.current)){
 if(!scopes.has(rel)||!safeArchiveHtml(html))throw Error('Unexpected guide details '+rel);
 pending.set(rel,Buffer.from(html));
}
const canonical=(p,u)=>{
 const url=new URL(u,'https://example.invalid/'+p+'/');
 if(url.origin!=='https://example.invalid'||!url.pathname.startsWith('/'))throw Error('Unsupported link '+u);
 return url.pathname.replace(/\.html$/,'')+url.search+url.hash;
};
function liveDest(p,u){const c=new URL(u,'https://example.invalid/'+p+'/');return c.pathname.replace(/\.html$/,'')+c.search+c.hash;}
const sections=['scenes','heroes','items','growth','battle','archive'];
const labels={scenes:'場景與劇情',heroes:'字卡與人物',items:'裝備與道具',growth:'養成和獎勵',battle:'戰鬥和展示',archive:'設計與歷史紀錄'};
const sections2={scenes:'travel',heroes:'heroes',items:'equipment',growth:'growth',battle:'battle',archive:'history'};
function insert(s,sec,html){const start=s.indexOf('<section id="'+sec+'"');if(start<0)throw Error('Cannot locate '+sec);const end=s.indexOf('</section>',start);if(end<0)throw Error('Cannot close section '+sec);return s.slice(0,end)+html+s.slice(end);}
function page(f){let s=fs.readFileSync(path.join(root,f),'utf8');if(s.includes('legacy-reconciled'))throw Error('Handbook already patched');return s;}
let def=page('guide/行旅手冊.html');
let sw=page('swallow/guide/行旅手冊.html');
const dset=new Set([...def.matchAll(/href="([^"]+)"/g)].filter(x=>!x[1].startsWith('#')).map(x=>liveDest('guide',x[1])));
for(const sec of sections){
 const set=new Set();
 const old=data.audit.filter(a=>(a.section===sec || (sec==='growth'&&a.section==='home'))&&a.defense).flatMap(a=>{
  const candidate=liveDest('guide',a.defense);
  if(dset.has(candidate)||set.has(candidate))return [];
  set.add(candidate);
  return ['<li><a href="'+esc(candidate)+'">'+esc(a.label)+'</a></li>'];
 });
 def=insert(def,sec,'<details class="legacy-reconciled"><summary>原手冊補回：'+labels[sec]+'</summary>'+(old.length?'<ul>'+old.join('')+'</ul>':'<p>此分類沒有遺漏的對應入口。</p>')+'<p><a href="/guide/'+encodeURIComponent('原資料索引')+'#'+sec+'">看這一篇的完整對照</a></p></details>');
 const label=sec==='scenes'?'原手冊補回：大地圖、驛站與劇情路線':sec==='items'?'原手冊補回：裝備、共用室內與取得脈絡':'原手冊補回：'+labels[sec];
 const spot='/swallow/guide/'+encodeURIComponent('共用資料與版別對照')+'#'+sections2[sec];
 const extra=sec==='archive'?'　<a href="/'+fixed+'">分版前唯讀封存</a>':'';
 sw=insert(sw,sec,'<p class="legacy-reconciled"><a href="'+spot+'">'+label+'</a>'+extra+'</p>');
}
def=insert(def,'archive','<p><a href="/'+fixed+'">分版前唯讀封存</a></p>');
pending.set('guide/行旅手冊.html',Buffer.from(def));
pending.set('swallow/guide/行旅手冊.html',Buffer.from(sw));
function checkNoLink(dst){for(let d=dst;;d=path.dirname(d)){if(fs.existsSync(d)&&fs.lstatSync(d).isSymbolicLink())throw Error('Linked output path');if(d===root)break;if(d===path.dirname(d))throw Error('Escaped dist');}}
for(const [rel,b]of pending){
 if(!scopes.has(rel)&&!(rel.startsWith(fixed)&&(rel.endsWith('/original.zip')||safeArchive(rel.slice(fixed.length)))))throw Error('Invalid handbook destination '+rel);
 const file=path.resolve(root,rel);
 checkNoLink(file);
 if(fs.existsSync(file)&&!fs.lstatSync(file).isFile())throw Error('Not a normal file '+rel);
}
for(const [rel,b]of pending){const f=path.join(root,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,b);}
console.log('Handbooks and read-only archive only: '+pending.size+' output files; '+data.audit.length+' original entries classified.');
