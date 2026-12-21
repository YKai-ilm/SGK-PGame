'use strict';
const {all,towns,earlyTowns}=require('./city-interior-catalog.cjs');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),scope={window:{}};
scope.SharedInteriorScenes=[];vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../共用室內場景資料.js'),'utf8').replaceAll('SharedInteriorScenes.push','window.SharedInteriorScenes.push'),scope);
const bases=scope.window.SharedInteriorScenes;
module.exports=function install(rounds){
 // Earlier route summaries predate the delivered scene pack; reuse it, never redraw.
 for(const[n,key,image]of [[5,'camp','sishui-walkthrough/camp.webp'],[5,'wolf','sishui-walkthrough/slope.webp'],[5,'north','sishui-walkthrough/road.webp'],[5,'pingroad','sishui-walkthrough/road.webp'],[6,'gate','sishui-walkthrough/north.webp'],[6,'ford','sishui-walkthrough/sishui.webp'],[6,'palace','共用室內場景/城主府大堂一-v2-側通道.webp'],[7,'east','shu-scenes/xiapi.webp']])rounds[n].nodes[key][4]=image;
 function facility(r,root,key,label,base){r.nodes[key]=[label,'室內往返預覽；不扣款、不發獎，不代表新增正式供貨。',[[ '返回'+r.nodes[root][0],root]],false,base.image.replace('.png','.webp')];}
 for(const d of earlyTowns){
  const r=rounds[d.chapter],root=d.cityId==='beiping'?'beiping':d.guidePlace,node=r.nodes[root];
  node[3]=false;node[4]=d.guideImage;node[5]??=[];
  for(const[label,x,y,target]of d.points){const key=root+'-'+target;
   if(target==='民居')r.nodes[key]=[d.name+'民居',d.localLine,[['回城內',root]],false,'shu-scenes/許昌市坊民居-v1.webp'];
   else facility(r,root,key,d.name+'・'+label,bases.find(b=>b.id===target));
   node[2].push([label,key]);node[5].push([label,key,x,y]);
  }
  const editor=root+'-編輯所';facility(r,root,editor,d.name+'・編籍室',bases.find(b=>b.id==='編輯所'));r.nodes[root+'-役所'][2].push(['編籍室',editor]);
  if(d.cityId==='xiaopei')node[5].push(['入小沛館舍','inn',51,24]);
 }
 for(const [n,id,front,inner,office]of [[14,'jiameng-inner','jiameng','jiamengInner','jiamengOffice'],[16,'yangping-inner','yangping','yangpingInner','yangpingOffice']]){
  const r=rounds[n],d=all.find(x=>x.id===id);r.nodes[front][2].push(['進入'+d.name,inner,'win']);
  r.nodes[inner]=[d.name,'永久關城：守備署、兵舍、糧庫、軍械所與馬廄。',[['守備署',office],['返回關外',front]],false,'shu-scenes/'+d.image];
  r.nodes[office]=[d.name.replace('關內','守備署'),'戰後交接在署內完成；關外查問與戰鬥維持原地。',[['回關內',inner]],false,'共用室內場景/役所-v1.webp'];
  r.nodes[inner][5]=[['守備署',office,...d.points[0].slice(1,3)],['返回關外',front,50,93]];
  for(const act of r.actions)if(act[0]===front&&(['cross','passDone','closedYP'].includes(act[1])))act[0]=office;
  r.loc+=' 勝後可進'+d.name+'，最後交接改在守備署。';
 }
 const r=rounds[8];r.nodes.xuchang[2].push(['往市坊','xuchangWard']);
 r.nodes.xuchangWard=['許昌市坊','日常役所與主線官署分開；驛站與城外驛舍分開。',[['回內城','xuchang'],['民居','xuchangHome']],false,'shu-scenes/許昌市坊-v1.webp'];
 r.nodes.xuchangHome=['許昌市坊民居','居民以織布維生；在家中問日常消息，不重辦青梅庭軍務。',[['回市坊','xuchangWard']],false,'shu-scenes/許昌市坊民居-v1.webp'];
 for(const id of ['役所','驛站','客棧','編輯所']){const key='xuchangWard'+id;r.nodes.xuchangWard[2].push([id,key]);facility(r,'xuchangWard',key,'許昌・'+id,bases.find(b=>b.id===id));}
 for(const id of ['武器店','防具店','道具店']){const key='xuchang'+id;r.nodes.xuchang[2].push([id,key]);facility(r,'xuchang',key,'許昌・'+id,bases.find(b=>b.id===id));}
 r.nodes.xuduRoad[5]=[['由城門進許昌','xuchang',59,25],['沿驛路回下邳','xiapiOutside',50,89]];
 r.nodes.xuchang[5]=[['去官署門前','office',32,29],['往市坊','xuchangWard',67,20],['武器店','xuchang武器店',83,30],['防具店','xuchang防具店',92,38],['道具店','xuchang道具店',85,66],['回許都驛路','xuduRoad',50,91]];
 r.nodes.xuchangWard[5]=[['役所','xuchangWard役所',32,28],['驛站','xuchangWard驛站',69,37],['客棧','xuchangWard客棧',26,54],['編輯所','xuchangWard編輯所',11,66],['民居','xuchangHome',66,69],['回內城','xuchang',50,91]];
 const sources={'gucheng-town':['guInner',null],'runan-town':['runan',null],'xinye-town':['xinye',null],'chaisang-town':['chaisang',null],'jiangling-town':['jiangling','roll'],'changsha-town':['changsha',['huangAgree','weiAgree']],'guiyang-town':['guiyang',null],'fucheng-town':['fucheng',null],'luocheng-town':['luochengHQ','closedHQ'],'bajun-town':['baCamp','reportYan'],'chengdu-town':['chengduOuter','closedCD'],'hanzhong-town':['hanshui','closeHS'],'langzhong-town':['langzhong',null],'maicheng-town':['maicheng','endMC'],'baidi-town':['baidi',null],'wudu-town':['20-4','doneW'],'yinping-town':['20-4','doneW']};
 for(const d of towns){const r=rounds[d.chapter],[front,flag]=sources[d.id],inner='city-'+d.id;r.nodes[front][2].push(['往'+d.name,inner,flag]);r.nodes[inner]=[d.name,'城內設施與原主線場所分開；此處為獨立路線模擬，不交易、不寫存檔。',[],false,'shu-scenes/'+d.image,[]];
  for(const [label,x,y,target]of d.points){let key=inner+'-'+target;
   if(target==='@front'||target==='城主府一'&&d.officeReturnsFront)key=front;
   else if(target==='民居')r.nodes[key]=[d.name+'民居',d.localLine,[['回城內',inner]],false,'shu-scenes/許昌市坊民居-v1.webp'];
   else facility(r,inner,key,d.name+'・'+label,bases.find(b=>b.id===target));
   r.nodes[inner][2].push([label,key]);r.nodes[inner][5].push([label,key,x,y]);
  }
  const civic=inner+'-役所',edit=inner+'-編輯所';facility(r,inner,edit,d.name+'・編籍室',bases.find(b=>b.id==='編輯所'));r.nodes[civic][2].push(['編籍室',edit]);
  const flags=new Set(r.actions.map(a=>a[1]));for(const key of Array.isArray(flag)?flag:flag?[flag]:[])if(!flags.has(key))throw Error(d.name+' unknown city gate '+key);
 }
};
