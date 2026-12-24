'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(__dirname,'classic-episodes');
const names=['長坂橫矛-黑影直版-v1','長坂退兵-黑影直版-v1','長坂斷橋-v1'];
async function publish(out){
 require('./prune-classic-webp.cjs')(out,'經典場景',names);
 fs.mkdirSync(path.join(out,'經典場景'),{recursive:true});
 for(const name of names){
  const input=fs.readFileSync(path.join(dir,'originals',name+'.png')),meta=await sharp(input).metadata();
  if(meta.width!==1024||meta.height!==1536)throw Error('經典直版原圖尺寸不符：'+name);
  const cache=path.join(root,'.asset-cache','classic-'+crypto.createHash('sha256').update(input).digest('hex')+'.webp');
  fs.mkdirSync(path.dirname(cache),{recursive:true});if(!fs.existsSync(cache))await sharp(input).webp({quality:88,effort:5}).toFile(cache);
  const compressed=await sharp(cache).metadata();if(compressed.width!==meta.width||compressed.height!==meta.height)throw Error('原圖尺寸改變');
  fs.copyFileSync(cache,path.join(out,'經典場景',name+'.webp'));
 }
}
module.exports={names,publish};
