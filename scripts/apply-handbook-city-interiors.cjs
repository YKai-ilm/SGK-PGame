'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict'),vm=require('node:vm');
const {all}=require('./city-interior-catalog.cjs'),dir=path.join(__dirname,'../dist/swallow/guide');
cp.execFileSync(process.execPath,[path.join(__dirname,'prepare-city-interior-assets.cjs')],{stdio:'inherit'});
const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
const frontImages={'sishui-inner':'sishui-approach.webp','hulao-inner':'hulao-approach.webp','jiameng-inner':'jiameng-road.webp','yangping-inner':'yangping-valley.webp','xuchang-ward':'xuchang-town.webp','xuchang-home':'許昌市坊-v1.webp','gucheng-town':'gucheng-westgate-inner.webp','runan-town':'runan-camp.webp','xinye-town':'xinye-country-road.webp','chaisang-town':'chaisang-river-camp.webp','jiangling-town':'jiangling-south-landing.webp','changsha-town':'changsha-outskirts.webp','guiyang-town':'guiyang-county-office.webp','fucheng-town':'fucheng-guest-hall.webp','luocheng-town':'luocheng-field-hq.webp','bajun-town':'bajun-river-camp.webp','chengdu-town':'chengdu-outskirts.webp','hanzhong-town':'hanshui-shu-camp.webp','langzhong-town':'langzhong-expedition-camp.webp','maicheng-town':'maicheng-night-ford.webp','baidi-town':'baidi-evening-hall.webp','wudu-town':'wudu-yinping-path.webp','yinping-town':'wudu-yinping-path.webp'};
// Inherit the established location/chapter category from the adjoining scene.
// New interiors must not become a separate batch or building-type category.
const atlasData={};atlasData.window=atlasData;vm.createContext(atlasData);
for(const file of ['共用室內場景資料.js','劇情場景圖鑑資料.js'])vm.runInContext(read(file),atlasData);
const existingPlaces=[...atlasData.StorySceneGuide.places];
const scenes=all.map(d=>{
 const frontImage='shu-scenes/'+frontImages[d.id],parent=existingPlaces.find(p=>p.image===frontImage);
 const group=parent?.group||(['sishui-inner','hulao-inner'].includes(d.id)?'討董會盟':null);
 assert(group,'Missing established atlas category: '+d.id);
 const scene={...d,frontImage,group};existingPlaces.push({...scene,image:'shu-scenes/'+d.image});return scene;
});
for(const d of scenes){fs.copyFileSync(path.join(__dirname,'handbook-world-scenes',d.image),path.join(dir,'shu-scenes',d.image));assert(fs.existsSync(path.join(dir,d.frontImage)),d.frontImage);}
write('城內關內資料.js','window.CityInteriorCatalog='+JSON.stringify(scenes)+';\n');
fs.copyFileSync(path.join(__dirname,'city-interior-preview.js'),path.join(dir,'城內關內重測.js'));
const records=scenes.map(d=>({id:d.id,group:d.group,frontImage:d.frontImage,name:d.name,image:'shu-scenes/'+d.image,status:d.formal?'正式場景／本次補齊':'配置候選／未接正式',desc:d.pass?'固定城牆、石街、守備署、兵舍與庫房；戰前關外、戰後入署交接。':d.formal?(d.id.startsWith('xuchang-')?'沿用阿冬交付原圖，補齊市坊、民居與設施往返。':'城中主官、日常役所、店鋪、住宿與民居分設；依原劇情通行條件入城。'):'獨立城內底圖已保存；可在原互動場景中檢查字卡及室內往返。',npc:d.officer||'城內居民與設施人員',guide:d.formal?'沿原路可進出，不重置舊任務，不重發獎勵。':'正式劇情、通行與商店供貨仍須逐城驗收，不能把配置預覽當成已開城。',preview:'場景重測.html?scene='+d.id,previewOnly:!d.formal,implementedFacility:d.formal}));
write('劇情場景圖鑑資料.js',read('劇情場景圖鑑資料.js')+'\nfor(const scene of '+JSON.stringify(records)+'){const places=StorySceneGuide.places;let index=places.findIndex(p=>p.image===scene.frontImage);if(index<0)index=places.findLastIndex(p=>p.group===scene.group);while(places[index+1]?.frontImage===scene.frontImage)index++;places.splice(index<0?places.length:index+1,0,scene);}\n');
const notes={},points={},ids={};for(const d of scenes){ids[d.id]=d.id;points[d.id]=d.points.map(([name,x,y,target],i)=>{const key='interior:'+d.id+':'+i;notes[key]=name+'：'+(target==='@front'?'循原路返回'+d.front:target.startsWith('@')?'關內固定設施，主線交接在守備署辦理':'可從「測試此場景劇情」點入及返回。')+(d.formal?'':' 此為配置候選，正式通行尚未開放。');return [name,x,y,13.5,3.6,key];});}
let atlas=read('劇情場景圖鑑.js');assert(atlas.includes('const groups='));atlas=atlas.replace('const groups=','Object.assign(StoryGuidePoints,'+JSON.stringify(points)+');Object.assign(window.XuzhouGuideNotes,'+JSON.stringify(notes)+');Object.assign(window.SceneTestGuideIDs||(window.SceneTestGuideIDs={}),'+JSON.stringify(ids)+');\nconst groups=');
atlas=atlas.replace("if(['陳留','討董會盟'].includes(s.group))s.guide=", "if(['陳留','討董會盟'].includes(s.group)&&!s.frontImage)s.guide=").replace("'討董會盟':'4-1、4-2 已實裝'","'討董會盟':'聯軍會盟、汜水與虎牢關外／關內交接'");write('劇情場景圖鑑.js',atlas);
let preview=read('場景重測.html');assert(preview.includes('else{const id=new URLSearchParams'));
preview=preview.replace('<script>if(new URLSearchParams','<script src="共用室內場景資料.js"></script><script src="城內關內資料.js"></script><script src="城內關內重測.js"></script><script>if(new URLSearchParams');
preview=preview.replace('else{const id=new URLSearchParams',"else if(window.CityInteriorPreview.mount(new URLSearchParams(location.search).get('scene'))){}else{const id=new URLSearchParams");write('場景重測.html',preview);
for(const chapter of new Set(scenes.map(d=>d.chapter))){const name='蜀線第'+chapter+'章攻略.html';let s=read(name);const list=scenes.filter(d=>d.chapter===chapter);const block='<section id="city-interiors"><h2>城內與關內場所</h2><ul>'+list.map(d=>'<li><a href="場景重測.html?scene='+d.id+'">'+d.name+'・字卡與往返</a> — '+(d.formal?'已接正式場所':'城內配置候選，尚未開放正式通行')+'</li>').join('')+'</ul></section>';s=s.replace('</main>',block+'</main>');if(chapter===4)s=s.replaceAll('勝後先回到關前確認道路，再回聯軍營地覆命。','勝後進關內守備署確認道路，再循關外回聯軍營地覆命。').replaceAll('關門將閉，今日到此。','前關留不住了，隨我撤往西道！');write(name,s);}
let detail=read('副章節劇情.html');for(const [id,text]of [['8-1','許昌市坊已有役所、城內驛站、客棧與編輯所；另有民居。官署／青梅庭及城外劇情驛舍保留原路。'],['14-2','勝後先在關道問糧民，再進葭萌關關內守備署，由關吏分流、龐統收尾。前哨留藥仍在關外。'],['16-1','勝後在谷口核末車與梁燈，再入陽平關守備署聽完參軍末句；原路回谷口才另赴定軍山。']]){const marker='<article data-chapter="'+id+'" hidden>';assert(detail.includes(marker));detail=detail.replace(marker,marker+'<p class="story-provenance"><strong>城內／關內動線已補齊：</strong>'+text+'</p>');}write('副章節劇情.html',detail);
console.log('City/pass atlas labels, original scene simulator and chapter entries updated; candidates distinct from live scenes.');
