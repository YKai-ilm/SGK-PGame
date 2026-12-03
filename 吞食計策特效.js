'use strict';
// 展示與實戰共用：局部計策原地生成，指定大招從河界蓄勢。
window.SwallowStrategyEffect=(()=>{
 const flameAtlas=new Image();
 flameAtlas.src=new URL('吞食特效素材/練火序列-v1.png',document.currentScript?.src||location.href).href;
 const ready=flameAtlas.decode().catch(()=>{});
 const ultimates=new Set(['火神計','水龍計','激石計']),clamp=x=>Math.max(0,Math.min(1,x));
 const mode=d=>d.visualMode&&d.visualMode!=='auto'?d.visualMode:ultimates.has(d.name)?'ultimate':'normal';
 const duration=d=>mode(d)==='ultimate'?1900:d.name==='練火計'?800:1150;
 // 練火試樣：單一火苗上冒，沿用暗紅外焰、淡黃芯與灰煙。
 function practiceFire(c,p,x,y,s){
  if(flameAtlas.complete&&flameAtlas.naturalWidth){
   const cw=flameAtlas.naturalWidth/4,ch=flameAtlas.naturalHeight/2;
   // 每幀約 100ms；只在幀尾短接，避免整段互溶造成拖影與慢拍感。
   const frame=clamp(p)*8,first=Math.min(7,Math.floor(frame)),mix=first<7?clamp(((frame-first)-.8)/.2):0;
   const size=68*s,left=x-size/2,top=y+27*s-size*.89;
   const draw=(index,opacity)=>{if(opacity<=0)return;c.save();c.globalAlpha*=opacity;c.drawImage(flameAtlas,(index%4)*cw,Math.floor(index/4)*ch,cw,ch,left,top,size,size);c.restore();};
   draw(first,1-mix);if(first<7)draw(first+1,mix);return;
  }

  c.save();c.translate(x,y+27*s);c.scale(s,s*.6);
  const rise=clamp(p/.24),fade=clamp((.88-p)/.24),heat=rise*fade;
  for(let i=0;i<3;i++){
   const t=clamp((p-.12-i*.09)/.8),xx=Math.sin(t*4+i*2.3)*(8+t*13),yy=-15-t*77;
   c.save();c.globalAlpha*=Math.sin(t*Math.PI)*.23;
   const smoke=c.createRadialGradient(xx,yy,0,xx,yy,8+t*13);
   smoke.addColorStop(0,'#646056');smoke.addColorStop(.45,'#77746788');smoke.addColorStop(1,'#77746700');
   c.fillStyle=smoke;c.beginPath();c.ellipse(xx,yy,8+t*13,12+t*17,-.3,0,Math.PI*2);c.fill();c.restore();
  }
  if(heat>0){
   // 外焰與亮芯是同一束火的層次；不分散生成、不週期跳回原點。
   {
    const bx=0,yy=-p*10;
    const h=59*heat*(.96+.04*Math.sin(p*18)),w=15*(.7+.3*heat);
    const bend=Math.sin(p*10)*2.5;
    c.save();c.translate(0,yy);c.globalAlpha*=.92;
    for(let layer=0;layer<3;layer++){
     const k=[1,.68,.3][layer],hh=h*[1,.79,.46][layer],ww=w*k;
     const g=c.createLinearGradient(bx,4,bx,-hh);
     g.addColorStop(0,['#722e24','#b44e28','#e6a34e'][layer]);
     g.addColorStop(.35,['#ac4828','#df8a3c','#f4d38c'][layer]);
     g.addColorStop(.78,['#c57738','#eab769','#fff0bb'][layer]);
     g.addColorStop(1,['#c2925740','#eed29c66','#fff0bb00'][layer]);
     c.fillStyle=g;c.beginPath();c.moveTo(bx-ww,1);
     c.bezierCurveTo(bx-ww*1.25,-hh*.3,bx+bend-ww*.4,-hh*.65,bx+bend,-hh);
     c.bezierCurveTo(bx+bend+ww*.25,-hh*.72,bx+ww*1.25,-hh*.36,bx+ww,0);
     c.bezierCurveTo(bx+ww*.4,5,bx-ww*.5,4,bx-ww,1);c.fill();
    }
    c.restore();
   }
  }
  for(let i=0;i<5;i++){
   const t=clamp((p-.18-i*.075)/.55);if(t<=0||t>=1)continue;
   c.save();c.globalAlpha*=Math.sin(t*Math.PI)*.65;c.strokeStyle='#c99b52';c.lineWidth=.8;
   const xx=Math.sin(i*4.9)*16+Math.sin(t*5+i)*7,yy=-10-t*75;
   c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+1,yy+2.5);c.stroke();c.restore();
  }
  c.restore();
 }
 function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
 function ring(c,x,y,r,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.ellipse(x,y,r,r*.26,0,0,Math.PI*2);c.stroke();}
 function rock(c,x,y,r,spin,wood=false){c.save();c.translate(x,y);c.rotate(spin);if(wood){const g=c.createLinearGradient(-r,0,r,0);g.addColorStop(0,'#37271b');g.addColorStop(.35,'#a18450');g.addColorStop(1,'#4c3520');c.fillStyle=g;c.fillRect(-r*.35,-r*1.4,r*.7,r*2.8);c.strokeStyle='#c1a36b';c.lineWidth=1;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-r*.2+i*r*.18,-r*1.2);c.lineTo(-r*.3+i*r*.2,r*1.25);c.stroke();}}else{const pts=[[-.8,-.55],[-.2,-1],[.65,-.7],[1,.15],[.4,.85],[-.6,.7]];c.fillStyle='#4a4741';c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a*r,b*r):c.moveTo(a*r,b*r));c.closePath();c.fill();const colors=['#b3afa0','#938d7e','#666357','#494a44','#77766a','#a8a494'];for(let i=0;i<6;i++){const a=pts[i],b=pts[(i+1)%6];c.fillStyle=colors[i];c.beginPath();c.moveTo(-r*.12,-r*.16);c.lineTo(a[0]*r,a[1]*r);c.lineTo(b[0]*r,b[1]*r);c.closePath();c.fill();}c.strokeStyle='#d0cbb5';c.lineWidth=.8;c.beginPath();c.moveTo(-r*.8,-r*.55);c.lineTo(-r*.2,-r);c.lineTo(r*.65,-r*.7);c.stroke();}c.restore();}
 function fire(c,p,x,y,s){const heat=Math.sin(Math.PI*clamp(p));glow(c,x,y,55*s*heat,'#dd78255c');
  // 煙先置後方，暖亮芯覆在火舌內。
  for(let i=0;i<8;i++){const t=(p*.9+i*.12)%1,dx=Math.sin(i*7.7+t*3)*19*s;c.globalAlpha*=.88;glow(c,x+dx,y-t*83*s,(10+t*18)*s,'#353d3d62');}
  c.globalAlpha=heat;for(let i=0;i<11;i++){const t=(p*1.7+i*.091)%1,dx=Math.sin(i*4.8)*24*s*(1-t),h=(26+32*Math.sin(i*3.1)**2)*s*(1-t*.4),xx=x+dx,yy=y+20*s-t*35*s,w=(6+7*(1-t))*s;const g=c.createLinearGradient(xx,yy,xx,yy-h);g.addColorStop(0,'#fff4b5');g.addColorStop(.25,'#ffd05c');g.addColorStop(.6,'#ed7427');g.addColorStop(1,'#9b321900');c.fillStyle=g;c.beginPath();c.moveTo(xx-w,yy);c.bezierCurveTo(xx-w*1.5,yy-h*.5,xx+Math.sin(p*15+i)*w,yy-h*.7,xx+w*.3,yy-h);c.bezierCurveTo(xx+w*1.8,yy-h*.3,xx+w,yy-h*.2,xx+w,yy);c.closePath();c.fill();}
  for(let i=0;i<14;i++){const t=(p+i*.073)%1;c.fillStyle=i%2?'#fff0a4':'#efa84b';c.fillRect(x+Math.sin(i*9)*34*s*t,y+10*s-t*90*s,1.5*s,3*s);}}
 function water(c,p,x,y,s){const a=Math.sin(Math.PI*clamp(p));glow(c,x,y,52*s,'#3c7d8d30');for(let k=0;k<3;k++){const t=clamp(p*1.3-k*.12),w=(24+t*36)*s,yy=y+(k*8-12)*s;const g=c.createLinearGradient(x,yy-25*s,x,yy+20*s);g.addColorStop(0,'#c5e9e6');g.addColorStop(.3,'#559ca9');g.addColorStop(.7,'#225f78');g.addColorStop(1,'#153c5540');c.fillStyle=g;c.beginPath();c.moveTo(x-w,yy+15*s);c.bezierCurveTo(x-w*.6,yy-40*s*a,x+w*.25,yy-34*s*a,x+w*.6,yy-4*s);c.bezierCurveTo(x+w*.25,yy-14*s,x+w*.35,yy+3*s,x+w,yy+15*s);c.closePath();c.fill();c.strokeStyle='#e0f2e5';c.lineWidth=2*s;c.beginPath();c.moveTo(x-w*.8,yy+2*s);c.bezierCurveTo(x-w*.4,yy-25*s*a,x+w*.2,yy-26*s*a,x+w*.55,yy-4*s);c.stroke();}for(let i=0;i<18;i++){const t=clamp((p-.25)*1.6),angle=i*2.4,dx=Math.cos(angle)*(20+t*45)*s,dy=-(Math.sin(i*3)**2)*55*s*t+35*s*t*t;c.fillStyle=i%2?'#d6eee8':'#71acb7';c.beginPath();c.ellipse(x+dx,y+dy,1.8*s,3.5*s,-angle,0,Math.PI*2);c.fill();}ring(c,x,y+24*s,(20+p*40)*s,'#a8d6d8',1.4*s);}
 function stone(c,p,x,y,s,wood){for(let i=0;i<4;i++){const t=clamp((p-i*.06)*1.65),dx=Math.sin(i*8)*23*s,impact=t>=.72;ring(c,x+dx,y+22*s,(8+t*9)*s,'#4c493a55',3*s);if(!impact)rock(c,x+dx,y-105*s+125*s*(t/.72)**2,(10+i%2*5)*s,t*2+i,wood);else{const q=(t-.72)/.28;for(let j=0;j<6;j++){const a=j*1.05+i;rock(c,x+dx+Math.cos(a)*q*35*s,y+12*s-Math.sin(a)*q*20*s+q*q*20*s,(3-q)*s,a+q,wood);}glow(c,x+dx,y+15*s,(12+q*24)*s,'#aa987350');}}}
 function aura(c,p,x,y,s,d){const healing=d.category==='恢復',hostile=d.category==='妨害',color=healing?'#a9e6bf':hostile?'#c8b3d8':'#bbdbe3';glow(c,x,y,43*s,color+'55');ring(c,x,y+23*s,(18+p*22)*s,color,2*s);for(let i=0;i<3;i++){c.save();c.translate(x,y);c.rotate(p*(hostile?-2:2)+i*2.1);c.strokeStyle=color;c.lineWidth=(3-i*.6)*s;c.beginPath();c.ellipse(0,0,(22+i*6)*s,(35-i*6)*s,0,0,Math.PI*1.4);c.stroke();c.restore();}if(hostile){for(let i=0;i<7;i++)glow(c,x+Math.sin(i*4+p*5)*30*s,y+Math.cos(i*3+p*5)*30*s,8*s,'#51445b50');}else for(let i=0;i<10;i++){const t=(p+i*.1)%1;c.fillStyle=color;c.beginPath();c.ellipse(x+Math.sin(i*4)*24*s,y+25*s-t*65*s,1.4*s,4*s,0,0,Math.PI*2);c.fill();}}
 const looks={練火計:'擬真火焰序列：燃起、微擺、熄滅',業火計:'三道地火先後竄起',炎熱計:'火環擴散並燃起餘燼',大熱計:'熾熱火球膨脹爆裂',火神計:'中央火冠與雙翼火勢',水途計:'一道低浪捲起水花',水星計:'水珠凝聚成球後爆散',水雷計:'直立水柱伴隨折線雷光',洪水計:'三層連續浪頭淹過目標',水龍計:'有龍首與角鬚的水龍盤旋',落木計:'單根木柱直落',流木計:'橫向滾木逐根碾過',落石計:'多顆小岩塊垂直落下',投石計:'單顆巨石旋轉砸落',激石計:'中央岩陣崩裂、碎石震波',赤心計:'暖色心光脈動',銅仙計:'銅色光珠盤繞上升',銀仙計:'銀色光雨灑落',金仙計:'金環與蓮瓣展開',完復計:'完整光罩收束回身',招魂計:'魂光由地面升起凝成人形',擊柔計:'柔性圓幕卸力',策減計:'六角護幕逐層展開',倍擊計:'雙重交叉鋒芒',解策計:'結界裂解成散光',火減計:'冷色屏障包住熄滅火苗',水減計:'土色堤壩截斷水浪',奇襲計:'三道向前疾風',擊免計:'金屬盾牌合攏',策免計:'星紋法罩閉合',策返計:'鏡面回旋折光',殺毒計:'紫霧消散、淨化光上升',疑心計:'眼狀漩渦左右游移',伏兵計:'兩側槍影交錯伏擊',離間計:'相反方向的雙色旋渦',暗殺計:'暗影閃過後一道短斬',嘲罵計:'尖銳音波震向中心',偽退計:'退去足跡與反向箭影',心亂計:'不規則折線脈衝',縛殺計:'鎖鏈從四面扣住',陷阱計:'地面裂口與尖刺',離反計:'雙色旗幟翻轉',城內計:'城門輪廓崩開',解陣計:'陣位連線破碎散開',退路計:'灰白煙幕掩護退去',血路計:'赤色裂隙撕開煙幕'};
 function line(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 function dragon(c,p,x,y,s){const a=p*4.5,pts=[];for(let i=0;i<55;i++){const t=i/54,r=(12+t*36)*s;pts.push([x+Math.cos(a+t*7)*r,y+Math.sin(a+t*7)*r*.55-t*55*s]);}line(c,pts,'#23556f',12*s);line(c,pts.map(([a,b])=>[a-2*s,b-2*s]),'#6badb9',8*s);line(c,pts.map(([a,b])=>[a-3*s,b-3*s]),'#c7e7de',2*s);const h=pts.at(-1);c.save();c.translate(...h);c.rotate(a+7);c.fillStyle='#478da0';c.beginPath();c.moveTo(-12*s,0);c.lineTo(-5*s,-9*s);c.lineTo(10*s,-6*s);c.lineTo(18*s,0);c.lineTo(8*s,7*s);c.lineTo(-7*s,8*s);c.closePath();c.fill();line(c,[[-6*s,-6*s],[-10*s,-19*s],[-2*s,-12*s]],'#d5dfb9',2*s);line(c,[[6*s,5*s],[17*s,15*s],[25*s,10*s]],'#bce0d5',1.5*s);glow(c,5*s,-3*s,3*s,'#fff6c5');c.restore();ring(c,x,y+22*s,40*s,'#8abfcb');}
 function elemental(c,p,x,y,s,d){const n=d.name;
 if(d.category==='水攻'){
  if(n==='水龍計'){dragon(c,p,x,y,s);return;}
  if(n==='水星計'){const r=(10+Math.sin(Math.PI*p)*24)*s,g=c.createRadialGradient(x-r*.3,y-r*.4,1,x,y,r);g.addColorStop(0,'#f2fff5');g.addColorStop(.25,'#aad7d7');g.addColorStop(.65,'#397b94');g.addColorStop(1,'#15374e22');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6+p*2,rr=(p<.5?60*(1-p):20+(p-.5)*110)*s;glow(c,x+Math.cos(a)*rr,y+Math.sin(a)*rr*.7,4*s,'#abdce6');}return;}
  if(n==='水雷計'){for(let i=0;i<4;i++){const xx=x+(i-1.5)*10*s,g=c.createLinearGradient(xx,y-65*s,xx,y+20*s);g.addColorStop(0,'#bce8ea00');g.addColorStop(.4,'#bce8ea');g.addColorStop(1,'#245976');c.fillStyle=g;c.fillRect(xx,y-65*s,7*s,85*s);}line(c,[[x-9*s,y-70*s],[x+10*s,y-45*s],[x-6*s,y-30*s],[x+14*s,y-10*s],[x-3*s,y+24*s]],'#e1f1cb',2.5*s);ring(c,x,y+25*s,45*p*s,'#b5d9df');return;}
  if(n==='洪水計'){for(let i=0;i<3;i++)water(c,clamp(p*1.1-i*.08),x+(i-1)*16*s,y+(i-1)*14*s,s*.85);return;}water(c,p,x,y,s*.8);return;
 }
 if(d.category==='火攻'){
  if(n==='練火計'){practiceFire(c,p,x,y,s);return;}
  if(n==='大熱計'){const r=(10+Math.sin(Math.PI*p)*35)*s;glow(c,x,y,r*1.4,'#d8661a99');const g=c.createRadialGradient(x-r*.2,y-r*.2,0,x,y,r);g.addColorStop(0,'#fff2b0');g.addColorStop(.35,'#f6bc43');g.addColorStop(.7,'#c35321');g.addColorStop(1,'#752a1100');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();if(p>.5)for(let i=0;i<10;i++){const a=i*.628,rr=(p-.5)*130*s;line(c,[[x+Math.cos(a)*rr,y+Math.sin(a)*rr],[x+Math.cos(a)*(rr+12*s),y+Math.sin(a)*(rr+12*s)]],'#efad4d',2*s);}return;}
  if(n==='業火計'){for(let i=0;i<3;i++)fire(c,clamp(p*1.3-i*.12),x+(i-1)*26*s,y+(i%2)*8*s,s*.7);return;}
  if(n==='炎熱計'){ring(c,x,y+20*s,(12+p*50)*s,'#cd682c',5*s);for(let i=0;i<5;i++){const a=i*1.26;fire(c,p,x+Math.cos(a)*30*s,y+Math.sin(a)*12*s,s*.45);}return;}
  if(n==='火神計'){fire(c,p,x,y,s*1.3);for(const dir of [-1,1]){c.save();c.translate(x,y);c.rotate(dir*.6);fire(c,p,dir*24*s,0,s*.75);c.restore();}ring(c,x,y+28*s,48*s,'#e6b458',3*s);return;}fire(c,p,x,y,s*.8);return;
 }
 if(n==='落木計'){const t=clamp(p*1.5);rock(c,x,y-100*s+120*s*t*t,21*s,0,true);if(p>.6)ring(c,x,y+24*s,(p-.6)*100*s,'#9b895c',3*s);return;}
 if(n==='流木計'){for(let i=0;i<3;i++){const t=(p+i*.2)%1;rock(c,x-50*s+t*100*s,y+(i-1)*17*s,22*s,Math.PI/2,true);}return;}
 if(n==='投石計'){const t=clamp(p*1.5);rock(c,x,y-100*s+115*s*t*t,32*s,p*1.5);if(p>.65)glow(c,x,y+25*s,(p-.65)*150*s,'#baaa7750');return;}
 if(n==='激石計'){for(let i=0;i<6;i++){const a=i*1.047;rock(c,x+Math.cos(a)*(20+p*45)*s,y+Math.sin(a)*(10+p*25)*s-20*s,17*s,p*2+i);}stone(c,p,x,y,s*.8,false);return;}stone(c,p,x,y,s,false);
 }
 function support(c,p,x,y,s,d){const n=d.name,e=d.effect,phase=Math.sin(p*Math.PI),r=30*s;
  if(d.category==='恢復'){
   const palette={赤心計:'#e9b18c',銅仙計:'#bf9b64',銀仙計:'#d8e4e5',金仙計:'#efd183',完復計:'#a6dfc6',招魂計:'#b7d6e3'},color=palette[n]||'#a6dfc6';glow(c,x,y,45*s,color+'66');
   if(n==='赤心計'){c.save();c.translate(x,y);c.scale(s*phase,s*phase);c.fillStyle=color;c.beginPath();c.moveTo(0,18);c.bezierCurveTo(-38,-9,-16,-30,0,-13);c.bezierCurveTo(16,-30,38,-9,0,18);c.fill();c.restore();}
   else if(n==='銅仙計'){for(let i=0;i<6;i++){const a=i*1.047+p*5;glow(c,x+Math.cos(a)*27*s,y+Math.sin(a)*10*s-p*25*s,6*s,color);}ring(c,x,y+23*s,r,color);}
   else if(n==='銀仙計'){for(let i=0;i<14;i++){const yy=y-60*s+((p+i*.07)%1)*100*s;line(c,[[x+Math.sin(i*7)*32*s,yy],[x+Math.sin(i*7)*32*s,yy+12*s]],color,1.5*s);}}
   else if(n==='金仙計'){for(let i=0;i<8;i++){c.save();c.translate(x,y+12*s);c.rotate(i*Math.PI/4+p*.5);c.strokeStyle=color;c.lineWidth=2*s;c.beginPath();c.ellipse(0,-r*.7,r*.3,r,0,0,Math.PI*2);c.stroke();c.restore();}ring(c,x,y+25*s,r*1.5,color);}
   else if(n==='招魂計'){const yy=y+25*s-p*55*s;glow(c,x,yy,18*s,color);c.strokeStyle=color;c.lineWidth=3*s;c.beginPath();c.arc(x,yy-14*s,6*s,0,Math.PI*2);c.moveTo(x,yy-8*s);c.lineTo(x,yy+20*s);c.moveTo(x-11*s,yy+3*s);c.lineTo(x+11*s,yy+3*s);c.stroke();ring(c,x,y+28*s,r*(1-p*.5),color);}
   else{c.strokeStyle=color;c.lineWidth=3*s;c.beginPath();c.ellipse(x,y,r*(1.4-p*.4),r*1.4,0,0,Math.PI*2);c.stroke();for(let i=0;i<5;i++)ring(c,x,y+(i-2)*12*s,r*phase,color,1*s);}return;
  }
  const hostile=d.category==='妨害',color=hostile?'#bda0cc':'#b4d1d6';glow(c,x,y,r*1.6,color+'33');
  if(['guard','ward','immune','spellimmune','reflect','fireguard','waterguard','poisonWard'].includes(e)){
   if(e==='fireguard'){fire(c,p,x,y,s*.45);ring(c,x,y,r*1.3,'#8cb6c9',4*s);}
   else if(e==='waterguard'){water(c,p,x,y,s*.5);for(let i=0;i<5;i++)rock(c,x+(i-2)*13*s,y+20*s,12*s,0);}
   else if(e==='poisonWard'){for(let i=0;i<8;i++)glow(c,x+Math.sin(i*8)*(20+p*35)*s,y+Math.cos(i*8)*(20+p*35)*s,8*s,'#8c759955');line(c,[[x-12*s,y],[x,y+10*s],[x+18*s,y-18*s]],'#c4e8ba',3*s);}
   else if(e==='immune'){c.fillStyle='#6b80878a';c.strokeStyle='#e0d7ad';c.lineWidth=3*s;c.beginPath();c.moveTo(x-r,y-r);c.lineTo(x+r,y-r);c.lineTo(x+r*.8,y+r*.5);c.lineTo(x,y+r*1.4);c.lineTo(x-r*.8,y+r*.5);c.closePath();c.fill();c.stroke();line(c,[[x,y-r],[x,y+r]],'#cbd3c9',2*s);}
   else if(e==='guard'){for(let i=0;i<4;i++)ring(c,x,y+(i-2)*11*s,r*(.6+p*.5),color,2*s);}
   else if(e==='reflect'){c.save();c.translate(x,y);c.rotate(p*3);c.fillStyle='#a3c6d55c';c.fillRect(-r,-r,r*2,r*2);line(c,[[-r,-r],[r,r]],'#f0eee3',3*s);c.restore();}
   else{const count=e==='ward'?6:8;for(let j=0;j<(e==='ward'?1:2);j++){const pts=Array.from({length:count+1},(_,i)=>[x+Math.cos(i*Math.PI*2/count+p+j)*r,y+Math.sin(i*Math.PI*2/count+p+j)*r]);line(c,pts,color,2*s);}}return;
  }
  if(e==='bind'){for(let j=0;j<4;j++)for(let i=0;i<6;i++){c.save();c.translate(x,y);c.rotate(j*Math.PI/2+.4);c.strokeStyle='#9eaaac';c.lineWidth=2*s;c.beginPath();c.ellipse((i-2.5)*10*s,0,7*s,4*s,i%2*.5,0,Math.PI*2);c.stroke();c.restore();}return;}
  if(e==='doubt'){c.strokeStyle=color;c.lineWidth=3*s;c.beginPath();c.ellipse(x,y,r,r*.45,0,0,Math.PI*2);c.stroke();glow(c,x+Math.sin(p*9)*14*s,y,8*s,'#736080');return;}
  if(e==='confuse'){if(n==='離反計'){for(const dir of [-1,1]){line(c,[[x+dir*20*s,y+30*s],[x+dir*20*s,y-30*s]],'#77736b',2*s);c.fillStyle=dir<0?'#937bb0':'#c3966c';c.beginPath();c.moveTo(x+dir*20*s,y-30*s);c.lineTo(x+dir*20*s+Math.cos(p*5)*24*s,y-20*s);c.lineTo(x+dir*20*s,y-8*s);c.fill();}}else for(const dir of [-1,1]){c.strokeStyle=dir<0?'#c29380':'#9d85ba';c.lineWidth=3*s;c.beginPath();c.arc(x+dir*12*s,y,r*.8,p*dir*6,p*dir*6+Math.PI*1.5);c.stroke();}return;}
  if(e==='trap'||e==='city'||e==='breakformation'){if(e==='city'){line(c,[[x-r,y+r],[x-r,y-r],[x+r,y-r],[x+r,y+r]],'#9b977e',5*s);line(c,[[x-10*s,y+r],[x-10*s-p*20*s,y-15*s],[x+10*s,y-15*s],[x+10*s+p*20*s,y+r]],'#b2ab8c',3*s);}else if(e==='breakformation'){for(let i=0;i<5;i++){const a=i*1.26,xx=x+Math.cos(a)*(20+p*30)*s,yy=y+Math.sin(a)*(20+p*30)*s;rock(c,xx,yy,5*s,i);if(p<.6)line(c,[[x,y],[xx,yy]],'#9f8caa',1.5*s);}}else{c.fillStyle='#34352fbb';c.beginPath();c.ellipse(x,y+20*s,r*1.4,r*.5,0,0,Math.PI*2);c.fill();for(let i=0;i<5;i++)line(c,[[x+(i-2)*12*s,y+24*s],[x+(i-2)*12*s+4*s,y-10*s]],'#b0a38b',3*s);}return;}
  if(e==='escape'){for(let i=0;i<10;i++)glow(c,x+Math.sin(i*5)*(20+p*40)*s,y+Math.cos(i*3)*20*s,(12+p*15)*s,n==='血路計'?'#a8696266':'#bfc5be88');if(n==='血路計')line(c,[[x-r,y+r],[x,y],[x+r,y-r]],'#cda398',3*s);return;}
  if(e==='dispel'){for(let i=0;i<10;i++){const a=i*.628;line(c,[[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+p*30*s),y+Math.sin(a)*(r+p*30*s)]],color,2*s);}return;}
  if(e==='boost'||e==='assassinate'||e==='ambush'){const dark=e==='assassinate';if(dark)glow(c,x,y,r*1.8,'#26243599');for(const dir of (dark?[1]:[-1,1]))line(c,[[x-dir*r,y+r],[x+dir*r,y-r]],dark?'#d1caca':'#d4c4a4',(e==='ambush'?2:4)*s);return;}
  if(e==='mind'){line(c,Array.from({length:14},(_,i)=>[x+(i-6.5)*6*s,y+Math.sin(i*7+p*12)*22*s]),'#b19cc3',2*s);return;}
  if(e==='expose'){if(n==='偽退計'){for(let i=0;i<6;i++)ring(c,x+(i-3)*9*s,y+(i%2*8+p*25)*s,3*s,'#9d927c',2*s);}else for(let i=0;i<3;i++){c.strokeStyle='#c0a3bb';c.lineWidth=2*s;c.beginPath();c.arc(x,y,(12+i*12+p*10)*s,-.8,.8);c.stroke();}return;}
  if(e==='haste'){for(let i=0;i<3;i++)line(c,[[x-r,y+(i-1)*15*s],[x+r,y+(i-1)*15*s-8*s],[x+r-8*s,y+(i-1)*15*s-13*s]],'#b5d0c7',2*s);return;}aura(c,p,x,y,s,d);
 }
 function local(c,p,to,d,s){if(p<=0||p>=1)return;c.save();c.globalAlpha=Math.min(1,p*6,(1-p)*5);if(['火攻','水攻','落石'].includes(d.category))elemental(c,p,to.x,to.y,s,d);else support(c,p,to.x,to.y,s,d);c.restore();}
 function render(c,p,targets,d,scene){c.save();const s=Math.max(.6,Math.min(1.2,scene.width/500)),big=mode(d)==='ultimate';if(big){const q=clamp(p/.65),center=scene.center;c.globalAlpha=Math.min(1,p*7,(1-p)*4);ring(c,center.x,center.y,Math.sin(Math.PI*q)*100*s,'#7f8c7655',6*s);local(c,q,center,d,s*1.8);if(p>.46){const t=(p-.46)/.54;for(const target of targets)local(c,t,target,d,s*1.05);}}else for(const target of targets)local(c,p,target,d,s);c.restore();}
 return {mode,duration,render,looks,ready};
})();

