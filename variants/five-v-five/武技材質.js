'use strict';
// Original RGBA paintings remain archived. Runtime uses small feathered cell caches.
window.SwallowMartialMaterial=(()=>{
 const base=new URL('.',document.currentScript.src),files=['武技文策材質-v1.png','武技軍陣材質-v1.png','武技幻影材質-v1.png'];
 const cells=new Map();let pending;
 const mapping={book:[0,0],scroll:[0,1],mirror:[0,2],map:[0,3],chess:[0,4],seal:[0,5],medicine:[0,6],poison:[0,7],'talisman-water':[0,8],grain:[0,9],coins:[0,10],oath:[0,11],banner:[1,0],drum:[1,1],gate:[1,2],wall:[1,3],barricade:[1,4],shield:[1,5],'shield-line':[1,6],cloak:[1,7],sail:[1,8],skiff:[1,9],coffin:[1,10],mountain:[1,11],tiger:[2,0],eagle:[2,1],phoenix:[2,2],bird:[2,3],serpent:[2,4],'white-horse':[2,5],rider:[2,6],ambush:[2,7],phantom:[2,8],slash:[2,9],thrust:[2,10],arrow:[2,11]};
 const clamp=x=>Math.max(0,Math.min(1,x));
 async function prepare(){if(pending)return pending;pending=Promise.all(files.map(async(file,sheet)=>{const im=new Image();im.src=new URL('吞食特效素材/'+file,base).href;await im.decode();const cw=im.width/4,ch=im.height/3;for(let i=0;i<12;i++){const cv=document.createElement('canvas');cv.width=cv.height=192;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(im,(i%4)*cw,Math.floor(i/4)*ch,cw,ch,0,0,192,192);const pixels=c.getImageData(0,0,192,192);for(let y=0;y<192;y++)for(let x=0;x<192;x++){const j=(y*192+x)*4+3,edge=Math.min(x,y,191-x,191-y),fade=clamp(edge/(sheet===2?25:12));pixels.data[j]*=fade*fade*(3-2*fade);}c.putImageData(pixels,0,0);cells.set(sheet+':'+i,cv);}})).then(()=>true).catch(e=>{pending=null;console.warn('武技材質載入未完成',e);return false;});return pending;}
 function sprite(c,key,x,y,size,angle=0,alpha=1,phase=null){const loc=mapping[key],im=loc&&cells.get(loc.join(':'));if(!im)return false;c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;
 if(phase!==null&&['banner','cloak','talisman-water','phoenix','eagle','bird','serpent','tiger'].includes(key)){
  // Fine scanline displacement makes cloth/feathers/smoke move within their silhouette.
  for(let row=0;row<192;row+=4){const v=row/192,cloth=['banner','cloak','talisman-water'].includes(key),wave=Math.sin(v*7-phase*(cloth?10:15))*(cloth?1.2:1.8)*Math.sin(v*Math.PI);c.drawImage(im,0,row,192,4,-size/2+wave,-size/2+v*size,size,size*4/192+.15);}
 }else c.drawImage(im,-size/2,-size/2,size,size);c.restore();return true;}
 function render(c,q,t,theme,stage=0){const key=theme==='sword-book'?'book':theme;if(!mapping[key]||!cells.has(mapping[key].join(':')))return false;if(q<=0||q>=1)return true;
 const h=(t.height||50)/2,w=t.width||44,appear=clamp(q*5),fade=Math.min(appear,clamp((1-q)*4)),spectral=mapping[key][0]===2;
 c.save();c.translate(t.x,t.y);c.globalAlpha*=fade;
 const top=['book','scroll','mirror','map','chess','seal','medicine','poison','talisman-water','grain','coins','banner','drum','cloak','oath','shield','shield-line','gate','wall','barricade'].includes(key);
 let y=top?-h+2:0,x=0,angle=0,size=Math.max(58,Math.min(86,w*1.55));
 if(key==='mirror')y-=12;
 if(['gate','wall','barricade','shield-line'].includes(key)){size*=1.13;y+=(1-appear)*18;}
 if(key==='seal')y-=Math.max(0,1-q/.35)*24;
 if(['sail','skiff'].includes(key)){x=(q-.5)*28;angle=Math.sin(q*9)*.035;}
 if(['banner','cloak','talisman-water'].includes(key))angle=Math.sin(q*9)*.06;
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
 return {prepare,render,sprite,keys:Object.keys(mapping),get ready(){return cells.size===36;}};
})();
