'use strict';
// Original RGBA paintings remain archived. Runtime uses small feathered cell caches.
window.SwallowMartialMaterial=(()=>{
 const base=new URL('.',document.currentScript.src),files=['武技文策材質-v1.png','武技軍陣材質-v1.png','武技幻影材質-v1.png','武技謀攻序列-v2.png','曹操金邊軍旗材質-v1.png','防護序列-v1.png'];
 const cells=new Map();let pending,skull,skullLoading;
 function prepareSkull(){return skullLoading??=new Promise(resolve=>{const im=new Image();im.onload=()=>{skull=document.createElement('canvas');skull.width=skull.height=256;skull.getContext('2d').drawImage(im,0,0,256,256);resolve(true);};im.onerror=()=>resolve(false);im.src=new URL('吞食特效素材/追魂骷髏-v1.png',base).href;});}
 const mapping={'imperial-banner':[4,0],book:[0,0],scroll:[0,1],mirror:[0,2],map:[0,3],chess:[0,4],seal:[0,5],medicine:[0,6],poison:[0,7],'talisman-water':[0,8],grain:[0,9],coins:[0,10],oath:[0,11],banner:[1,0],drum:[1,1],gate:[1,2],wall:[1,3],barricade:[1,4],shield:[1,5],'shield-line':[1,6],cloak:[1,7],sail:[1,8],skiff:[1,9],coffin:[1,10],mountain:[1,11],tiger:[2,0],eagle:[2,1],phoenix:[2,2],bird:[2,3],serpent:[2,4],'white-horse':[2,5],rider:[2,6],ambush:[2,7],phantom:[2,8],slash:[2,9],thrust:[2,10],arrow:[2,11]};
 // All prop families are sized against the actual card, not the atlas cell.
 const objectRatios={'imperial-banner':.95,book:.8,scroll:.88,mirror:.8,map:.85,chess:.72,seal:.8,medicine:.72,poison:.72,'talisman-water':.78,grain:.68,coins:.68,oath:.8,banner:.9,drum:.85,gate:.9,wall:.9,barricade:.9,shield:.8,'shield-line':.9,cloak:.85,sail:.9,skiff:.9,coffin:.8,mountain:.95,tiger:.95,eagle:.95,phoenix:.95,bird:.85,serpent:.9,'white-horse':.85,rider:.85,ambush:.9,phantom:.9,slash:1,thrust:.95,arrow:.85};
 const objectSize=(key,width=44)=>Math.min(64,Math.max(12,width*(objectRatios[key]??.85)));
 const clamp=x=>Math.max(0,Math.min(1,x));
 // 跨預覽頁只傳像素資料：舊 iframe 銷毀後，Canvas 背板會清空，不能直接沿用。
 async function prepare(reuse){await prepareSkull();if(Object.prototype.toString.call(reuse)==='[object Map]'&&reuse.size===91){for(const [key,value]of reuse){const cv=document.createElement('canvas');cv.width=value.width;cv.height=value.height;const c=cv.getContext('2d',{willReadFrequently:true}),pixels=c.createImageData(value.width,value.height);pixels.data.set(value.pixels);c.putImageData(pixels,0,0);cells.set(key,cv);if(cells.size%4===0)await new Promise(resolve=>setTimeout(resolve,0));}return true;}if(cells.size===91)return true;if(pending)return pending;pending=Promise.all(files.map(async(file,sheet)=>{const im=new Image();im.src=new URL('吞食特效素材/'+file,base).href;await im.decode();const columns=sheet===4?1:sheet===3||sheet===5?6:4,rows=sheet===4?1:sheet===5?5:sheet===3?4:3,cw=im.width/columns,ch=im.height/rows;for(let i=0;i<columns*rows;i++){const cv=document.createElement('canvas');cv.width=cv.height=160;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,(i%columns)*cw,Math.floor(i/columns)*ch,cw,ch,0,0,160,160);const pixels=c.getImageData(0,0,160,160);for(let y=0;y<160;y++)for(let x=0;x<160;x++){const j=(y*160+x)*4+3,edge=Math.min(x,y,159-x,159-y),fade=clamp(edge/(sheet>=2?25:12));pixels.data[j]*=fade*fade*(3-2*fade);}c.putImageData(pixels,0,0);cells.set(sheet+':'+i,cv);if(i%4===3)await new Promise(resolve=>setTimeout(resolve,0));}})).then(()=>true).catch(e=>{pending=null;console.warn('武技材質載入未完成',e);return false;});return pending;}
 function sprite(c,key,x,y,size,angle=0,alpha=1,phase=null){const loc=mapping[key],im=key==='soul-skull'?skull:loc&&cells.get(loc.join(':'));if(!im)return false;c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;
 if(phase!==null&&['imperial-banner','banner','cloak','talisman-water','phoenix','eagle','bird','serpent','tiger'].includes(key)){
  // Fine scanline displacement makes cloth/feathers/smoke move within their silhouette.
  for(let row=0;row<160;row+=4){const v=row/160,cloth=['imperial-banner','banner','cloak','talisman-water'].includes(key),wave=Math.sin(v*7-phase*(cloth?10:15))*(cloth?1.2:1.8)*Math.sin(v*Math.PI);c.drawImage(im,0,row,160,4,-size/2+wave,-size/2+v*size,size,size*4/160+.15);}
 }else c.drawImage(im,-size/2,-size/2,size,size);c.restore();return true;}
 function render(c,q,t,theme,stage=0){if(theme==='cleanse'){cleanse(c,q,t);return true;}const key=theme==='sword-book'?'book':theme;if(!mapping[key]||!cells.has(mapping[key].join(':')))return false;if(q<=0||q>=1)return true;
 const h=(t.height||50)/2,w=t.width||44,appear=clamp(q*5),fade=Math.min(appear,clamp((1-q)*4)),spectral=mapping[key][0]===2;
 c.save();c.translate(t.x,t.y);c.globalAlpha*=fade;
 const top=['book','scroll','mirror','map','chess','seal','medicine','poison','talisman-water','grain','coins','imperial-banner','banner','drum','cloak','oath','shield','shield-line','gate','wall','barricade'].includes(key);
 let size=objectSize(key,w);
 let y=top?-h-size*.25:0,x=0,angle=0;
 if(['gate','wall','barricade','shield-line'].includes(key))y+=(1-appear)*18;
 if(key==='seal')y-=Math.max(0,1-q/.35)*24;
 if(['sail','skiff'].includes(key)){x=(q-.5)*28;angle=Math.sin(q*9)*.035;}
 if(['imperial-banner','banner','cloak','talisman-water'].includes(key))angle=Math.sin(q*9)*.06;
 if(['tiger','eagle','phoenix','bird','serpent'].includes(key)){size*=.8+.3*appear;x=Math.sin(q*5+stage)*4;y+=(.5-q)*20;angle=key==='bird'?(stage-1)*.15:Math.sin(q*8)*.035;}
 if(key==='drum')size*=1+Math.sin(q*20)*.035;
 if(key==='white-horse'){x=stage%2?7:-7;y=-h+4-q*8;}
 if(key==='phantom'||key==='ambush'){x=Math.sin(q*5)*8;y-=q*12;}
 c.translate(x,y);c.rotate(angle);
 // Rollers open outward; books turn open. Each retains its own silhouette and motion.
 if(key==='scroll'||key==='book'){c.scale(Math.max(.08,appear),1);}
 // Low-alpha afterimages use the original textured material, never flat icon outlines.
 if(spectral){sprite(c,key,-3,5+q*6,size*1.08,-.025,.13);}
 sprite(c,key,0,0,size,0,1,q);
 if(q>.65){const k=(q-.65)/.35;c.save();c.globalAlpha*=.24*(1-k);sprite(c,key,Math.sin(stage+q*11)*5,-k*12,size*(1+k*.12));c.restore();}
 c.restore();return true;
 }
 // Each theme selects both a substance and a distinct local motion. Impact frame 2
 // starts exactly at .35, matching resolved HP updates; it never adds another hit.
 function arcaneProfile(theme,style='arcane'){
  if(['drain','phantom','poison','bind'].includes(theme))return {row:3,motion:theme};
  if(['mirror','rift','peel','shatter','eagle'].includes(theme))return {row:2,motion:theme};
  if(['scroll','book','sword-book','chess','talisman-water'].includes(theme))return {row:0,motion:theme};
  if(['map','ambush','mountain','seal','wind','pressure','pulse','skiff','sail','phoenix'].includes(theme))return {row:1,motion:theme};
  return {row:style==='wardbreak'?2:0,motion:style==='wardbreak'?'rift':'book'};
 }
 function arcane(c,q,t,theme,style='arcane'){
  if(q<=0||q>=1)return;const {row,motion}=arcaneProfile(theme,style),phase=q<.35?q/.35*2:2+(q-.35)/.65*4,frame=Math.min(5,Math.floor(phase)),im=cells.get('3:'+(row*6+frame));if(!im)return;
  const k=clamp((q-.35)/.65),size=Math.max(58,Math.min(82,(t.width||44)*1.6)),fade=Math.min(1,q*10,(1-q)*7);
  c.save();c.translate(t.x,t.y+3);c.globalAlpha*=fade;
  const paint=(x,y,sx=1,sy=1,rotation=0,alpha=1)=>{c.save();c.translate(x,y);c.rotate(rotation);c.scale(sx,sy);c.globalAlpha*=alpha;const fraction=phase-Math.floor(phase),mix=frame<5?fraction:0,next=cells.get('3:'+(row*6+Math.min(5,frame+1)));c.globalAlpha*=1-mix;c.drawImage(im,-size/2,-size/2,size,size);if(mix&&next){c.globalAlpha=c.globalAlpha/(1-mix)*mix;c.drawImage(next,-size/2,-size/2,size,size);}c.restore();};
  if(motion==='chess'){for(const sign of [-1,1])paint(sign*(12-k*8),0,.65,.85,sign*.35,.8);}
  else if(motion==='map'||motion==='ambush'){for(const sign of [-1,1])paint(sign*(16-k*10),8,.8,.65,-sign*.75,.8);}
  else if(motion==='mirror'||motion==='peel'){paint(-k*8,-k*6,.85,1,-k*.2);paint(k*8,-k*4,.7,.85,k*.2,.35);}
  else if(motion==='phantom'){for(const sign of [-1,1])paint(sign*(15-q*20),sign*5,.75,1,sign*.25,.8);}
  else if(motion==='poison'){paint(0,-k*13,1,1.1,.1,.85);}
  else if(motion==='bind'){paint(0,0,.8,1.1,q*.7);}
  else if(motion==='wind'||motion==='skiff'||motion==='sail'){paint((q-.5)*15,8,1.1,.6,Math.PI/2);}
  else if(motion==='pulse'){paint(0,0,.65+k*.5,.65+k*.5);}
  else if(motion==='shatter'){paint(0,0,1+k*.12,1+k*.12,-.2);}
  else if(motion==='seal'){paint(0,Math.min(0,(q-.35)*24),.85,1.2);}
  else paint(0,0,1,1,motion==='rift'?-.2:0);
  c.restore();
 }
 function stagger(c,q,t){
  if(q<=0||q>=1)return;const width=t.width||38,height=t.height||50;
  c.save();c.translate(t.x,t.y-height/2-2);c.scale(width/76,.3);
  arcane(c,q,{x:Math.sin(q*19)*(1-q)*2,y:0,width:44},'phantom');
  if(q<.55){c.globalAlpha*=.4;arcane(c,q/.55,{x:0,y:5,width:44},'pressure');}
  c.restore();
 }
 function physical(c,q,t,kind='slash',angle=0,weight=1,critical=false){
  if(q<0||q>=1)return;c.save();c.translate(t.x,t.y);c.globalAlpha*=Math.pow(1-q,.65);c.scale(weight,weight);
  // Dust stays at the impact point while steel vapour follows the actual blade/shaft.
  c.save();c.scale(.85,.65);arcane(c,.35+q*.65,{x:0,y:10,width:42},'pressure');c.restore();
  c.rotate(angle);const isThrust=kind==='pierce',isArrow=kind==='arrow';
  if(isThrust){c.save();c.scale(.65,1.12);sprite(c,'thrust',0,-5-q*12,86,0,1);sprite(c,'thrust',-5,7-q*9,72,0,.2);sprite(c,'thrust',5,9-q*9,66,0,.14);c.restore();}
  else if(isArrow){c.save();c.scale(.35,.55);sprite(c,'thrust',0,-3,65,0,.8);c.restore();}
  else sprite(c,'slash',0,0,72+q*8,0,.95);
  if(critical){sprite(c,'slash',0,0,83,-.65,.8);sprite(c,'slash',0,0,76,.6,.5);}
  c.restore();
 }
 function protection(c,q,t,kind='shield'){
  if(q<=0||q>=1)return;const row=kind==='blocks'?2:kind==='guard'?0:kind==='defenseUp'?1:3,phase=q*6,frame=Math.min(5,Math.floor(phase)),mix=frame<5?clamp((phase-frame-.4)/.6):0,w=(t.width||44)+10,h=(t.height||50)+12;
  c.save();c.translate(t.x,t.y);c.globalAlpha*=Math.min(1,q*8,(1-q)*6);
  const paint=()=>{for(const [index,a]of [[frame,1-mix],[Math.min(5,frame+1),mix]]){const im=cells.get('5:'+(row*6+index));if(!im||a<=0)continue;c.save();c.globalAlpha*=a;c.drawImage(im,-w/2,-h/2,w,h);c.restore();}};
  // A faint inner film keeps name/HP readable; most texture sits around the card.
  c.save();c.globalAlpha*=.3;paint();c.restore();c.beginPath();c.roundRect(-w/2,-h/2,w,h,7);c.roundRect(-w/2+7,-h/2+7,w-14,h-14,4);c.clip('evenodd');paint();c.restore();
 }
 function cleanse(c,q,t){if(q<=0||q>=1)return;const size=Math.max(54,Math.min(80,(t.width||44)*1.5)),h=(t.height||50)/2;
  c.save();c.translate(t.x,t.y);const dark=clamp(q/.64),light=clamp((q-.25)/.75);
  // Unbind the dark vapour into separate sides, then sweep pale jade wisps upward.
  if(q<.64){const frame=Math.min(5,2+Math.floor(dark*4)),im=cells.get('3:'+(18+frame));if(im)for(const sign of [-1,1]){c.save();c.translate(sign*dark*15,-dark*6);c.rotate(sign*dark*.4);c.globalAlpha*=(1-dark)*.8;c.drawImage(im,-size/2,-size/2,size,size);c.restore();}}
  if(light>0){const frame=Math.min(5,3+Math.floor(light*3)),im=cells.get('3:'+(12+frame));if(im){c.save();c.translate(0,h-light*(2*h+8));c.scale(1.05,.5);c.globalAlpha*=Math.sin(light*Math.PI)*.8;c.drawImage(im,-size/2,-size/2,size,size);c.restore();}}
  c.restore();
 }
 return {prepare,objectSize,objectRatios,snapshot:()=>new Map([...cells].map(([key,cv])=>[key,{width:cv.width,height:cv.height,pixels:cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data}])),render,sprite,arcane,arcaneProfile,physical,cleanse,protection,stagger,keys:Object.keys(mapping),get ready(){return cells.size===91;}};
})();
