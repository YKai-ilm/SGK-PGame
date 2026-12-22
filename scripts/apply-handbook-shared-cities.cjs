'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),from=path.join(root,'dist/swallow/guide'),to=path.join(root,'dist/guide');
const context={};context.window=context;vm.runInNewContext(fs.readFileSync(path.join(from,'城內關內資料.js'),'utf8'),context);
const classification=require('./atlas-scene-classification.js');
const early=require('./city-interior-catalog.cjs').earlyTowns.map(d=>({...d,frontImage:'shu-scenes/'+d.image,points:[...d.points,['離開',50,93,'@front']]}));
const scenes=[...context.CityInteriorCatalog,...early].map(d=>({...d,formal:false}));
const records=scenes.map(d=>({id:d.id,name:d.name,image:'shu-scenes/'+d.image,frontImage:d.frontImage,group:classification.classify(d).group,status:'規劃中／尚未接入走防',desc:'既有共用城內／關內原圖與配置；走防玩法尚未接入。',npc:d.officer||'設施人員',guide:'可在獨立預覽檢查字卡與往返，不交易、不領獎、不改正式進度。',preview:'場景重測.html?scene='+d.id,previewOnly:true}));
function copyAsset(file){const source=path.join(from,file),dest=path.join(to,file);fs.mkdirSync(path.dirname(dest),{recursive:true});if(!fs.existsSync(source)){const game=path.join(root,'dist/swallow',file.replace(/^shu-scenes\//,''));assert(fs.existsSync(game),'missing shared scene '+file);fs.copyFileSync(game,dest);}else fs.copyFileSync(source,dest);}
for(const d of scenes)for(const file of ['shu-scenes/'+d.image,d.frontImage])copyAsset(file);
const read=n=>fs.readFileSync(path.join(to,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(to,n),s);
write('城內關內資料.js','window.CityInteriorCatalog='+JSON.stringify(scenes)+';');
fs.copyFileSync(path.join(__dirname,'city-interior-preview.js'),path.join(to,'城內關內重測.js'));
write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nStorySceneGuide.places.push(...'+JSON.stringify(records)+');');
const points={},notes={},ids={};for(const d of scenes){ids[d.id]=d.id;points[d.id]=d.points.map(([label,x,y,target],i)=>{const key='shared-city:'+d.id+':'+i;notes[key]=label+'：共用場所配置；走防尚未實裝。';return[label,x,y,13.5,3.6,key];});}
write('劇情場景圖鑑.js',read('劇情場景圖鑑.js').replace('const groups=','Object.assign(StoryGuidePoints,'+JSON.stringify(points)+');Object.assign(window.XuzhouGuideNotes,'+JSON.stringify(notes)+');Object.assign(window.SceneTestGuideIDs||(window.SceneTestGuideIDs={}),'+JSON.stringify(ids)+');\nconst groups='));
let preview=read('場景重測.html');assert(preview.includes('else{const id=new URLSearchParams'));
preview=preview.replace('<script>if(new URLSearchParams','<script src="共用室內場景資料.js"></script><script src="城內關內資料.js"></script><script src="城內關內重測.js"></script><script>if(new URLSearchParams').replace('else{const id=new URLSearchParams',"else if(window.CityInteriorPreview.mount(new URLSearchParams(location.search).get('scene'))){}else{const id=new URLSearchParams");write('場景重測.html',preview);
console.log('Defense guide: '+scenes.length+' existing shared city/pass layouts, candidate status and isolated room preview.');
