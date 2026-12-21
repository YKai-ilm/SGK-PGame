'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),catalog=require('./later-atlas-markers.json').scenes;
const scope={};scope.window=scope;vm.runInNewContext(fs.readFileSync(path.join(root,'攻略版本資料.js'),'utf8'),scope);
vm.runInNewContext(fs.readFileSync(path.join(root,'dist/swallow/guide/吞食蜀線資料.js'),'utf8'),scope);
// A changed source anchor must be reviewed instead of silently leaving stale pins in the atlas.
const sources=new Map();
for(const [id,s]of Object.entries(catalog))for(const p of s.points){
 assert(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100,id);
 assert(p.name&&p.note&&p.source?.file,id);
 if(!sources.has(p.source.file))sources.set(p.source.file,fs.readFileSync(path.join(root,p.source.file),'utf8').replace(/\s+/g,''));
 if(p.source.anchor)assert(sources.get(p.source.file).includes(p.source.anchor.replace(/\s+/g,'')),'Atlas source changed: '+id+' / '+p.name);
}
const additions=[
 ['xuzhou-northgate-atlas','徐州北門','徐州北門-v1.webp','6-1','徐州','回內城、車隊、書吏、陶謙與糜竺；接任務後前往泗水。'],
 ['xiaopei-lodge-atlas','小沛館舍','共用室內場景/客棧-v1.webp','7-1','小沛','沿用客棧室內底圖，配置求宿專用人物；不是日常住宿櫃台。'],
 ['xiapi-border-atlas','下邳交界與城外接道','小沛至下邳交界-v1.webp','7-2','下邳','交界與城外沿用同張接道圖，字卡隨轉點階段替換；水門與城內另有底圖。'],
 ['xudu-post-room-atlas','許都驛舍','共用室內場景/驛站-v1.webp','8-2','許都暗流','外驛入內私下聽密信，再回外院驗文；不等同城內傳送驛站。']
];
for(const edition of ['guide','swallow/guide']){
 const dir=path.join(root,'dist',edition),swallow=edition.startsWith('swallow');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 let html=read('劇情場景圖鑑.html'),js=read('劇情場景圖鑑.js');
 const extra=[];
 if(swallow)for(const[id,name,image,stage,group,desc]of additions){
  const src=path.join(root,'dist/swallow',image);assert(fs.existsSync(src),src);
  fs.mkdirSync(path.dirname(path.join(dir,image)),{recursive:true});fs.copyFileSync(src,path.join(dir,image));
  extra.push({id,name,image,group,desc,status:'已實裝',guide:'圖鑑列各階段字卡；互動重測使用獨立測試進度。',preview:'場景重測.html?scene=shu-'+stage});
 }
 // The old unfiltered gallery incorrectly called illustrations playable locations.
 // Keep every image and its story link, but bring it into the same chapter/status filters.
 const gallery=html.match(/<section id="shu-main-gallery">([\s\S]*?)<\/section>/);
 if(gallery){
  let i=0;
  for(const m of gallery[1].matchAll(/<article class="card">([\s\S]*?)<\/article>/g)){
   const image=m[1].match(/src="([^"]+)"/)[1],stage=m[1].match(/scene=shu-(\d+-\d+)/)[1];
   const row=scope.GuideChapterRows.find(r=>r[0]===stage);assert(row,stage);
   const chapter=scope.SWALLOW_SHU_CHAPTERS.find(c=>c.chapter===Number(stage.split('-')[0]));assert(chapter,stage);
   extra.push({id:'chapter-art-'+stage+'-'+i++,name:row[1]+'・原事件圖',image,group:chapter.title,status:'素材預覽／保留插畫',desc:'沿用本段早期事件圖，供劇情閱讀對照；可進入場所請看同章城鎮、關卡與外景。',npc:'事件圖不配置場內字卡',guide:'圖片保留，不以此圖的視角或門口判定遊戲出入口。',preview:'副章節劇情.html?id='+stage,previewOnly:true,atlasIllustration:true,illustrationStage:stage,illustrationChapterTitle:chapter.title});
  }
  html=html.replace(gallery[0],'');
 }
 const selected=Object.fromEntries(Object.entries(catalog).filter(([id,data])=>swallow||data.shared||['陳留','聯軍營地','接應前線'].includes(id)||id.startsWith('陳留・')));
 const routes=Object.fromEntries(extra.filter(s=>s.preview.startsWith('場景重測')).map(s=>[s.id,s.preview.split('scene=')[1]]));
 if(swallow)routes['xuzhou-northgate-atlas']='shu-6-2'; // The continuous 6-2 trial starts at the north gate with 6-1 prerequisites.
 const setup=`scenes.push(...${JSON.stringify(extra)});Object.assign(window.SceneTestGuideIDs,${JSON.stringify(routes)});const laterAtlasCatalog=${JSON.stringify(selected)};LaterAtlasMarkers.install(scenes,laterAtlasCatalog);
 for(const s of scenes){
  if(s.id==='xiapi-waterfront'){s.status='素材預覽／水岸候選';s.guide='原水岸候選圖保留；正式城外接道另見吞食「下邳交界與城外接道」，水門另有專用圖。';s.previewOnly=true;}
  if(s.id==='beiping-gate-atlas'){s.status='規劃中／攻略互動模擬';s.guide='此圖為手冊城門轉點；正式城門接道沿用北平城內圖，不拿兩圖的點位互套。';s.previewOnly=true;}
  if(${!swallow}&&['xiapi-town','baimen-tower'].includes(s.id)){s.status='素材或規劃／未實裝';s.previewOnly=true;}
  if(['xudu-road-guide','xuzhou-direction-post-road-guide','xiaopei-approach'].includes(s.id)){s.status='規劃中／攻略互動模擬';s.previewOnly=true;}
  if(${swallow}&&['xiaopei-lodge-continuous','sishui-walkthrough','xuzhou-seal-simulation'].includes(s.id)){s.status='已實裝';s.guide+=' 此圖與主線已實裝，連結仍只開獨立攻略試走。';}
  if(/插畫|囚車|水神・事件圖像/.test(s.name+' '+s.id))s.atlasEventImage=true;
  const cityEntry=laterAtlasCatalog[s.id]?.points.find(p=>p.source.file==='scripts/city-interior-catalog.cjs');
  if(cityEntry){s.guide=LaterAtlasSummaries[s.id]+' '+cityEntry.note;s.desc=s.desc.replace(/，?不開(?:整座白帝城|城內或漢中|成都|城內|整座白帝城)。/g,'。').replace('不能進城。','城內入口依通行條件開放。');}
 }
 `;
 assert(js.includes('const atlasNavigation='));js=js.replace('const atlasNavigation=',setup+'const atlasNavigation=');
 html=html.replace('<script src="劇情場景圖鑑.js','<script src="後段場景標記.js"></script><script src="劇情場景圖鑑.js');
 write('劇情場景圖鑑.js',js);write('劇情場景圖鑑.html',html);
 fs.copyFileSync(path.join(__dirname,'later-atlas-runtime.js'),path.join(dir,'後段場景標記.js'));
 let marker=read('劇情攻略標記.js');
 marker=marker.replace('function tableHTML(id){',"function tableHTML(id){if(window.LaterAtlasSceneIDs?.includes(id))return '<p class=\"guide-note\">'+esc(window.LaterAtlasSummaries[id])+'</p><p class=\"guide-note\">帶 … 的字卡合併顯示同處或鄰近位置的各階段，點擊可讀完整名稱與說明。</p><table class=\"guide-table later-table\"><tr><th>字卡</th><th>條件／用途</th></tr>'+points(id).map(p=>'<tr><td>'+esc(p[0])+'</td><td>'+esc(window.XuzhouGuideNotes[p[5]])+'</td></tr>').join('')+'</table>';");
 marker=marker.replace("p.textContent='尚無正式遊戲字卡配置；此圖保留純底圖。'","p.textContent=(s.atlasIllustration||s.atlasEventImage)?'原事件圖；不作可行走場景或字卡位置依據。':'尚無正式遊戲字卡配置；此圖保留純底圖。'");
 write('劇情攻略標記.js',marker);
 write('劇情場景圖鑑.css',read('劇情場景圖鑑.css')+'\n.later-table td,.guide-info{white-space:pre-line}.guide-marker[data-mark^="later:"]{padding:2px 1px;min-width:0;max-width:none;height:2.8%}.guide-marker[data-mark^="later:"] span{font-size:clamp(8px,2.5cqi,14px);line-height:1.25;white-space:normal;overflow-wrap:anywhere}\n');
}
console.log('Later chapter atlas: preserved scenes, story illustrations, source-backed markers and chapter groups aligned.');
