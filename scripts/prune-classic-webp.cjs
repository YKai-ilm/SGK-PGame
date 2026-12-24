'use strict';
const fs=require('fs'),path=require('path');
// Only generated WebP copies in these six namespaces; original PNGs are never here.
module.exports=(out,folder,names)=>{
 const allowed=['赤壁經典','經典場景','轅門經典','虎牢經典','空城經典','華容經典'];
 const root=path.resolve(__dirname,'..'),base=path.resolve(out),relative=path.relative(root,base);
 if(!allowed.includes(folder)||!['.preview-five-v-five','dist'].some(p=>relative===p||relative.startsWith(p+path.sep)))throw Error('Unexpected generated asset directory');
 const dir=path.join(base,folder);if(!fs.existsSync(dir))return;
 const keep=new Set(names.map(n=>n+'.webp'));
 for(const e of fs.readdirSync(dir,{withFileTypes:true}))if(e.isFile()&&e.name.endsWith('.webp')&&!keep.has(e.name))fs.unlinkSync(path.join(dir,e.name));
};
