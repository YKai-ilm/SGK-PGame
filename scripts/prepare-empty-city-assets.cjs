'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const names=['西城城內-v1','西城城外-v1','西城城樓-v1','孔明空城撫琴-黑影直版-v1'];
async function publish(out){
 require('./prune-classic-webp.cjs')(out,'空城經典',names);
 const dir=path.join(__dirname,'empty-city-episode'),sources=JSON.parse(fs.readFileSync(path.join(dir,'素材來源.json')));
 fs.mkdirSync(path.join(out,'空城經典'),{recursive:true});
 for(const name of names){
  const b=fs.readFileSync(path.join(dir,'originals',name+'.png')),m=await sharp(b).metadata(),hash=crypto.createHash('sha256').update(b).digest('hex'),r=sources.assets.find(a=>a.name===name);
  if(!r||r.sha256!==hash||r.width!==m.width||r.height!==m.height)throw Error('空城原圖不符：'+name);
  const cache=path.resolve(__dirname,'../.asset-cache','empty-city-'+hash+'.webp');fs.mkdirSync(path.dirname(cache),{recursive:true});if(!fs.existsSync(cache))await sharp(b).webp({quality:88,effort:5}).toFile(cache);
  const c=await sharp(cache).metadata();if(c.width!==m.width||c.height!==m.height)throw Error('空城尺寸改變');fs.copyFileSync(cache,path.join(out,'空城經典',name+'.webp'));
 }
}
module.exports={names,publish};
