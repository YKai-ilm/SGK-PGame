'use strict';
// Share navigation, while keeping the two handbooks' content and implementation status separate.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const context={};context.window=context;vm.createContext(context);
for(const file of ['副章節劇情資料.js','攻略版本資料.js','dist/swallow/guide/吞食蜀線資料.js'])vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',file),'utf8'),context);
const titles=new Map();
for(const s of context.StorySubchapters)titles.set(s.id.split('-')[0],s.chapter);
for(const c of context.SWALLOW_SHU_CHAPTERS)titles.set(String(c.chapter),c.title);
const chapters=[...titles].map(([id,title])=>({id,title,stages:context.GuideChapterRows.filter(r=>r[0].split(/[-・]/)[0]===id&&/[-・]/.test(r[0])).map(r=>({id:r[0],title:r[1]}))}));
assert.equal(titles.get('1'),'桃園聚義');assert.equal(titles.get('4'),'討董會盟');
for(const rel of ['guide','swallow/guide']){
 const dir=path.resolve(__dirname,'../dist',rel),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 let html=read('劇情場景圖鑑.html');
 const controls=`<section class="tools" aria-label="搜尋與分類">
 <div class="atlas-search-row"><label class="atlas-search">尋找場景或人物<input id="search" type="search" placeholder="例如：劉母、書吏、城主府" /></label><div class="atlas-view"><label>檢視 <select id="guideMode"><option value="annotated">攻略標示</option><option value="plain">純場景</option></select></label><button id="print">列印／另存 PDF</button></div></div>
 <div class="atlas-chapter-row"><label>主章節<select id="atlasChapter"></select></label><div class="atlas-status-row"><span class="atlas-filter-label" id="atlasStatusLabel">實裝狀態</span><div id="atlasStatus"></div></div></div>
 <div class="atlas-categories"><nav id="atlasAll" aria-label="全部分類"></nav>
 <div class="atlas-category-row"><span class="atlas-filter-label" id="atlasRegionLabel">獨立場所・城鎮／關卡／洞窟／特殊地點</span><nav id="filters" aria-labelledby="atlasRegionLabel"></nav></div>
 <div class="atlas-category-row"><span class="atlas-filter-label" id="atlasStoryLabel">非城場景與劇情・依章節名稱整理</span><nav id="atlasStoryFilters" aria-labelledby="atlasStoryLabel"></nav></div>
 <div class="atlas-category-row"><span class="atlas-filter-label" id="atlasMaterialLabel">共用與保留素材</span><nav id="atlasMaterialFilters" aria-labelledby="atlasMaterialLabel"></nav></div></div></section>`;
 assert(/<section class="tools"[^>]*>[\s\S]*?<\/section>/.test(html));html=html.replace(/<section class="tools"[^>]*>[\s\S]*?<\/section>/,controls);
 assert(html.includes('src="劇情場景圖鑑.js'));
 html=html.replace('<script src="劇情場景圖鑑.js','<script src="場景章節分類.js"></script><script src="場景章節導覽.js"></script><script src="劇情場景圖鑑.js');write('劇情場景圖鑑.html',html);
 fs.copyFileSync(path.join(__dirname,'atlas-scene-classification.js'),path.join(dir,'場景章節分類.js'));
 fs.copyFileSync(path.join(__dirname,'atlas-navigation.js'),path.join(dir,'場景章節導覽.js'));
 // Already-used backgrounds missing from the atlas: register them, preserving all original art.
 const extra=[];
 if(rel==='swallow/guide')for(const [id,name,image,stage] of [
  ['sishui-approach-atlas','汜水關關外','shu-scenes/sishui-approach.webp','4-3'],
  ['hulao-approach-atlas','虎牢關關外','shu-scenes/hulao-approach.webp','4-4'],
  ['beiping-town-atlas','北平城內','北平城內-v1.webp','5-1'],
  ['beiping-gate-atlas','北平城門','sishui-walkthrough/beiping-gate.webp','5-1'],
  ['beiping-camp-atlas','北平軍營','北平軍營-v1.webp','5-1'],
  ['white-wolf-atlas','白狼坡','白狼坡-v1.webp','5-2'],
  ['pingyuan-town-atlas','平原城內','平原城內-v1.webp','5-3'],
  ['pingyuan-road-atlas','平原驛道','平原驛道-v1.webp','5-3']
 ]){
  assert(fs.existsSync(path.join(dir,image)),image);
  const row=context.GuideChapterRows.find(r=>r[0]===stage);assert(row,stage);
  extra.push({id,name,image,group:titles.get(stage.split('-')[0]),status:row[3],desc:'沿用本章既有場景；場內對話與往返依原劇情流程。',npc:'依本節劇情人物配置',guide:row[4],preview:'場景重測.html?scene=shu-'+stage});
 }
 let js=read('劇情場景圖鑑.js').replace(/\r\n/g,'\n');
 assert(/const groups=\[.*?\],captions=/.test(js));
 const extraIDs=Object.fromEntries(extra.map(s=>[s.id,s.preview.split('scene=')[1]]));
 js=js.replace(/const groups=\[.*?\],captions=/,'scenes.push(...'+JSON.stringify(extra)+');Object.assign(window.SceneTestGuideIDs||(window.SceneTestGuideIDs={}),'+JSON.stringify(extraIDs)+');\nconst atlasNavigation=SceneAtlasNavigation.create(scenes,'+JSON.stringify(chapters)+');\nconst groups=atlasNavigation.groups,captions=');
 assert(js.includes("$('filters').before(statusBar);"));js=js.replace("$('filters').before(statusBar);","statusBar.setAttribute('aria-labelledby','atlasStatusLabel');$('atlasStatus').append(statusBar);");
 assert(js.includes("$('filters').append(b)"));js=js.replace("$('filters').append(b)",'atlasNavigation.append(g,b)');
 js=js.replace('function render(){',"function render(){\n atlasNavigation.refresh();\n for(const b of statusBar.querySelectorAll('button')){const active=b.textContent===statusFilter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));}");
 assert(js.includes('shown=scenes.filter(s=>'));js=js.replace('shown=scenes.filter(s=>','shown=scenes.filter(s=>atlasNavigation.matches(s)&&');
 js=js.replace('captions[g]+','atlasNavigation.caption(g)+');
 const desc="<p>'+esc(SceneSign.text(s.desc))+'</p>";assert(js.includes(desc));
 js=js.replace(desc,desc+"'+(s.atlasStages.length?'<p class=\"atlas-stage-note\">劇情關聯：'+esc(atlasNavigation.stageLabel(s))+'</p>':'')+'");
 assert(js.includes('render();\n})();'));js=js.replace('render();\n})();',"atlasNavigation.bind(render,()=>{filter='全部';});\nrender();\n})();");
 write('劇情場景圖鑑.js',js);
 write('劇情場景圖鑑.css',read('劇情場景圖鑑.css')+`
/* Chapter selection and location classification occupy distinct full-width rows. */
.tools{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}
.atlas-search-row{display:flex;align-items:end;gap:16px;min-width:0}.tools .atlas-search{flex:1;min-width:0}.atlas-search input{width:100%}
.atlas-view{display:flex;align-items:center;gap:12px;flex-shrink:0}.tools .atlas-view label{width:auto;white-space:nowrap}.atlas-view #print{min-height:40px;white-space:nowrap}
.atlas-chapter-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end}.atlas-chapter-row label{display:grid;gap:5px;min-width:0}.atlas-chapter-row select{width:100%;min-width:0;min-height:42px;font:inherit}.atlas-chapter-row .atlas-status-row{align-self:stretch;align-content:end}.atlas-chapter-row .atlas-filter-label{font:inherit}
.atlas-status-row,.atlas-category-row,.atlas-categories{display:grid;gap:7px;min-width:0}.atlas-categories{gap:12px}.atlas-filter-label{font-size:13px;color:#58664b}
.tools #guideStatusFilters,.tools #atlasAll{display:flex;flex-wrap:wrap;gap:6px;flex:none}
.tools .atlas-category-row nav{display:grid;grid-template-columns:repeat(auto-fill,minmax(6.4rem,1fr));gap:7px;flex:none}
.tools nav button{margin:0;min-height:40px;line-height:1.35;padding:7px 8px}.tools .atlas-category-row button{width:100%;white-space:normal}
.tools [hidden]{display:none!important}.card .atlas-stage-note{font-size:12px;color:#667358}
@media(max-width:600px){.atlas-search-row{display:grid;gap:10px}.atlas-view{justify-content:space-between;gap:8px}.tools{gap:12px}.atlas-chapter-row{grid-template-columns:1fr}.tools .atlas-category-row nav{gap:6px}}
`);
}
console.log('Both atlases now separate chapters, independent places and non-city story scenes.');
