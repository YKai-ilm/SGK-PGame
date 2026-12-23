'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(__dirname,'red-cliffs-epic');
const names=['赤壁江面對峙-v1','草船待箭-v1','草船借箭-v1','草船滿箭-v1','火燒連環船-v1','七星壇-v1','戰後江岸-v1'];
async function publish(out){
 fs.mkdirSync(path.join(out,'赤壁經典'),{recursive:true});
 for(const name of names){
  const file=path.join(dir,'originals',name+'.png'),input=fs.readFileSync(file),meta=await sharp(input).metadata();
  if(![1024,1536].includes(meta.width)||![1024,1536].includes(meta.height)||meta.width===meta.height)throw Error('赤壁原圖尺寸不符：'+name);
  const cache=path.join(root,'.asset-cache','red-cliffs-'+crypto.createHash('sha256').update(input).digest('hex')+'.webp');
  fs.mkdirSync(path.dirname(cache),{recursive:true});if(!fs.existsSync(cache))await sharp(input).webp({quality:88,effort:5}).toFile(cache);
  fs.copyFileSync(cache,path.join(out,'赤壁經典',name+'.webp'));
 }
}
module.exports={names,publish};
