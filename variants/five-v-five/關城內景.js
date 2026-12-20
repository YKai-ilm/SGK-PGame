'use strict';
// Shared permanent pass architecture; each story owns its access and completion rules.
window.PassInteriorScenes=(()=>{
 const layouts={
  sishui:{name:'汜水關',image:'汜水關關內-v1.webp',office:[74,23],barracks:[24,35],grain:[77,44],armory:[25,67],stable:[78,73]},
  hulao:{name:'虎牢關',image:'虎牢關關內-v1.webp',office:[29,24],barracks:[24,43],grain:[78,48],armory:[74,60],stable:[19,69]},
  jiameng:{name:'葭萌關',image:'葭萌關關內-v1.webp',office:[26,28],barracks:[23,43],grain:[78,36],armory:[78,55],stable:[78,79]},
  yangping:{name:'陽平關',image:'陽平關關內-v1.webp',office:[77,24],barracks:[22,49],grain:[72,45],armory:[23,70],stable:[75,70]}
 };
 function render(id,name,api,{front,officer,onOfficer}){
  const d=layouts[id],inner=d.name+'關內',office=d.name+'守備署';
  if(name===office)return {image:'共用室內場景/役所-v1.webp',points:[
   [officer,50,29,onOfficer],['回關內',50,91,()=>api.go(inner)]
  ]};
  if(name!==inner)return null;
  const inspect=(label,xy,text)=>[label,...xy,()=>api.talk([['旁白',text]])];
  return {image:d.image,points:[
   ['守備署',...d.office,()=>api.go(office)],
   inspect('兵舍',d.barracks,'固定兵舍依城牆而建，值守與換班都在這裡安排。'),
   inspect('糧庫',d.grain,'糧袋收入墊高的庫房，出入另有軍冊核對。'),
   inspect('軍械所',d.armory,'此處修整守關兵器，不是對外販售的商店。'),
   inspect('馬廄',d.stable,'關內馬匹在有屋頂的馬廄休養，軍馬調度由守備署核辦。'),
   ['返回關外',50,93,()=>api.go(front)]
  ]};
 }
 return {layouts,render};
})();
