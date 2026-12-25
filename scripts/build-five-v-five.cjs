'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.preview-five-v-five');
require('./build-officer-weapon-index.cjs')();
(async()=>{fs.mkdirSync(out,{recursive:true});const source=path.join(root,'variants/five-v-five');const files={'入口.html':path.join(source,'玩法入口.html'),'index.html':path.join(source,'驗證入口.html'),'game.js':path.join(source,'game.js'),'ui.js':path.join(source,'ui.js'),'style.css':path.join(source,'style.css'),'shared/grain-route.js':path.join(root,'shared/grain-route.js'),'共用室內場景資料.js':path.join(root,'共用室內場景資料.js')};
 files['道具說明收合.js']=path.join(source,'道具說明收合.js');
 files['武將戰鬥能力資料.js']=path.join(root,'武將戰鬥能力資料.js');files['品質美術.js']=path.join(root,'品質美術.js');
 files['武將屬性丹.js']=path.join(root,'武將屬性丹.js');files['結交對話.js']=path.join(root,'結交對話.js');files['遭遇敵軍規則.js']=path.join(root,'遭遇敵軍規則.js');
 files['城鎮道具店.js']=path.join(root,'城鎮道具店.js');
 files['吞食計策素材資料.js']=path.join(root,'吞食計策素材資料.js');
 files['吞食計策特效.js']=path.join(root,'吞食計策特效.js');
 files['攻擊美術.js']=path.join(root,'攻擊美術.js');
 for(const name of ["人物評定草案.js","武將品質草案.js","測試角色.js","武將戰鬥能力資料.js","武將戰鬥換算.js","武將裝備.js","裝備戰鬥.js","武將升星需求資料.js","軍師計策值.js"])files[name]=path.join(root,name);files['吞食養成.js']=path.join(source,'吞食養成.js');
 files['武器材質.js']=path.join(source,'武器材質.js');files['武技特色.js']=path.join(source,'武技特色.js');files['武技材質.js']=path.join(source,'武技材質.js');files['武技意象.js']=path.join(source,'武技意象.js');files['武技演出.js']=path.join(source,'武技演出.js');files['武技.js']=path.join(source,'武技.js');require('./build-swallow-skills.cjs')(out);
 const hashes={};for(const [target,from]of Object.entries(files)){const data=['吞食計策特效.js','吞食計策素材資料.js','武技材質.js','武器材質.js'].includes(target)?Buffer.from(fs.readFileSync(from,'utf8').replaceAll('序列-v1.png','序列-v1.webp').replaceAll('材質-v1.png','材質-v1.webp').replaceAll('序列-v2.png','序列-v2.webp').replaceAll('追魂骷髏-v1.png','追魂骷髏-v1.webp')):fs.readFileSync(from);fs.mkdirSync(path.dirname(path.join(out,target)),{recursive:true});fs.writeFileSync(path.join(out,target),data);hashes[target]=crypto.createHash('sha256').update(data).digest('hex');}
 const atlasContext={window:{}};require('node:vm').runInNewContext(fs.readFileSync(path.join(root,'吞食計策素材資料.js'),'utf8'),atlasContext);
 for(const file of ['吞食特效素材/追魂骷髏-v1.png','吞食特效素材/策杖雙戟材質-v1.png','吞食特效素材/全兵器材質-v1.png','吞食特效素材/刀槍弓材質-v1.png','吞食特效素材/曹操金邊軍旗材質-v1.png','吞食特效素材/武技謀攻序列-v2.png','吞食特效素材/武技文策材質-v1.png','吞食特效素材/武技軍陣材質-v1.png','吞食特效素材/武技幻影材質-v1.png','吞食特效素材/練火序列-v1.png',...atlasContext.window.SwallowVfxAtlases.map(a=>a.file),'糧道谷關-v1.png','盜糧匪寨-v2-黑風寨.png','共用室內場景/茶站-v1.png','共用室內場景/客棧-v1.png','共用室內場景/城主府大堂三-v2-方正議事廳.png']){const target=path.join(out,file.replace(/\.png$/,'.webp'));fs.mkdirSync(path.dirname(target),{recursive:true});const data=await sharp(path.join(root,file)).webp({quality:88,effort:5}).toBuffer();fs.writeFileSync(target,data);}
 await require('./build-swallow-campaign.cjs')(out);
 fs.writeFileSync(path.join(out,'玩家武將.js'),fs.readFileSync(path.join(root,'玩家武將.js'),'utf8').replaceAll('three-kingdoms-interface-preview-v1','sgk-swallow-interface-preview-v1').replace('skills:skillSets[p.style].map(x=>({...x}))','skills:[]'));
 fs.copyFileSync(path.join(source,'吞食劇情編制.js'),path.join(out,'吞食劇情編制.js'));
 fs.copyFileSync(path.join(source,'吞食玩家編制.js'),path.join(out,'吞食玩家編制.js'));
 for(const name of fs.readdirSync(out).filter(n=>n.endsWith('.html'))){const file=path.join(out,name);fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/<script src="城鎮道具店\.js[^"]*"><\/script>/g,'').replace('<script src="game.js">','<script src="城鎮道具店.js"></script><script src="遭遇敵軍規則.js"></script><script src="結交對話.js"></script><script src="game.js">').replace('<script src="game.js">','<script src="吞食武技資料.js"></script><script src="武技.js"></script><script src="game.js">').replace('<script src="ui.js">','<script src="吞食計策素材資料.js"></script><script src="吞食計策特效.js"></script><script src="武器材質.js"></script><script src="武技特色.js"></script><script src="武技材質.js"></script><script src="武技意象.js"></script><script src="武技演出.js"></script><script src="ui.js">').replace('<script src="吞食養成.js">','<script src="玩家武將.js"></script><script src="武將屬性丹.js"></script><script src="吞食劇情編制.js"></script><script src="吞食玩家編制.js"></script><script src="吞食養成.js">'));}

 await require('./build-peripheral-towns.cjs').swallow(out);
 for(const name of fs.readdirSync(out).filter(n=>n.endsWith('.html'))){const file=path.join(out,name),html=fs.readFileSync(file,'utf8');if(html.includes('<script src="game.js">'))fs.writeFileSync(file,html.replace('<script src="game.js">','<script src="道具說明收合.js"></script><script src="game.js">'));}
 fs.writeFileSync(path.join(out,'build-info.json'),JSON.stringify({variant:'five-v-five-preview',sharedContent:hashes['shared/grain-route.js'],saveKey:'sgk-five-v-five-preview-v1',production:false},null,2));console.log('Built isolated five-v-five preview; shared content hash '+hashes['shared/grain-route.js'].slice(0,12));
})().catch(e=>{console.error(e);process.exitCode=1;});

