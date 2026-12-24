const assert=require('assert/strict');
module.exports=async page=>{
 await page.locator('#classicStoryArt img').evaluate(i=>i.decode());
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const v=await page.evaluate(()=>{const image=document.querySelector('#classicStoryArt img'),frame=document.querySelector('#classicStoryArt'),dialogue=document.querySelector('#dialogue'),next=document.querySelector('#nextLine'),r=image.getBoundingClientRect(),f=frame.getBoundingClientRect(),d=dialogue.getBoundingClientRect(),n=next.getBoundingClientRect(),scale=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);return{natural:[image.naturalWidth,image.naturalHeight],fit:getComputedStyle(image).objectFit,drawnWidth:image.naturalWidth*scale,drawnHeight:image.naturalHeight*scale,frame:f.toJSON(),dialogue:d.toJSON(),next:n.toJSON(),viewport:[innerWidth,innerHeight]};});
 assert.deepEqual(v.natural,[1024,1536]);assert.equal(v.fit,'contain');assert(v.drawnHeight>=180,'event art too short');
 assert(v.frame.top>=0&&v.frame.left>=0&&v.frame.right<=v.viewport[0]+1);assert(v.frame.bottom<=v.dialogue.top+1,'art overlaps dialogue');
 assert(v.dialogue.bottom<=v.viewport[1]+1&&v.dialogue.left>=0);assert(v.next.bottom<=v.viewport[1]+1,'next button outside screen');
};
