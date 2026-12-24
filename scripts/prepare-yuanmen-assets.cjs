'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp'),crypto=require('crypto');
const names=['小沛議和轅門-v1','小沛議和中軍帳-v1','轅門引弓-黑影直版-v1','轅門中戟-黑影直版-v1'];
async function publish(out){
 require('./prune-classic-webp.cjs')(out,'轅門經典',names);
 fs.mkdirSync(path.join(out,'轅門經典'),{recursive:true});
 for(const n of names){const input=fs.readFileSync(path.join(__dirname,'yuanmen-episode/originals',n+'.png')),m=await sharp(input).metadata();
  if(m.width!==1024||m.height!==1536)throw Error('轅門直版原圖尺寸不符：'+n);
  const cache=path.resolve(__dirname,'../.asset-cache','yuanmen-'+crypto.createHash('sha256').update(input).digest('hex')+'.webp');
  fs.mkdirSync(path.dirname(cache),{recursive:true});if(!fs.existsSync(cache))await sharp(input).webp({quality:88,effort:5}).toFile(cache);
  const c=await sharp(cache).metadata();if(c.width!==m.width||c.height!==m.height)throw Error('轅門尺寸改變');
  fs.copyFileSync(cache,path.join(out,'轅門經典',n+'.webp'));
 }
}
module.exports={names,publish};
