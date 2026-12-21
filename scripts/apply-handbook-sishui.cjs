'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../dist/swallow/guide'),src=path.join(__dirname,'sishui-walkthrough');
const read=n=>fs.readFileSync(path.join(root,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(root,n),s);
fs.cpSync(path.join(src,'assets'),path.join(root,'sishui-walkthrough'),{recursive:true});
// The legacy guide extractor predates the appended county-office entry.
const roomScope={};roomScope.window=roomScope;require('node:vm').runInNewContext(fs.readFileSync(path.resolve(__dirname,'../共用室內場景資料.js'),'utf8'),roomScope);
const county=roomScope.SharedInteriorScenes.find(d=>d.id==='縣衙');
write('共用室內場景資料.js',read('共用室內場景資料.js')+'\nif(!SharedInteriorScenes.some(d=>d.id==="縣衙"))SharedInteriorScenes.push('+JSON.stringify({...county,image:county.image.replace('.png','.webp')})+');\n');
// This standalone page is added after the guide's dependency scanner.
const peiInteriors=path.join(root,'共用室內場景');
fs.mkdirSync(peiInteriors,{recursive:true});
for(const name of ['客棧','驛站','役所','道具店','武器店','防具店','縣衙','編輯所']){
 const file=name+'-v1.webp', to=path.join(peiInteriors,file);
 if(!fs.existsSync(to))fs.copyFileSync(path.resolve(root,'../../共用室內場景',file),to);
}

let page=require('./early-city-guide.cjs')(fs.readFileSync(path.join(src,'泗水撤民互動模擬.html'),'utf8')).replace('三哥吞食・離線手冊候選','三哥吞食・攻略互動模擬');
const boot=read('行旅手冊.html').match(/<script>window\.GUIDE_EDITION[\s\S]*?<\/script>/)?.[0];
page=page.replace('<head>','<head><base href="./">'+(boot||'<script>window.GUIDE_EDITION="swallow";window.GUIDE_VERSION="";window.GUIDE_PAGES=[];</script>'));
write('泗水撤民互動模擬.html',page);
write('場景測試設定.js',read('場景測試設定.js')+'\nSceneTestScenes["shu-6-2"]={name:"泗水撤民・連續試走",group:"徐州救難",engine:"standalone",standalone:true,url:"泗水撤民互動模擬.html?start=6-2"};\n');
write('場景測試設定.js',read('場景測試設定.js')+'\nSceneTestScenes["shu-6-3"]={name:"徐州交印・連續試走",group:"徐州救難",engine:"standalone",standalone:true,url:"泗水撤民互動模擬.html?start=6-3"};\n');
write('場景測試設定.js',read('場景測試設定.js')+'\nSceneTestScenes["shu-7-1"]={name:"小沛求宿・連續試走",group:"徐州易主",engine:"standalone",standalone:true,url:"泗水撤民互動模擬.html?start=7-1"};\n');
write('場景測試設定.js',read('場景測試設定.js')+'\nSceneTestScenes["shu-5-1"]={name:"5-1 白馬軍書・北平城門",group:"北地結援",engine:"standalone",standalone:true,url:"泗水撤民互動模擬.html?start=5-1"};\n');
const gateCard='<section class="stage" id="beiping-gate-walkthrough"><h2>5-1 白馬軍書・北平城門</h2><p>從北平城內出城，經專用城門場景赴軍營，可原路回城。這是手冊既有的互動劇情測試，不更動正式遊戲或存檔。</p><p><a href="場景重測.html?scene=shu-5-1">開啟北平城門互動測試</a></p></section>';
for(const name of ['場景重測.html','蜀線第5章攻略.html'])write(name,read(name).replace('</main>',gateCard+'</main>'));
write('副章節劇情.html',read('副章節劇情.html').replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==="5-1")document.querySelector("main").insertAdjacentHTML("beforeend",'+JSON.stringify(gateCard)+');</script></body>'));
let runtime=read('場景重測.js');assert(runtime.includes("if(!routes[id])throw Error('未知的測試場景');"));
runtime=runtime.replace("if(!routes[id])throw Error('未知的測試場景');","if(!routes[id])throw Error('未知的測試場景');\n  if(routes[id].standalone){window.top.location.href=routes[id].url;return;}");write('場景重測.js',runtime);
const card='<section class="stage" id="sishui-walkthrough"><h2>泗水撤民與徐州交印連續試走</h2><p>下方連結是手冊獨立試走，不是正式遊戲入口。從北門領冊、渡口交冊、安置百姓，到模擬迎敵及船家清點；撤退可重試，勝後回城也能補清點。正式版已開放 6-3；這裡不寫入遊戲存檔，亦可試走：陶謙託付、劉備登簿、見證交印、糜竺來報。</p><p><a href="泗水撤民互動模擬.html?start=6-2">從 6-1 前置進入泗水試走</a> · <a href="泗水撤民互動模擬.html">從第 5 章完整試走</a> · <a href="泗水撤民互動模擬.html?start=6-3">從清點後試走 6-3 交印</a></p></section>';
for(const name of ['場景重測.html','蜀線第6章攻略.html'])write(name,read(name).replace('</main>',card+'</main>'));
write('副章節劇情.html',read('副章節劇情.html').replace('</body>', '<script>if(["6-2","6-3"].includes(new URLSearchParams(location.search).get("id")))document.querySelector("main").insertAdjacentHTML("beforeend",'+JSON.stringify(card)+');</script></body>'));
write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nStorySceneGuide.places.push('+JSON.stringify({id:'sishui-walkthrough',name:'泗水渡口',group:'徐州救難',image:'sishui-walkthrough/sishui.webp',status:'規劃／攻略互動模擬',desc:'正式版已採用這張渡口圖；此處連結只開獨立試走，不讀寫正式存檔。',npc:'船家、劉備、曹軍先鋒',guide:'北門領冊後交給船家，再安置百姓、模擬迎敵、清點最後一船。',preview:'泗水撤民互動模擬.html?start=6-2'})+');\n');
const peiCard='<section class="stage" id="xiaopei-walkthrough"><h2>徐州交印後：小沛求宿連續試走</h2><p><strong>下方連結只開手冊試走，不是正式遊戲入口。</strong>徐州府內聽糜竺來報，再經內城與專用驛路到小沛。可先走訪客棧、驛站、役所和三種商鋪；這些設施已接正式城內；本頁交易仍是獨立示範，不代表正式貨架價格。入館舍可暫緩或准借；糜竺軍報、陳登留燈另作交接。小沛、館舍及下邳交界皆可原路返回，不讀寫正式存檔。這個試走只到 7-1；水門任務請見<a href="副章節劇情.html?id=7-2">7-2 副章節解析</a>。</p><p><a href="泗水撤民互動模擬.html?start=7-1">從徐州交印後試走 7-1 小沛求宿</a></p></section>';
for(const name of ['場景重測.html','蜀線第7章攻略.html'])write(name,read(name).replace('</main>',peiCard+'</main>'));
write('副章節劇情.html',read('副章節劇情.html').replace('</body>','<script>if(new URLSearchParams(location.search).get("id")==="7-1")document.querySelector("main").insertAdjacentHTML("beforeend",'+JSON.stringify(peiCard)+');</script></body>'));
write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nStorySceneGuide.places.push('+JSON.stringify({id:'xiaopei-lodge-continuous',name:'小沛城・館舍求宿（連續試走）',group:'徐州易主',image:'shu-scenes/xiaopei-town.webp',status:'規劃／攻略互動模擬',desc:'沿用正式小沛城與館舍底圖；此入口仍只開獨立試走。',npc:'呂布、糜竺、陳登',guide:'府內聽來報、原路入小沛、可暫緩求宿，聽軍報與留燈再到交界。',preview:'泗水撤民互動模擬.html?start=7-1'})+');\n');
console.log('Integrated guide-only Sishui, seal and Xiaopei walkthrough; formal game unchanged');

write("劇情場景圖鑑資料.js",read("劇情場景圖鑑資料.js")+"\nStorySceneGuide.places.push("+JSON.stringify({id:"xuzhou-seal-simulation",name:"徐州城主府・交印",group:"徐州救難",image:"共用室內場景/城主府大堂一-v2-側通道.webp",status:"規劃／攻略互動模擬",desc:"正式遊戲與手冊試走皆沿用城主府一原圖；下方只開獨立試走。",npc:"陶謙、劉備、糜竺",guide:"先完成泗水清點，再託付、登簿、交印、聽取小沛消息。可中途出府返回。",preview:"泗水撤民互動模擬.html?start=6-3"})+");\n");

write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nStorySceneGuide.places.push('+JSON.stringify({id:'xiaopei-approach',name:'徐州至小沛驛路',group:'徐州易主',image:'sishui-walkthrough/xiaopei-approach.webp',status:'攻略互動模擬',desc:'手冊用小沛專用路景，正式遊戲維持原樣。',guide:'從徐州內城出發，沿田渠到小沛；也能原路返回。',preview:'場景重測.html?scene=shu-7-1'})+');\n');
