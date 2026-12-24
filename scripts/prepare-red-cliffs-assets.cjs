'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(__dirname,'red-cliffs-epic');
const names=['赤壁江面對峙-直版-v2','草船待箭-直版-v2','草船借箭-直版-v2','草船滿箭-直版-v2','火燒連環船-直版-v2','七星壇-v1','戰後江岸-直版-v2'];
async function publish(out){
 require('./prune-classic-webp.cjs')(out,'赤壁經典',names);
 fs.mkdirSync(path.join(out,'赤壁經典'),{recursive:true});
 for(const name of names){
  const file=path.join(dir,'originals',name+'.png'),input=fs.readFileSync(file),meta=await sharp(input).metadata();
  if(meta.width!==1024||meta.height!==1536)throw Error('赤壁直版原圖尺寸不符：'+name);
  const cache=path.join(root,'.asset-cache','red-cliffs-'+crypto.createHash('sha256').update(input).digest('hex')+'.webp');
  fs.mkdirSync(path.dirname(cache),{recursive:true});if(!fs.existsSync(cache))await sharp(input).webp({quality:88,effort:5}).toFile(cache);
  fs.copyFileSync(cache,path.join(out,'赤壁經典',name+'.webp'));
 }
}
module.exports={names,publish};
