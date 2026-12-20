'use strict';
// Apply the same compact navigation to the two current guides; never edit the archive.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const order=['桃園','桃園起兵','徐州','黃巾烽火','長社','廣宗','宛城','下曲陽','陳留','討董會盟','徐州救難','徐州易主','下邳','許都','古城','汝南','新野','隆中','樊城','長坂','柴桑','赤壁','荊南','西川','漢中','荊州','南中','北伐','共用室內','保留備用'];
for(const rel of ['guide','swallow/guide']){
 const dir=path.resolve(__dirname,'../dist',rel),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 let html=read('劇情場景圖鑑.html');
 const controls='<section class="tools" aria-label="搜尋與分類"><div class="atlas-search-row"><label class="atlas-search">尋找場景或人物<input id="search" type="search" placeholder="例如：劉母、書吏、城主府" /></label><div class="atlas-view"><label>檢視 <select id="guideMode"><option value="annotated">攻略標示</option><option value="plain">純場景</option></select></label><button id="print">列印／另存 PDF</button></div></div><div class="atlas-status-row"><span class="atlas-filter-label" id="atlasStatusLabel">實裝狀態</span><div id="atlasStatus"></div></div><div class="atlas-region-row"><span class="atlas-filter-label" id="atlasRegionLabel">場景地區・依旅程順序</span><nav id="filters" aria-labelledby="atlasRegionLabel"></nav></div></section>';
 assert(/<section class="tools"[^>]*>[\s\S]*?<\/section>/.test(html));html=html.replace(/<section class="tools"[^>]*>[\s\S]*?<\/section>/,controls);write('劇情場景圖鑑.html',html);
 let js=read('劇情場景圖鑑.js');
 assert(/const groups=\[.*?\],captions=/.test(js));js=js.replace(/const groups=\[.*?\],captions=/,'const groups=[...new Set([...'+JSON.stringify(order)+',...scenes.map(s=>s.group)])].filter(g=>scenes.some(s=>s.group===g)),captions=');
 assert(js.includes("$('filters').before(statusBar);"));js=js.replace("$('filters').before(statusBar);","statusBar.setAttribute('aria-labelledby','atlasStatusLabel');$('atlasStatus').append(statusBar);");
 js=js.replace('function render(){',"function render(){\n for(const b of statusBar.querySelectorAll('button')){const active=b.textContent===statusFilter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));}");
 js=js.replace('captions[g]+',"(captions[g]||'')+");
 write('劇情場景圖鑑.js',js);
 write('劇情場景圖鑑.css',read('劇情場景圖鑑.css')+`
/* Search, implementation status and region are separate full-width rows. */
.tools{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}
.atlas-search-row{display:flex;align-items:end;gap:16px;min-width:0}.tools .atlas-search{flex:1;min-width:0}.atlas-search input{width:100%}
.atlas-view{display:flex;align-items:center;gap:12px;flex-shrink:0}.tools .atlas-view label{width:auto;white-space:nowrap}.atlas-view #print{min-height:40px;white-space:nowrap}
.atlas-status-row,.atlas-region-row{display:grid;gap:7px;min-width:0}.atlas-filter-label{font-size:13px;color:#58664b}
.tools #guideStatusFilters{display:flex;flex-wrap:wrap;gap:6px;flex:none}.tools #filters{display:grid;grid-template-columns:repeat(auto-fill,minmax(6.4rem,1fr));gap:7px;flex:none}
.tools nav button{margin:0;min-height:40px;line-height:1.35;padding:7px 8px}.tools #filters button{width:100%;white-space:nowrap}
@media(max-width:600px){.atlas-search-row{display:grid;gap:10px}.atlas-view{justify-content:space-between;gap:8px}.tools{gap:12px}.tools #filters{gap:6px}}
`);
}
console.log('Current guide atlas controls use separate rows and established journey categories.');
