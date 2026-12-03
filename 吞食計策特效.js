'use strict';
// 正式戰鬥與攻略展示共用；p 為 0–1 的播放進度。
window.SwallowStrategyEffect={draw(ctx,p,from,to,category,side){
 if(side==='enemy'){const q=Math.min(p*2,1),x=from.x+(to.x-from.x)*q,y=from.y+(to.y-from.y)*q;for(let i=0;i<7;i++){ctx.fillStyle=category==='水攻'?(i%2?'#a2e5f4':'#368cab'):category==='落石'?(i%2?'#bca78c':'#75634f'):category==='妨害'?(i%2?'#c5addc':'#78518c'):(i%2?'#ffcc58':'#dc632d');ctx.beginPath();ctx.ellipse(x+Math.sin(i*2.4+p*8)*13,y+Math.cos(i*2.4)*10-p*10,4+Math.sin(p*Math.PI)*3,8+Math.sin(p*Math.PI)*7,-.3,0,Math.PI*2);ctx.fill();}}
 else{ctx.strokeStyle='#71ab83';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(to.x,to.y+15,12+p*20,5+p*9,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#5f9d75';for(let i=0;i<5;i++){const x=to.x+Math.sin(i*2)*20,y=to.y+18-p*48+i*3;ctx.fillRect(x-4,y,8,2);ctx.fillRect(x-1,y-3,2,8);}}
}};
