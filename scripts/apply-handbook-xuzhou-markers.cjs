'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {points,notes,conditional}=require('./xuzhou-atlas-markers.cjs');
for(const rel of ['guide','swallow/guide']){
 const dir=path.resolve(__dirname,'../dist',rel),read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 const selected=Object.fromEntries(Object.entries(points).filter(([id])=>rel.startsWith('swallow')||!id.startsWith('xuzhou-')));
 const ids=Object.keys(selected);
 let atlas=read('劇情場景圖鑑.js');assert(atlas.includes('const atlasNavigation='));
 const routeIds={'糧道谷關':'xz-糧道谷關','茶站':'xz-茶站','盜糧匪寨':'xz-盜糧匪寨',...(rel.startsWith('swallow')?{'xuzhou-direction-post-road-guide':'shu-8-2','xuzhou-outer-post-live':'shu-8-3'}:{})};
 // Keep the existing mountain guide, combining two successive cards at the same position for its overview.
 const setup='Object.assign(StoryGuidePoints,'+JSON.stringify(selected)+');Object.assign(window.XuzhouGuideNotes||(window.XuzhouGuideNotes={}),'+JSON.stringify(notes)+');Object.assign(window.SceneTestGuideIDs,'+JSON.stringify(routeIds)+');window.XuzhouAtlasSceneIDs='+JSON.stringify(ids)+';window.XuzhouAtlasConditional=new Set('+JSON.stringify(conditional)+');\n'+
 "StoryGuidePoints['雲龍山']=StoryGuidePoints['雲龍山'].filter(p=>p[5]!=='yunlongDaniu').map(p=>p[5]==='yunlongBandits'?['？／大牛',p[1],p[2],18,p[4],'xz-yunlong-encounter']:p);XuzhouGuideNotes['xz-yunlong-encounter']='攔路戰前顯示？；戰勝後同處換成大牛。與大牛完整交談才顯現山頂華陀，之後再回來接大牛救小牛。';XuzhouAtlasConditional.add('xz-yunlong-encounter');\n";
 atlas=atlas.replace('const atlasNavigation=',setup+'const atlasNavigation=');write('劇情場景圖鑑.js',atlas);
 let marker=read('劇情攻略標記.js');
 marker=marker.replace('function tableHTML(id){',"function tableHTML(id){if(window.XuzhouAtlasSceneIDs?.includes(id))return '<p class=\"guide-note\">各階段字卡總覽；虛線字卡依劇情出現或替換，點擊查看條件。</p><table class=\"guide-table\"><tr><th>字卡</th><th>條件／用途</th></tr>'+points(id).map(p=>'<tr><td>'+esc(p[0])+'</td><td>'+esc(window.XuzhouGuideNotes[p[5]])+'</td></tr>').join('')+'</table>';");
 assert(marker.includes("key.startsWith('cast')?'conditional '"));marker=marker.replace("key.startsWith('cast')?'conditional '","key.startsWith('cast')||window.XuzhouAtlasConditional?.has(key)?'conditional '");
 assert(marker.includes('(name.length>2?13.5:12)'));marker=marker.replace('(name.length>2?13.5:12)',"(window.XuzhouAtlasSceneIDs?.includes(s.id)||key==='xz-yunlong-encounter'?w:(name.length>2?13.5:12))");
 write('劇情攻略標記.js',marker);
}
console.log('Xuzhou chapter atlas: existing mountain cards retained; grain, tea, camp and later road/post labels restored.');
