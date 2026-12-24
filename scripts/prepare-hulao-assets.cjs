'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const names=['虎牢張飛迎戰-黑影直版-v1','虎牢三英合戰-黑影直版-v1','虎牢呂布退陣-黑影直版-v3'];
async function publish(out){
 require('./prune-classic-webp.cjs')(out,'虎牢經典',names);
 fs.mkdirSync(path.join(out,'虎牢經典'),{recursive:true});
 const sources=JSON.parse(fs.readFileSync(path.join(__dirname,'hulao-episode/素材來源.json')));
 for(const n of names){
  const input=fs.readFileSync(path.join(__dirname,'hulao-episode/originals',n+'.png')),m=await sharp(input).metadata(),hash=crypto.createHash('sha256').update(input).digest('hex');
  if(m.width!==1024||m.height!==1536||sources.assets.find(a=>a.name===n)?.sha256!==hash)throw Error('虎牢直版原圖不符：'+n);
  const cache=path.resolve(__dirname,'../.asset-cache','hulao-'+hash+'.webp');
  fs.mkdirSync(path.dirname(cache),{recursive:true});if(!fs.existsSync(cache))await sharp(input).webp({quality:88,effort:5}).toFile(cache);
  const c=await sharp(cache).metadata();if(c.width!==m.width||c.height!==m.height)throw Error('虎牢尺寸改變');
  fs.copyFileSync(cache,path.join(out,'虎牢經典',n+'.webp'));
 }
}
module.exports={names,publish};
