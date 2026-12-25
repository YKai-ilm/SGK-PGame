'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp');
const names=require('../variants/five-v-five/荊蜀經典資料.js').assets;
async function publish(out){
 const dir=path.join(__dirname,'jingshu-episode'),sources=JSON.parse(fs.readFileSync(path.join(dir,'素材來源.json')));fs.mkdirSync(path.join(out,'荊蜀經典'),{recursive:true});
 for(const name of names){const b=fs.readFileSync(path.join(dir,'originals',name+'.png')),m=await sharp(b).metadata(),hash=crypto.createHash('sha256').update(b).digest('hex');if(m.width!==1024||m.height!==1536||sources.assets.find(a=>a.name===name)?.sha256!==hash)throw Error('荊蜀原圖不符：'+name);const cache=path.resolve(__dirname,'../.asset-cache','jingshu-'+hash+'.webp');if(!fs.existsSync(cache))await sharp(b).webp({quality:88,effort:5}).toFile(cache);fs.copyFileSync(cache,path.join(out,'荊蜀經典',name+'.webp'));}
}
module.exports={names,publish};
