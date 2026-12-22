'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp');
const root=path.join(__dirname,'handbook-world-scenes'),file=path.join(root,'渭水場景素材來源.json');
async function prepare(){
 const rows=JSON.parse(fs.readFileSync(file,'utf8'));
 for(const row of rows){
  const original=path.join(root,row.original),target=path.join(root,row.image);
  if(!fs.existsSync(original))throw Error('Missing preserved original: '+original);
  const raw=fs.readFileSync(original),m=await sharp(raw).metadata(),sha256=crypto.createHash('sha256').update(raw).digest('hex');
  if(m.width!==1024||m.height!==1536)throw Error('Unexpected scene dimensions: '+row.name);
  if(!fs.existsSync(target)||row.sha256!==sha256)await sharp(raw).webp({quality:88,effort:5}).toFile(target);
  const webp=fs.readFileSync(target),wm=await sharp(webp).metadata();
  if(wm.width!==m.width||wm.height!==m.height)throw Error('Scene resized: '+row.name);
  Object.assign(row,{sha256,bytes:raw.length,width:m.width,height:m.height,webpBytes:webp.length,webpSha256:crypto.createHash('sha256').update(webp).digest('hex')});
 }
 fs.writeFileSync(file,JSON.stringify(rows,null,2)+'\n');
 console.log('Verified four Weiwater PNG originals and same-size q88 WebP copies.');
}
module.exports=prepare;if(require.main===module)prepare().catch(e=>{console.error(e);process.exitCode=1;});
