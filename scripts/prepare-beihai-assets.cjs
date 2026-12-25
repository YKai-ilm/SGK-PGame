'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp');
const names=['北海南門外-v1','太史慈突圍-黑影直版-v1'];
async function publish(out){
 const dir=path.join(__dirname,'beihai-episode'),sources=JSON.parse(fs.readFileSync(path.join(dir,'素材來源.json')));fs.mkdirSync(path.join(out,'北海經典'),{recursive:true});
 for(const name of names){const b=fs.readFileSync(path.join(dir,'originals',name+'.png')),m=await sharp(b).metadata(),hash=crypto.createHash('sha256').update(b).digest('hex');if(m.width!==1024||m.height!==1536||sources.assets.find(a=>a.name===name)?.sha256!==hash)throw Error('北海原圖不符：'+name);const cache=path.resolve(__dirname,'../.asset-cache','beihai-'+hash+'.webp');if(!fs.existsSync(cache))await sharp(b).webp({quality:88,effort:5}).toFile(cache);fs.copyFileSync(cache,path.join(out,'北海經典',name+'.webp'));}
}
module.exports={names,publish};
