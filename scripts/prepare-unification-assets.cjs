'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp');
const dir=path.join(__dirname,'handbook-world-scenes'),manifest=path.join(dir,'續篇場景素材來源.json');
async function prepare(){
 const rows=fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest,'utf8')):[];
 for(const file of fs.readdirSync(dir).filter(n=>/^續篇場景(?:待入庫|第.+批)\.json$/.test(n))){
  for(const r of JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'))){
   if(rows.some(v=>v.id===r.id))continue;
   const original='originals/'+r.name+'-v1.png',dest=path.join(dir,original);
   if(fs.existsSync(dest))throw Error('Preserved original already exists: '+dest);
   fs.copyFileSync(r.path,dest);rows.push({id:r.id,name:r.name,original,image:r.id+'.webp',created:'2026-12-23',source:'OpenAI image generation; new scene, approved continuation brief',prompt:r.prompt});
  }
 }
 for(const r of rows){
  const raw=fs.readFileSync(path.join(dir,r.original)),meta=await sharp(raw).metadata(),hash=crypto.createHash('sha256').update(raw).digest('hex');
  if(meta.width!==1024||meta.height!==1536)throw Error('Original dimensions: '+r.name);
  const dest=path.join(dir,r.image);if(!fs.existsSync(dest)||r.sha256!==hash)await sharp(raw).webp({quality:88,effort:5}).toFile(dest);
  const webp=fs.readFileSync(dest),wm=await sharp(webp).metadata();if(wm.width!==meta.width||wm.height!==meta.height)throw Error('Resized asset: '+r.name);
  Object.assign(r,{sha256:hash,bytes:raw.length,width:meta.width,height:meta.height,webpBytes:webp.length,webpSha256:crypto.createHash('sha256').update(webp).digest('hex')});
 }
 fs.writeFileSync(manifest,JSON.stringify(rows,null,2)+'\n');return rows;
}
const aliases={'changan-outer-pass':'changan-outer-pass','weiwater-infirmary':'weiwater-infirmary','xiangfan-outskirts':'xiangfan-outskirts','江陵城內-v1':'江陵城內-v1','common-house':'許昌市坊民居-v1'};
async function publish(out){
 await prepare();const M=require('../variants/five-v-five/一統續篇資料.js');
 for(const image of new Set(M.scenes.map(s=>s.image))){
  const target=path.join(out,image);fs.mkdirSync(path.dirname(target),{recursive:true});
  if(image.startsWith('共用室內場景/')){
   const stem=image.slice('共用室內場景/'.length,-5),name=stem.includes('-v')?stem:stem+'-v1';
   await sharp(path.join(__dirname,'..','共用室內場景',name+'.png')).webp({quality:88,effort:5}).toFile(target);
   // Game/guide publish rewrite points to WebP; no PNG enters the offline set.
  }else if(image.endsWith('/common-post.webp'))await sharp(path.join(__dirname,'..','共用室內場景/驛站-v1.png')).webp({quality:88,effort:5}).toFile(target);
  else{const id=path.basename(image,'.webp');fs.copyFileSync(path.join(dir,(aliases[id]||id)+'.webp'),target);}
 }
}
module.exports={prepare,publish};if(require.main===module)prepare().then(r=>console.log('Preserved PNG and q88 WebP:',r.length)).catch(e=>{console.error(e);process.exitCode=1;});
