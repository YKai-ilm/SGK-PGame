'use strict';
// Event art accompanies the existing dialogue. Viewing it never advances a story receipt.
window.ClassicStoryArt=(()=>{
 let state,frame,img,caption,observer,resize;
 const providers=new Map();
 function refresh(){
  const dialogue=document.getElementById('dialogue'),a=state?.active;
  let shot=null;
  if(a&&dialogue&&!dialogue.hidden)for(const resolve of providers.values()){shot=resolve(a);if(shot)break;}
  if(!frame)return;
  frame.hidden=!shot;document.body.classList.toggle('classic-story-art',!!shot);
  if(!shot)return;
  if(img.getAttribute('src')!==shot.image)img.src=shot.image;
  img.alt=shot.title;caption.textContent=shot.title+'・劇情畫面';
  frame.style.setProperty('--dialogue-height',Math.ceil(dialogue.getBoundingClientRect().height)+'px');
 }
 function install(current){
  state=current;
  if(!frame){frame=document.createElement('figure');frame.id='classicStoryArt';frame.hidden=true;img=document.createElement('img');caption=document.createElement('figcaption');frame.append(img,caption);document.body.append(frame);
   const dialogue=document.getElementById('dialogue');
   observer=new MutationObserver(refresh);observer.observe(dialogue,{attributes:true,childList:true,subtree:true,characterData:true});
   resize=new ResizeObserver(refresh);resize.observe(dialogue);
  }
  refresh();
 }
 return {install,register:(key,resolve)=>{providers.set(key,resolve);refresh();},refresh};
})();
