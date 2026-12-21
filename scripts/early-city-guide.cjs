'use strict';
// Add services to the existing continuous walkthrough without touching its quest state.
module.exports=function(page){
 const {earlyTowns}=require('./city-interior-catalog.cjs');
 const script=/<script>\s*'use strict';/;
 if(!script.test(page))throw Error('Continuous walkthrough entry script changed');
 page=page.replace(script,'<script src="共用室內場景資料.js"></script><script>\n\'use strict\';');
 page=page.replace('function allowed(){','function storyAllowed(){');
 const code=`
const earlyCities=${JSON.stringify(earlyTowns)};
const earlyRooms={};
for(const d of earlyCities)for(const [label,x,y,target]of d.points){
 const existing=Object.keys(peiFacilities).find(k=>d.guidePlace==='xiaopei'&&peiFacilities[k][1]===target);
 if(existing)continue;
 const id=d.guidePlace==='town'&&['役所','客棧'].includes(target)?(target==='役所'?'office':'inn'):d.cityId+'-'+target;
 earlyRooms[id]={d,label,target,x,y};
 const base=SharedInteriorScenes.find(b=>b.id===target);
 art[id]=target==='民居'?'shu-scenes/許昌市坊民居-v1.webp':base.image.replace('.png','.webp');
 scenes[id]=[d.name.replace('城內','')+label,'已接正式城內設施；此頁只測字卡、人物與往返，不進行正式交易。'];
}
function allowed(){
 const room=earlyRooms[s.place];
 if(room){const {d,target}=room,base=SharedInteriorScenes.find(b=>b.id===target),back=()=>move(d.guidePlace);
  const points=[{key:d.guidePlace==='town'&&['office','inn'].includes(s.place)?'room-return':'early-room-back',label:'回'+d.name,fn:back,x:50,y:91}];
  if(target!=='縣衙')points.push({key:'early-clerk',label:base?.npc||'居民',x:base?.npcX||29,y:base?.npcY||34,fn:()=>d.localLine+(target==='客棧'?' 住宿在正式遊戲按編制計價；此處只測往返。':target.endsWith('店')?' 正式貨架依章節供貨，本頁不扣玩家金幣。':'')});
  if(target==='役所')points.push({key:'early-editor',label:'編籍室',x:72,y:62,fn:()=>{const id=d.cityId+'-編輯所',base=SharedInteriorScenes.find(b=>b.id==='編輯所');earlyRooms[id]={d,label:'編籍室',target:'編輯所'};scenes[id]=[d.name+'・編籍室','獨立試走，只查看室內及返回。'];art[id]=base.image.replace('.png','.webp');return move(id);}});
  return points;
 }
 const points=storyAllowed(),d=earlyCities.find(d=>d.guidePlace===s.place);if(!d)return points;
 for(const [id,r]of Object.entries(earlyRooms)){if(r.d!==d||!r.x)continue;const key=id==='office'||id==='inn'?id:'early-enter-'+id;const old=points.findIndex(p=>p.key===key);if(old>=0)points.splice(old,1);points.push({key,label:r.label,fn:()=>move(id),x:r.x,y:r.y});}
 return points;
}
`;
 page=page.replace('function control(o,pin=false){',code+'\nfunction control(o,pin=false){');
 page=page.replace('共用室內候選，只驗離開時回北平城，不是城主場所。','役所負責日常戶籍，軍令另在城外軍營交接。').replace('共用室內候選，只驗離開回北平城；未開店、不購買，不影響價格與商店流程。','已接正式住宿；攻略只展示人物、室內與回城，不讀寫玩家存檔。');
 return page;
};
