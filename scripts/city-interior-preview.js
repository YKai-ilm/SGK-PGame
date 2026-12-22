'use strict';
// Extends the original guide scene simulator. State exists only in this page's memory.
window.CityInteriorPreview=(()=>{
 const data=window.CityInteriorCatalog||[],byId=new Map(data.map(d=>[d.id,d]));
 function mount(id){
  const initial=byId.get(id);if(!initial)return false;
  const main=document.querySelector('main');main.replaceChildren();
  const top=document.createElement('p'),back=document.createElement('a');back.href='劇情場景圖鑑.html';back.textContent='‹ 返回場景圖鑑';top.append(back);main.append(top);
  const title=document.createElement('h1'),select=document.createElement('select'),status=document.createElement('p'),map=document.createElement('div'),img=document.createElement('img'),choices=document.createElement('div'),message=document.createElement('p');
  select.setAttribute('aria-label','城內與關內場景');for(const d of data){const o=document.createElement('option');o.value=d.id;o.textContent=d.name+(d.formal?'':'（配置候選）');select.append(o);}
  map.className='interior-map';map.append(img);choices.className='interior-choices';message.setAttribute('role','status');main.append(title,select,status,map,choices,message);
  const style=document.createElement('style');style.textContent='.interior-map{position:relative;max-width:520px;container-type:inline-size}.interior-map img{display:block;width:100%;height:auto}.interior-map button{position:absolute;transform:translate(-50%,-50%);font-size:2.5cqw;white-space:nowrap;padding:.65cqw 1.2cqw;border-radius:.5cqw;background:#f7ecd1;border:1px solid #a78e58;line-height:1.2}.interior-map button:after{content:"";position:absolute;inset:-6px}.interior-choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.interior-choices button,select{font:inherit;padding:9px;min-height:44px;max-width:100%}';document.head.append(style);
  let selected=initial,room=null,front=false,won=true,done=false;
  const bases=window.SharedInteriorScenes;
  function button(label,callback,xy){const b=document.createElement('button');b.type='button';b.textContent=SceneSign.text(label);b.onclick=callback;if(xy){SceneSign.apply(b,label,xy[0],xy[1]);map.append(b);}else choices.append(b);return b;}
  function reset(d){selected=d;room=null;front=false;won=true;done=false;message.textContent='';render();}
  function render(){
   select.value=selected.id;title.textContent=SceneSign.text(front?selected.front:room?.name||selected.name);
   status.textContent=selected.formal?'已接正式場景；此頁僅重測進出與交接，不讀寫玩家存檔。':'場景已繪、字卡與往返配置候選；尚未開放正式城鎮及供貨。';
   for(const b of map.querySelectorAll('button'))b.remove();choices.replaceChildren();
   img.src=room?.image||(front?selected.frontImage:'shu-scenes/'+selected.image);img.alt=title.textContent;img.hidden=!img.getAttribute('src');
   if(front){
    if(!selected.pass||won)button('進入'+selected.name,()=>{front=false;render();},[50,46]);
    if(selected.pass&&!won)button('模擬戰勝，開放入關',()=>{won=true;message.textContent='勝後可以進關，但尚未完成署內交接。';render();});
    button('返回場景選擇',()=>reset(selected));
   }else if(room){
    button(room.npc||'居民',()=>{message.textContent=selected.pass?(done?'交接已完成，回訪不重辦。':(selected.officer+'：在署內核對名冊與回程。交接記錄完成，請循關外回營。')):room.line||'此處只預覽服務與往返，沒有交易或任務結算。';if(selected.pass)done=true;},[room.npcX||50,room.npcY||29]);
    button('回'+selected.name,()=>{room=null;render();},[50,91]);
    if(room.id==='役所'&&!selected.pass)button('編籍室',()=>{room={...bases.find(b=>b.id==='編輯所'),name:'編籍室'};room.image=room.image.replace('.png','.webp');render();},[70,62]);
   }else for(const [label,x,y,target]of selected.points){
    button(label,()=>{
     if(target==='@front'){front=true;render();return;}
     if(target.startsWith('#')){reset(byId.get(target.slice(1)));return;}
     if(target.startsWith('@')){message.textContent=target==='@居民'?'居民：家中織布補衣，街坊的事可向役所問，軍情仍在官署議。':label+'：固定建築與日常配置，主線交接請到守備署。';return;}
     if(target==='城主府一'&&selected.officeReturnsFront){front=true;render();return;}
     const b=bases.find(b=>b.id===target);
     room=b?{...b,name:label,image:b.image.replace('.png','.webp')}:{name:'民居',image:'shu-scenes/許昌市坊民居-v1.webp',npc:'居民',npcX:29,npcY:34,line:'城中日常各有分工；居民在民居相見，軍令請到主官場所查問。民居沿用已保存的室內底圖，人物另行配置。'};
     if(selected.pass)room.npc=selected.officer;else if(target==='城主府一')room.npc='府吏';render();
    },[x,y]);
   }
   if(selected.pass){button(won?'改看戰前關門':'改看戰後入關',()=>{won=!won;front=true;room=null;done=false;message.textContent='';render();});}
   const link=document.createElement('a');link.href='蜀線第'+selected.chapter+'章攻略.html#'+(selected.chapter===4?'city-interiors':'world-route');link.textContent='本章劇情與完整重測';choices.append(link);
  }
  select.onchange=()=>reset(byId.get(select.value));render();return true;
 }
 return {mount};
})();
