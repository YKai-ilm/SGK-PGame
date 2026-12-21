'use strict';
window.CityInteriorUI=(()=>{
 let api;
 const data=window.CityInteriorData||[],wrapped=new Set(),originalScenes=new Map();
 const available=d=>window.SWALLOW_CAMPAIGN===true&&!!window[d.owner]?.ownsScene(d.front)&&(!d.afterComplete||window[d.owner]?.completed()===true);
 const definition=name=>data.find(d=>name===d.name||name.startsWith(d.name+'・')||Object.hasOwn(d.aliases||{},name));
 const ownsScene=name=>{const d=definition(name);return !!d&&available(d);};
 const move=name=>()=>api.go(name);
 function scene(name){
  const d=definition(name);if(!d||!available(d))return null;
  if(name===d.name){const added=d.points.map(([label,x,y,target])=>[label,x,y,()=>{
   if(target==='@front'){api.go(d.front);return;}
   if(target==='城主府一'&&d.officeReturnsFront){api.go(d.front);return;}
   api.go(Object.keys(d.aliases||{}).find(n=>d.aliases[n]===target)||d.name+'・'+target);
  }]);const base=d.existing?originalScenes.get(d.owner)?.(name):null;
  return {image:base?.image||d.image,points:[...(base?.points||[]).filter(p=>!added.some(a=>a[0]===p[0])).map(p=>d.positions?.[p[0]]?[p[0],...d.positions[p[0]],p[3]]:p),...added]};}
  const alias=d.aliases?.[name],id=alias||name.slice(d.name.length+1);
  if(id==='民居')return {image:'許昌市坊民居-v1.webp',points:[['居民',29,34,()=>api.talk([['居民',d.localLine]])],['回城內',50,91,move(d.name)]]};
  const base=window.SharedInteriorScenes.find(b=>b.id===id);if(!base)return null;
  if(id==='縣衙')return {image:base.image,points:[['回城內',base.exitX,base.exitY,move(d.name)]]};
  let npc=id==='城主府一'?'府吏':base.npc||'書吏';
  const talk=()=>{
   if(['武器店','防具店','道具店'].includes(id)){api.shopTalk(id,d.cityId,npc,'城中只售當期尋常裝備與行旅補給，請看貨架。');return;}
   if(['客棧','編輯所'].includes(id)){api.service(id,d.cityId);return;}
   if(id==='驛站'){api.menu(d.name.replace('城內','')+'驛丞',d.existing?'行旅請循城門原路往返；此處只提供路況，不代辦軍令，也不另開捷徑。':'可循原路回到'+d.front+'。此處為城內驛站，軍情仍在原場所辦理。',[[d.existing?'回城內':'循原路出城',move(d.front)],['留下',()=>{}]]);return;}
   if(id==='役所'){api.menu('書吏','戶籍、居住與編籍在此受理；軍令仍向主官查問。',[['編籍室',move(d.name+'・編輯所')],['問城中近況',()=>api.talk([['書吏',d.localLine]])],['留下',()=>{}]]);return;}
   api.talk([['書吏','此處管理城務。原來的軍情交接仍請到'+d.front+'。城中戶籍與安置仍由役所分別照料。']]);
  };
  return {image:base.image,points:[[npc,base.npcX,base.npcY,talk],[alias?'離開':'回城內',base.exitX,base.exitY,move(d.name)]]};
 }
 function decorate(name,result){if(!result)return result;for(const d of data)if(!d.existing&&name===d.front&&available(d))result.points.push(['往'+d.name,...d.entry,move(d.name)]);return result;}
 function install(c){api=c;for(const d of data){const owner=window[d.owner];if(!owner||wrapped.has(owner))continue;const previous=owner.scene;originalScenes.set(d.owner,previous);owner.scene=name=>scene(name)||decorate(name,previous(name));wrapped.add(owner);}}
 function retail(city){const d=data.find(d=>d.cityId===city||d.name===city||d.name.replace('城內','')===city);return d?{tier:d.followSupply&&window.TownItemShop?.supplyState().chapter<7?2:3,weapons:d.weapons,goods:[{id:'redHeartPill',name:'赤心丹',price:30}],horse:d.horse}:null;}
 return {install,ownsScene,scene,available,retail,data};
})();
