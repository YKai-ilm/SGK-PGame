'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.resolve(__dirname,'..');
const D=require('../周邊城池資料.js');
for(const edition of ['defense','swallow']){
 const game=path.join(root,'dist',edition==='swallow'?'swallow':''),dir=path.join(game,'guide');
 const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),write=(n,s)=>fs.writeFileSync(path.join(dir,n),s);
 for(const f of ['周邊城池資料.js','周邊城池.css','周邊城池服務.js','周邊城池.js','共用錢包.js','武將裝備.js','城鎮道具店.js','人物字卡樣式.js','共用室內場景資料.js'])fs.copyFileSync(path.join(game,f),path.join(dir,f));
 fs.copyFileSync(path.join(__dirname,'peripheral-guide-isolation.js'),path.join(dir,'周邊城池試走隔離.js'));
 const bootstrap='<script>window.GUIDE_EDITION='+JSON.stringify(edition)+';</script><script src="周邊城池試走隔離.js"></script>';
 write('周邊城池.html',fs.readFileSync(path.join(root,'周邊城池.html'),'utf8').replace('<!--town-bootstrap-->',bootstrap).replace(/<!--town-travel-->[\s\S]*?(?=<script src="周邊城池.js")/,'').replaceAll('.png','.webp'));
 const scope={};scope.window=scope;vm.runInNewContext(read('共用室內場景資料.js'),scope);
 const rows=[],points={},notes={};
 for(const d of D.towns){
  const preview='周邊城池.html?city='+d.id;
  const make=(id,name,image,room,ps,desc,npc)=>{
   rows.push({id,name,image:image.replace('.png','.webp'),group:d.name,status:'已實裝／城內設施',implementedFacility:true,peripheral:true,continuationStages:['2-3'],continuationKind:'place',desc,npc,guide:'成軍後沿大地圖既有道路抵達；不要求完成第'+d.chapter+'章。日常設施不推進主線。'+d.line,preview:preview+'&room='+encodeURIComponent(room)});
   points[id]=ps.map(([label,x,y],i)=>{const key=id+':'+i;notes[key]=label==='離開'?(room==='city'?'離開本城，回大地圖原城節點。':'離開室內，返回'+d.name+'城內。'):'進入／使用'+label+'。可由本卡下方連結進入互動試走。';return [label,x,y,13.5,3.6,key];});
  };
  make('peripheral-'+d.id,d.name+'城內',d.image,'city',d.points,'周邊城池第'+d.order+'站；依徐州出發的現有道路距離排列。路線：'+d.route.join(' → ')+'。城內九處設施與城門可往返。','各店掌櫃、驛丞、書吏、編籍吏、居民');
  for(const [label,,,room]of d.points.filter(p=>p[3]!=='exit')){
   const base=scope.SharedInteriorScenes.find(s=>s.id===(room==='office'?(d.office==='縣衙'?'縣衙':'城主府三'):room));
   const npc=room==='民居'?'居民':room==='office'?'暫無人物':base.npc;
   const ps=room==='office'?[]:[[npc,room==='民居'?39:base.npcX,room==='民居'?43:base.npcY]];
   ps.push(['離開',base?.exitX||50,base?.exitY||91]);
   make('peripheral-'+d.id+'-'+room,d.name+'・'+label,room==='民居'?'村長家居室-v1.webp':base.image,room,ps,room==='office'?'獨立公堂；日常服務請找役所書吏。':room==='驛站'?(edition==='defense'?'詢問鄰接道路或使用原有驛站傳送。':'詢問鄰接道路，出城後步行。'):room==='客棧'?(edition==='swallow'?'住宿恢復存活武將生命與隊伍計策值，不復活。':'住宿恢復士氣。'):['武器店','防具店','道具店'].includes(room)?'依實際進度供貨；可購買並保存到本款背包。':room==='編輯所'?'正式遊戲可調整編制再回本城；攻略提供獨立的編制試走。':'常駐居民與日常服務，不提前觸發主線。',npc);
  }
 }
 let atlas=read('劇情場景圖鑑.js');
 atlas=atlas.replace('const groups=', 'scenes.push(...'+JSON.stringify(rows)+');Object.assign(StoryGuidePoints,'+JSON.stringify(points)+');Object.assign(XuzhouGuideNotes,'+JSON.stringify(notes)+');\nconst groups=');
 atlas=atlas.replace("(window.SceneTestGuideIDs?.[s.id]?", "(s.peripheral?'<a href=\"'+esc(s.preview)+'\">進入城內／設施試走 →</a>':window.SceneTestGuideIDs?.[s.id]?");
 write('劇情場景圖鑑.js',atlas);
 for(const asset of [...new Set(rows.map(r=>r.image))]){const target=path.join(dir,asset);fs.mkdirSync(path.dirname(target),{recursive:true});if(!fs.existsSync(target))fs.copyFileSync(path.join(game,asset),target);}
 let test=read('場景重測.html');test=test.replace('</h1>','</h1><p><a href="非劇情城池.html">周邊城池・城內設施與出入試走</a>（兩款使用各自獨立測試資料）</p>');write('場景重測.html',test);
}
console.log('Both handbooks: 25 peripheral cities, 225 room cards, real points and isolated service simulations.');
