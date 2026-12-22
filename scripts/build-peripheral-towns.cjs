'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp'),root=path.resolve(__dirname,'..');
const files=['周邊城池.html','周邊城池.css','周邊城池資料.js','周邊城池服務.js','周邊城池.js','周邊城池編制返回.js'];
const deps=['shared/grain-route.js','人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','武將戰鬥換算.js','武將裝備.js','裝備戰鬥.js','武將升星需求資料.js','軍師計策值.js','吞食養成.js','吞食驛路資料.js','game.js'];
const scripts=names=>names.map(n=>'<script src="'+n+'"></script>').join('');
async function swallow(out){
 for(const name of files){let text=fs.readFileSync(path.join(root,name),'utf8').replaceAll('.png','.webp');if(name.endsWith('.html'))text=text.replace('<!--town-bootstrap-->','<script>window.SWALLOW_CAMPAIGN=true;</script>'+scripts(deps)).replace(/<!--town-travel-->[\s\S]*?(?=<script src="周邊城池.js")/,'');fs.writeFileSync(path.join(out,name),text);}
 for(const d of require('./peripheral-town-catalog.cjs').towns){const dest=path.join(out,d.image.replace('.png','.webp'));fs.mkdirSync(path.dirname(dest),{recursive:true});await sharp(path.join(root,d.image)).webp({quality:88,effort:5}).toFile(dest);}
 for(const name of fs.readdirSync(out).filter(n=>n.endsWith('.html'))){const file=path.join(out,name);let text=fs.readFileSync(file,'utf8');if(!text.includes('src="周邊城池資料.js"'))text=text.replace('</head>','<script src="周邊城池資料.js"></script></head>');fs.writeFileSync(file,text);}
}
module.exports={swallow,files};
