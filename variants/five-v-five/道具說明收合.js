'use strict';
// Keep inspecting an item separate from selecting or consuming it.
window.SwallowItemChoice=(()=>{
 let nextId=0;
 function style(){
  if(document.getElementById('swallowItemChoiceStyle'))return;
  const el=document.createElement('style');el.id='swallowItemChoiceStyle';
  el.textContent=`.sgk-item-choice{box-sizing:border-box;min-width:0;margin:8px 0;background:#fffdf5;border:1px solid #a8b69a;border-radius:8px;text-align:left;overflow:hidden}
  #choices>.sgk-item-choice{margin:0}
  #menu .dialogHeading{z-index:1;box-shadow:0 -18px 0 18px #fff9e9}
  .sgk-item-line{display:flex;align-items:center;min-width:0}
  .sgk-item-choice button.sgk-item-select,.sgk-item-choice button.sgk-item-toggle,#swallowField .sgk-item-choice button,#choices .sgk-item-choice button{box-sizing:border-box;display:block;width:auto;min-width:0;min-height:44px;margin:0;padding:10px 12px;border:0;border-radius:0;background:transparent;font:inherit;text-align:left;white-space:normal;box-shadow:none}
  .sgk-item-choice button.sgk-item-select{flex:0 1 auto;max-width:calc(100% - 44px)}
  .sgk-item-choice button.sgk-item-toggle,#swallowField .sgk-item-choice .sgk-item-toggle,#choices .sgk-item-choice .sgk-item-toggle{flex:0 0 44px;width:44px;padding:10px 6px;text-align:center;color:#875520}
  .sgk-item-choice .item-choice-title{color:#875520;font-weight:600;overflow-wrap:anywhere}
  .sgk-item-choice .item-choice-mark{margin-right:8px}
  .sgk-item-choice .item-choice-description{display:block;padding:0 12px 12px;white-space:normal;overflow-wrap:anywhere;text-align:left;line-height:1.65}
  .sgk-item-choice .item-choice-description[hidden]{display:none!important}
  .sgk-item-choice button:focus-visible{outline:2px solid #345c4a;outline-offset:-3px}`;
  document.head.append(el);
 }
 function wrap(button,label){
  style();
  const box=document.createElement('div'),line=document.createElement('div'),title=document.createElement('strong'),toggle=document.createElement('button'),description=document.createElement('span');
  box.className='sgk-item-choice item-choice';line.className='sgk-item-line';title.className='item-choice-title';title.textContent=label.title;
  button.classList.add('sgk-item-select');button.type='button';button.replaceChildren();
  if(label.mark){const mark=document.createElement('span');mark.className='item-choice-mark';mark.textContent=label.mark;button.append(mark);}
  button.append(title);toggle.type='button';toggle.className='sgk-item-toggle';toggle.textContent='▼';
  description.id='item-description-'+(++nextId);description.className='item-choice-description';description.textContent=label.description;description.hidden=true;
  toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',description.id);toggle.setAttribute('aria-label','展開'+label.title+'的說明');
  toggle.onclick=()=>{description.hidden=!description.hidden;toggle.textContent=description.hidden?'▼':'▲';toggle.setAttribute('aria-expanded',String(!description.hidden));toggle.setAttribute('aria-label',(description.hidden?'展開':'收起')+label.title+'的說明');};
  if(button.parentNode)button.replaceWith(box);
  line.append(button,toggle);box.append(line,description);return box;
 }
 return {wrap};
})();
