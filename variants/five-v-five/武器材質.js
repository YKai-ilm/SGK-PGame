'use strict';
// 吞食專用材質；保持原有握持座標與動作時鐘，走防仍使用原圖形。
window.SwallowWeaponMaterial=(()=>{let image=null,loading=null;const source='吞食特效素材/刀槍弓材質-v1.png';
function prepare(){return loading??=new Promise(resolve=>{const img=new Image();img.onload=()=>{image=img;resolve(true);};img.onerror=()=>resolve(false);img.src=source;});}
function draw(c,w,x,y,p,angle,size){if(!image||!['關羽','趙雲','黃忠'].includes(w.type))return false;c.save();c.translate(x,y);c.rotate(angle);const scale=size*(window.BoardObjectScale||.65)*.85*.7*2;c.scale(scale,scale);c.globalAlpha*=Math.min(1,(1-p)*5);
if(w.type==='黃忠'){// The unstrung raster body and live string share the same two attachment points.
c.drawImage(image,1120,95,260,840,.268,-.395,.25,.79);const bend=.12+.2*Math.sin(Math.min(p/.4,1)*Math.PI);c.strokeStyle='#eadbb8';c.lineWidth=.012;c.beginPath();c.moveTo(.285,-.38);c.lineTo(.28-bend,0);c.lineTo(.285,.38);c.stroke();if(p<.42){c.strokeStyle='#bbaa7d';c.lineWidth=.014;c.beginPath();c.moveTo(.05,0);c.lineTo(.72,0);c.moveTo(.65,-.035);c.lineTo(.72,0);c.lineTo(.65,.035);c.stroke();}}
else{if(w.type==='關羽'){c.translate(.1,.16);c.rotate(-1.05+p*1.95);c.translate(-.72,0);c.rotate(Math.PI/2);c.drawImage(image,225,16,145,986,-.16,-2.38,.56,2.38);}else{c.translate(.12+Math.sin(p*Math.PI)*.58,.15);c.translate(-.45,0);c.rotate(Math.PI/2);c.drawImage(image,733,16,78,986,-.075,-1.95,.155,1.95);}}
c.restore();return true;}
return {prepare,draw,get ready(){return !!image;}};})();
