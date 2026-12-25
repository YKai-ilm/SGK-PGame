'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp');
const source=JSON.parse(fs.readFileSync(path.join(__dirname,'five-passes-episode/素材來源.json'))),names=source.assets.map(a=>a.name);
async function publish(out){const dir=path.join(__dirname,'five-passes-episode');fs.mkdirSync(path.join(out,'五關經典'),{recursive:true});for(const a of source.assets){const b=fs.readFileSync(path.join(dir,'originals',a.name+'.png')),m=await sharp(b).metadata(),hash=crypto.createHash('sha256').update(b).digest('hex');if(m.width!==1024||m.height!==1536||hash!==a.sha256)throw Error('五關原圖不符：'+a.name);const cache=path.resolve(__dirname,'../.asset-cache','five-passes-'+hash+'.webp');if(!fs.existsSync(cache))await sharp(b).webp({quality:88,effort:5}).toFile(cache);fs.copyFileSync(cache,path.join(out,'五關經典',a.name+'.webp'));}}
module.exports={names,publish};
