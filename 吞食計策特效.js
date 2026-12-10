'use strict';
// 展示與實戰共用擬真序列；原始素材與生成提示保存在「吞食特效素材」。
window.SwallowStrategyEffect=(()=>{
 const base=document.currentScript?.src||location.href,clamp=v=>Math.max(0,Math.min(1,v));
 const ultimates=new Set(['火神計','水龍計','激石計']),index=new Map(),cache=new Map(),looks={};
 const flame={id:'練火',file:'吞食特效素材/練火序列-v1.png',columns:4,rows:2};
 index.set('練火計',{atlas:flame,row:0,frames:8,wholeAtlas:true});
 looks.練火計='擬真短焰：燃起、微擺、熄滅';
 for(const atlas of window.SwallowVfxAtlases||[])for(const spell of atlas.spells){index.set(spell.name,{...spell,atlas,frames:6});looks[spell.name]=spell.description;}
 // 重生沿用招魂的復甦材質，另疊恢復光點。
 if(index.has('招魂計')){index.set('重生計',{...index.get('招魂計')});looks.重生計='復甦清光與恢復光點';}
 const mode=d=>d.visualMode&&d.visualMode!=='auto'?d.visualMode:ultimates.has(d.name)?'ultimate':'normal';
 const duration=d=>mode(d)==='ultimate'?1200:800;
 const healing=d=>d.vfxKind==='heal'||!d.vfxKind&&['heal','fullHeal','qingnang'].includes(d.effect);
 async function prepare(d){
  if(healing(d)||['shield','guard','awe','roar'].includes(d.vfxKind))return true;
  const spec=index.get(d.name);if(!spec)return false;
  const key=spec.atlas.id;let entry=cache.get(key);
  if(entry?.failed){cache.delete(key);entry=null;}
  if(!entry){const image=new Image();entry={image,loaded:false};image.src=new URL(spec.atlas.file,base).href;
   entry.promise=image.decode().then(async()=>{const cols=spec.atlas.columns,rows=spec.atlas.rows,cw=image.naturalWidth/cols,ch=image.naturalHeight/rows;entry.frames=[];for(let i=0;i<cols*rows;i++){const frame=document.createElement('canvas');frame.width=frame.height=256;frame.getContext('2d').drawImage(image,i%cols*cw,Math.floor(i/cols)*ch,cw,ch,0,0,256,256);entry.frames.push(frame);if(i%4===3)await new Promise(resolve=>setTimeout(resolve,0));}entry.image=null;entry.loaded=true;return true;}).catch(()=>{entry.failed=true;return false;});cache.set(key,entry);
  }else{cache.delete(key);cache.set(key,entry);}
  const loaded=await entry.promise;
  // 僅保留最近三組已解碼圖片；全體施法共用圖片，不重複解碼。
  for(const [old,value]of cache){if(cache.size<=3)break;if(old!==key&&value.loaded)cache.delete(old);}
  return loaded;
 }
 function draw(c,p,to,d,s,central){
  const spec=index.get(d.name),entry=spec&&cache.get(spec.atlas.id);if(!entry?.loaded||p<=0||p>=1)return;
  const cw=256,ch=256;
  const isFlame=d.name==='練火計',size=(central?157.5:isFlame?68:84)*s;
  const phase=clamp(p)*spec.frames,frame=Math.min(spec.frames-1,Math.floor(phase));
  // 短接換幀，不把整幀互溶拉成慢動作；淡出只留最後少量時間。
  const mix=frame<spec.frames-1?clamp(((phase-frame)-.82)/.18):0;
  const left=to.x-size/2,top=to.y+(central?size*.35:isFlame?27*s:25*s)-size*(isFlame?.89:.8);
  const part=(i,alpha)=>{if(alpha<=0)return;const col=i%spec.atlas.columns,row=spec.wholeAtlas?Math.floor(i/spec.atlas.columns):spec.row;c.save();c.globalAlpha*=alpha;const inset=spec.wholeAtlas||row===0?0:.07;c.drawImage(entry.frames[row*spec.atlas.columns+col],0,ch*inset,cw,ch*(1-inset),left,top+size*inset,size,size*(1-inset));c.restore();};
  c.save();c.globalAlpha*=Math.min(1,p*12,(1-p)*9);part(frame,1-mix);if(frame<spec.frames-1)part(frame+1,mix);c.restore();
 }
 function healingMarks(c,p,to,s,seed){
  // 固定亂數分布，重播不閃爍；各符號依不同時刻浮現與向上漂浮。
  const rand=i=>{const v=Math.sin(i*127.1+seed*31.7)*43758.5453;return v-Math.floor(v);};
  for(let i=0;i<11;i++){const start=rand(i+1)*.40,q=(p-start)/(.36+rand(i+18)*.23);if(q<=0||q>=1)continue;
   const x=to.x+(rand(i+32)-.5)*76*s+Math.sin(q*3+i)*3*s,y=to.y+(rand(i+50)-.3)*48*s-q*(22+rand(i+67)*26)*s,size=(3+rand(i+81)*4)*s;
   c.save();c.globalAlpha*=Math.sin(q*Math.PI)*.95;c.shadowColor='#71ab83';c.shadowBlur=8*s;c.strokeStyle=i%3?'#71ab83':'#bceac5';c.lineWidth=(1.5+rand(i+99))*s;c.lineCap='round';c.beginPath();c.moveTo(x-size,y);c.lineTo(x+size,y);c.moveTo(x,y-size);c.lineTo(x,y+size);c.stroke();c.restore();
  }
 }
 function shieldRing(c,p,to,s){
  if(p<=0||p>=1)return;const w=(to.width||64*s)+12*s,h=(to.height||78*s)+12*s,pulse=1+Math.sin(p*Math.PI)*.035;
  c.save();c.translate(to.x,to.y);c.scale(pulse,pulse);c.globalAlpha*=Math.min(1,p*7,(1-p)*5);c.shadowColor='#e8c56b';c.shadowBlur=12*s;c.strokeStyle='#dfbf70';c.lineWidth=2.2*s;c.fillStyle='rgba(234,211,143,.10)';c.beginPath();c.roundRect(-w/2,-h/2,w,h,12*s);c.fill();c.stroke();c.shadowBlur=0;c.strokeStyle='rgba(255,245,207,.8)';c.lineWidth=.8*s;c.beginPath();c.roundRect(-w/2-3*s,-h/2-3*s,w+6*s,h+6*s,15*s);c.stroke();c.restore();
 }
 function ironGuard(c,p,to,s){
  if(p<=0||p>=1)return;const w=(to.width||44*s)/2+3*s,h=(to.height||50*s)/2+3*s,gap=(1-Math.min(1,p/.4))*15*s,fade=Math.min(1,p*9,(1-p)*5);
  c.save();c.translate(to.x,to.y);c.globalAlpha*=fade;for(const side of [-1,1]){const x=side*(w+gap);c.save();c.translate(x,0);c.scale(side,1);const metal=c.createLinearGradient(-5*s,0,3*s,0);metal.addColorStop(0,'#4c6261');metal.addColorStop(.45,'#c8d3c5');metal.addColorStop(.7,'#83968c');metal.addColorStop(1,'#405657');c.fillStyle=metal;c.beginPath();c.moveTo(0,-h);c.lineTo(-8*s,-h+4*s);c.lineTo(-4*s,-h+10*s);c.lineTo(-4*s,h-10*s);c.lineTo(-8*s,h-4*s);c.lineTo(0,h);c.lineTo(3*s,h-5*s);c.lineTo(3*s,-h+5*s);c.closePath();c.fill();c.strokeStyle='#dce2cb';c.lineWidth=.6*s;c.stroke();c.restore();}if(p>.32&&p<.65){c.globalAlpha*=Math.sin((p-.32)/.33*Math.PI)*.65;c.strokeStyle='#d5dfca';c.lineWidth=1.2*s;c.shadowColor='#a8bbb0';c.shadowBlur=5*s;c.beginPath();c.roundRect(-w,-h,w*2,h*2,5*s);c.stroke();}c.restore();
 }
 function aweStrike(c,p,to,s){
  if(p<=0||p>=1)return;c.save();c.translate(to.x,to.y);if(p<.52){const q=clamp(p/.52);c.save();c.rotate(-.55);c.globalAlpha*=Math.sin(q*Math.PI);const metal=c.createLinearGradient(-30*s,0,30*s,0);metal.addColorStop(0,'#52675b00');metal.addColorStop(.5,'#d8dfc7');metal.addColorStop(1,'#637c67aa');c.strokeStyle=metal;c.lineWidth=(1-q)*6*s+1;c.beginPath();c.moveTo(-30*s,-32*s+q*22*s);c.quadraticCurveTo(8*s,9*s,30*s,30*s);c.stroke();c.restore();}if(p>.26){const q=(p-.26)/.74;c.globalAlpha*=Math.sin(q*Math.PI)*.7;for(let i=0;i<3;i++){c.strokeStyle=i===0?'#637869':'#8b947f';c.lineWidth=(1.4-i*.3)*s;c.beginPath();c.ellipse(0,12*s+i*4*s,(12+q*19-i*2)*s,(5+q*6)*s,0,0,Math.PI*2);c.stroke();}}c.restore();
 }
 function roarWave(c,p,targets,scene,s){
  if(!targets.length||p<=0||p>=1)return;const to={x:targets.reduce((v,t)=>v+t.x,0)/targets.length,y:targets.reduce((v,t)=>v+t.y,0)/targets.length},from=scene.origin||scene.center;
  for(let i=0;i<3;i++){const q=(p-i*.12)/.64;if(q<=0||q>=1)continue;const x=from.x+(to.x-from.x)*q,y=from.y+(to.y-from.y)*q;c.save();c.translate(x,y);c.globalAlpha*=Math.sin(q*Math.PI)*.65;c.strokeStyle=i%2?'#b1a78a':'#8b7560';c.lineWidth=(2.2-q)*s;c.shadowColor='#d5c9aa';c.shadowBlur=2*s;c.beginPath();c.ellipse(0,0,(10+q*scene.width*.38)*s,(3+q*12)*s,0,0,Math.PI*2);c.stroke();c.restore();}
  if(p>.55)for(const t of targets){const q=(p-.55)/.45;c.save();c.globalAlpha*=Math.sin(q*Math.PI)*.45;c.strokeStyle='#9c8267';c.lineWidth=s;c.beginPath();c.ellipse(t.x,t.y,12*s+q*9*s,16*s+q*7*s,0,0,Math.PI*2);c.stroke();c.restore();}
 }
 function render(c,p,targets,d,scene){
  const s=Math.max(.6,Math.min(1.2,scene.width/500));
  if(d.vfxKind==='awe'){for(const target of targets)aweStrike(c,p,target,s);return;}
  if(d.vfxKind==='roar'){roarWave(c,p,targets,scene,s);return;}
  if(d.vfxKind==='guard'){for(const target of targets)ironGuard(c,p,target,s);return;}
  if(healing(d)){for(let i=0;i<targets.length;i++)healingMarks(c,p,targets[i],s,i+1);return;}
  if(d.vfxKind==='shield'){for(const target of targets)shieldRing(c,p,target,s);return;}
  if(mode(d)==='ultimate')draw(c,p,scene.center,d,s,true);
  else for(const target of targets)draw(c,p,target,d,s,false);
  if(d.name==='重生計')for(const [i,target]of targets.entries()){healingMarks(c,p,target,s,i+4);}
 }
 const ready=prepare({name:'練火計'});
 return {mode,duration,prepare,ready,render,looks,hasRaster:name=>index.has(name)};
})();
