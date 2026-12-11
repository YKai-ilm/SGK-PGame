'use strict';
(()=>{
 const data=window.WanMineScenes;if(!data)return;
 const positions={'宛城外圍':[600,60],'礦洞入口':[600,160],'舊礦道':[300,280],'內洞':[100,280],'廢棄採掘場':[300,400],'廢棄礦場':[300,520],'礦工休息所':[100,520],'廢水坑':[600,520],'地下溪谷':[900,280],'鐘乳洞':[900,520],'不知名炎洞':[1120,280],'水火融洞':[1120,400],'不知名寒洞':[1120,520],'舊礦區':[900,660],'西側礦洞':[1120,660],'北側礦洞':[900,800],'水晶洞':[1120,800],'地下石窟':[600,800],'石乳深窟':[600,940],'地下層礦場':[600,1080]};
 const names=[...Object.keys(data),'宛城外圍'],edges=[],seen=new Set();let extra=0;
 for(const n of names)if(!positions[n])positions[n]=[180+(extra%4)*280,1220+Math.floor(extra++/4)*140];
 for(const [from,s]of Object.entries(data))for(const [to]of s.exits){const key=[from,to].sort().join('|');if(!seen.has(key)){seen.add(key);edges.push({from,to,both:!!data[to]?.exits.some(e=>e[0]===from)||to==='宛城外圍'});}}
 for(const host of document.querySelectorAll('[data-mine-route]')){
 const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 host.style.cssText='max-width:1240px;margin:24px auto;padding:12px;box-sizing:border-box';host.id=host.id||'mine-route';
 host.append(make('h2','礦洞路線圖 · '+Object.keys(data).length+' 區'),make('p','雙向箭頭代表可往返；圖上排列不代表實際方位。點選地點查看相鄰路口。'));
 const toolbar=make('div'),fit=make('button','縮放至全圖'),full=make('button','放大閱讀');toolbar.append(fit,full);host.append(toolbar);
 const frame=make('div');frame.style.cssText='overflow:auto;border:1px solid #a9b49a;background:#f7f3e6;margin-top:12px';host.append(frame);
 const ns='http://www.w3.org/2000/svg',el=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs||{}))e.setAttribute(k,v);return e;},height=Math.max(...names.map(n=>positions[n][1]))+80;
 const svg=el('svg',{viewBox:'0 0 1240 '+height,role:'img','aria-label':'礦洞雙向路線圖'});svg.style.cssText='display:block;width:1240px;max-width:none';frame.append(svg);fit.onclick=()=>svg.style.width='100%';full.onclick=()=>svg.style.width='1240px';
 const defs=el('defs'),marker=el('marker',{id:'mine-arrow-'+host.id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto-start-reverse'});marker.append(el('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:'#657860'}));defs.append(marker);svg.append(defs);
 for(const {from,to,both}of edges){const a=positions[from],b=positions[to];if(!a||!b)continue;const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.min(90/Math.max(Math.abs(dx),.01),28/Math.max(Math.abs(dy),.01));svg.append(el('line',{'data-edge':[from,to].sort().join('|'),x1:a[0]+dx*t,y1:a[1]+dy*t,x2:b[0]-dx*t,y2:b[1]-dy*t,stroke:'#657860','stroke-width':2.5,'marker-end':'url(#mine-arrow-'+host.id+')',...(both?{'marker-start':'url(#mine-arrow-'+host.id+')'}:{})}));}
 const detail=make('p','選取地點後，這裡會列出全部相鄰路口。');detail.setAttribute('aria-live','polite');host.append(detail);
 for(const n of names){const [x,y]=positions[n],g=el('g',{'data-node':n,tabindex:0,role:'button','aria-label':n});const leaf=data[n]?.exits.length===1;g.append(el('rect',{x:x-90,y:y-28,width:180,height:56,rx:10,fill:leaf?'#eee2c6':['廢棄採掘場','石乳深窟'].includes(n)?'#d8e9d5':'#fffdf4',stroke:'#748665','stroke-width':2}));const txt=el('text',{x,y:y+7,'text-anchor':'middle','font-size':20,fill:'#294236'});txt.textContent=n;g.append(txt);const select=()=>{detail.textContent=n+'：'+(data[n]?.exits.map(e=>e[0]).join(' ↔ ')||'礦洞入口');for(const line of svg.querySelectorAll('[data-edge]'))line.setAttribute('stroke',line.dataset.edge.split('|').includes(n)?'#b45430':'#657860');};g.onclick=select;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}};svg.append(g);}
 const list=make('details');list.append(make('summary','逐區核對所有路口'));for(const [n,s]of Object.entries(data))list.append(make('p',n+'（'+s.exits.length+' 個）：'+s.exits.map(e=>e[0]).join('、')));host.append(list);
 }
})();
